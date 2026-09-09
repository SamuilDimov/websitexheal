from datetime import timedelta
from email.message import EmailMessage
from email.utils import make_msgid
import smtplib

import frappe
from frappe.utils import now_datetime


def permitted(subscriber, subscription):
    return not subscriber.suppressed and subscriber.get(f"{subscription}_status") == "opted-in"


def tick():
    if not frappe.conf.get("xheal_sending_enabled"):
        return
    for name in frappe.get_all("Xheal Email Send", filters={"status": "pending", "due_at": ["<=", now_datetime()]}, order_by="due_at asc, step asc", pluck="name", limit=50):
        dispatch(name)
    # A process lost after SMTP/SES acceptance cannot safely be retried blindly.
    for name in frappe.get_all("Xheal Email Send", filters={"status": "sending", "attempted_at": ["<", now_datetime() - timedelta(minutes=10)]}, pluck="name"):
        frappe.db.set_value("Xheal Email Send", name, {"status": "unknown", "error_code": "worker_interrupted"})
    frappe.db.commit()


def dispatch(name):
    if not frappe.conf.get("xheal_sending_enabled"):
        return
    subscriber_id = frappe.db.get_value("Xheal Email Send", name, "subscriber")
    with frappe.cache.lock(f"xheal-send:{frappe.local.site}:{subscriber_id}", timeout=120, blocking_timeout=5):
        row = frappe.get_doc("Xheal Email Send", name)
        subscriber = frappe.get_doc("Xheal Subscriber", row.subscriber)
        if row.status != "pending" or row.due_at > now_datetime():
            return
        if frappe.db.get_value("Xheal Email Enrollment", row.enrollment, "status") != "active":
            return
        if not permitted(subscriber, row.subscription):
            row.db_set("status", "suppressed")
            frappe.db.commit()
            return
        allowed = frappe.conf.get("xheal_test_recipients", [])
        # Safe default: production audience needs a separate explicit activation.
        if not frappe.conf.get("xheal_audience_enabled") and subscriber.email not in allowed:
            return
        if frappe.db.exists("Xheal Email Send", {"enrollment": row.enrollment, "step": ["<", row.step], "status": ["not in", ["sent", "suppressed"]]}):
            return
        from xheal_email.templates import render
        try:
            subject, html = render(row, subscriber)
        except Exception:
            row.db_set({"status": "failed", "error_code": "template_configuration"})
            frappe.db.commit()
            return
        row.db_set({"status": "sending", "attempted_at": now_datetime()})
        frappe.db.commit()
        try:
            message_id = deliver(subscriber.email, subject, html, row.name)
        except Exception:
            # Includes network timeouts where acceptance is ambiguous. Operators
            # reconcile provider events before explicitly requeueing this record.
            row.db_set({"status": "unknown", "error_code": "delivery_unconfirmed"})
            frappe.db.commit()
            return
        row.db_set({"status": "sent", "sent_at": now_datetime(), "message_id": message_id, "error_code": ""})
        if not frappe.db.exists("Xheal Email Send", {"enrollment": row.enrollment, "status": ["not in", ["sent", "suppressed"]]}):
            frappe.db.set_value("Xheal Email Enrollment", row.enrollment, "status", "completed")
        frappe.db.commit()


def deliver(recipient, subject, html, send_id):
    sender = frappe.conf.get("xheal_sender")
    transport = frappe.conf.get("xheal_transport")
    if not sender:
        frappe.throw("Sender not configured")
    if transport == "mailpit" and frappe.conf.get("xheal_local_mode"):
        message = EmailMessage()
        message["From"] = sender
        message["To"] = recipient
        message["Subject"] = subject
        message["Message-ID"] = make_msgid(domain="xheal.local")
        message["X-Xheal-Send-ID"] = send_id
        message.set_content("Please view the HTML version of this email.")
        message.add_alternative(html, subtype="html")
        with smtplib.SMTP("mailpit", 1025, timeout=10) as smtp:
            smtp.send_message(message)
        return message["Message-ID"]
    # Real-provider activation follows local acceptance, DKIM and event handling.
    frappe.throw("Production email transport is not configured")
