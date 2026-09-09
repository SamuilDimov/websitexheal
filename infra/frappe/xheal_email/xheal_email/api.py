import hashlib
import hmac
import json
import re
from datetime import timedelta

import frappe
from frappe.utils import now_datetime

CONSENT_VERSION = "newsletter-2026-09-09"
TOPICS = {"chronic", "optimize", "understand"}


def require_integration():
    if frappe.session.user == "Guest" or "Xheal Newsletter Integration" not in frappe.get_roles():
        frappe.throw("Integration access required", frappe.PermissionError)


def parse_signup(signup):
    if isinstance(signup, str):
        signup = json.loads(signup)
    if not isinstance(signup, dict):
        frappe.throw("Invalid signup")
    for key in ("firstName", "lastName"):
        value = signup.get(key)
        if not isinstance(value, str) or not 0 < len(value.strip()) <= 100 or re.search(r"[\x00-\x1f\x7f]", value):
            frappe.throw("Invalid name")
    email = signup.get("email", "")
    if not isinstance(email, str) or len(email.strip()) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email.strip()):
        frappe.throw("Invalid email")
    topics = signup.get("topics")
    if not isinstance(topics, list) or len(topics) > 3 or any(not isinstance(t, str) or t not in TOPICS for t in topics):
        frappe.throw("Invalid topics")
    if signup.get("locale") not in ("en", "bg") or signup.get("consent") is not True or signup.get("consentVersion") != CONSENT_VERSION:
        frappe.throw("Explicit current consent required")
    return {**signup, "email": email.strip().lower(), "topics": sorted(set(topics))}


@frappe.whitelist(methods=["POST"])
def subscribe(signup):
    require_integration()
    data = parse_signup(signup)
    # Redis lock serializes identities; MariaDB commits before lock release so a
    # retried request cannot race an uncommitted Contact/enrollment transaction.
    identity = hashlib.sha256(data["email"].encode()).hexdigest()
    with frappe.cache.lock(f"xheal-subscribe:{frappe.local.site}:{identity}", timeout=30, blocking_timeout=10):
        try:
            if frappe.db.exists("Xheal Subscriber", identity):
                # Never let a replay reverse a newer opt-out or restart a journey.
                # Explicit resubscription belongs to a separately verified flow.
                return {"accepted": True}
            contacts = frappe.get_all("Contact Email", filters={"email_id": data["email"]}, pluck="parent", limit=2)
            if len(set(contacts)) > 1:
                frappe.throw("Ambiguous contact identity; reconciliation required")
            if contacts:
                contact = contacts[0]
            else:
                person = frappe.get_doc({"doctype": "Contact", "first_name": data["firstName"].strip(), "last_name": data["lastName"].strip(), "email_ids": [{"email_id": data["email"], "is_primary": 1}]})
                person.insert(ignore_permissions=True)
                contact = person.name
            subscriber = frappe.get_doc({
                "doctype": "Xheal Subscriber", "name": identity, "email": data["email"], "contact": contact,
                "locale": data["locale"], "topics": json.dumps(data["topics"]), "newsletter_status": "opted-in",
                "onboarding_status": "unknown", "consent_version": CONSENT_VERSION,
                "consent_source": "website-footer", "consent_at": now_datetime(),
            }).insert(ignore_permissions=True, set_name=identity)
            group = "xHeal newsletter"
            if not frappe.db.exists("Email Group", group):
                # Group is created during provisioning; avoid cross-identity creation races.
                frappe.throw("Newsletter audience is not configured")
            if not frappe.db.exists("Email Group Member", {"email_group": group, "email": data["email"]}):
                frappe.get_doc({"doctype": "Email Group Member", "email_group": group, "email": data["email"], "unsubscribed": 0}).insert(ignore_permissions=True)
            enroll(subscriber.name, "newsletter-welcome-v1", [(60, "welcome", "newsletter")])
            frappe.db.commit()
        except Exception:
            frappe.db.rollback()
            raise
    return {"accepted": True}


def enroll(subscriber, sequence, steps, started_at=None):
    """Internal API: steps are approved server configuration, never public input."""
    started_at = started_at or now_datetime()
    name = hashlib.sha256(f"{subscriber}:{sequence}".encode()).hexdigest()
    if frappe.db.exists("Xheal Email Enrollment", name):
        return name
    frappe.get_doc({"doctype": "Xheal Email Enrollment", "subscriber": subscriber, "sequence": sequence, "status": "active", "started_at": started_at}).insert(ignore_permissions=True, set_name=name)
    for index, (seconds, template, subscription) in enumerate(steps):
        frappe.get_doc({"doctype": "Xheal Email Send", "enrollment": name, "subscriber": subscriber, "step": index + 1, "template": template, "subscription": subscription, "due_at": started_at + timedelta(seconds=seconds), "status": "pending"}).insert(ignore_permissions=True, set_name=f"{name}-{index + 1}")
    return name


def signature(subscriber, scope):
    secret = frappe.conf.get("xheal_unsubscribe_secret")
    if not secret:
        frappe.throw("Preference signing is not configured")
    return hmac.new(secret.encode(), f"{subscriber}:{scope}".encode(), hashlib.sha256).hexdigest()


@frappe.whitelist(allow_guest=True, methods=["GET", "POST"])
def unsubscribe(subscriber, scope, token):
    if scope not in ("newsletter", "onboarding", "all") or not hmac.compare_digest(signature(subscriber, scope), token):
        frappe.throw("Invalid preference link", frappe.PermissionError)
    if not frappe.db.exists("Xheal Subscriber", subscriber):
        frappe.throw("Invalid preference link", frappe.PermissionError)
    if frappe.request.method == "GET":
        # Scanners may visit links; only a confirmation POST changes preferences.
        from html import escape
        action = "/api/method/xheal_email.api.unsubscribe"
        frappe.local.response.update(type="page", title="Unsubscribe", message=f'<form method="post" action="{action}"><input type="hidden" name="subscriber" value="{escape(subscriber)}"><input type="hidden" name="scope" value="{escape(scope)}"><input type="hidden" name="token" value="{escape(token)}"><button type="submit">Confirm unsubscribe / Потвърдете отписването</button></form>')
        return
    with frappe.cache.lock(f"xheal-send:{frappe.local.site}:{subscriber}", timeout=120, blocking_timeout=30):
        scopes = ("newsletter", "onboarding") if scope == "all" else (scope,)
        for item in scopes:
            frappe.db.set_value("Xheal Subscriber", subscriber, f"{item}_status", "opted-out")
        frappe.db.set_value("Xheal Subscriber", subscriber, "unsubscribed_at", now_datetime())
        if scope == "all":
            frappe.db.set_value("Xheal Subscriber", subscriber, "suppressed", 1)
        if "newsletter" in scopes:
            email = frappe.db.get_value("Xheal Subscriber", subscriber, "email")
            frappe.db.set_value("Email Group Member", {"email_group": "xHeal newsletter", "email": email}, "unsubscribed", 1)
        for row in frappe.get_all("Xheal Email Send", filters={"subscriber": subscriber, "status": "pending", "subscription": ["in", scopes]}, pluck="name"):
            frappe.db.set_value("Xheal Email Send", row, "status", "suppressed")
        frappe.db.commit()
    return {"unsubscribed": True}
