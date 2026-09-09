import frappe


def field(name, kind="Data", **kwargs):
    return {"fieldname": name, "label": name.replace("_", " ").title(), "fieldtype": kind, **kwargs}


def install():
    if not frappe.db.exists("Module Def", "Xheal Email"):
        frappe.get_doc({"doctype": "Module Def", "module_name": "Xheal Email", "app_name": "xheal_email"}).insert(ignore_permissions=True)
    if not frappe.db.exists("Role", "Xheal Newsletter Integration"):
        frappe.get_doc({"doctype": "Role", "role_name": "Xheal Newsletter Integration"}).insert(ignore_permissions=True)
    schemas = {
        "Xheal Subscriber": [
            field("email", unique=1, reqd=1), field("contact", "Link", options="Contact", reqd=1),
            field("locale", "Select", options="en\nbg", reqd=1), field("topics", "Small Text"),
            field("newsletter_status", "Select", options="unknown\nopted-in\nopted-out", default="unknown"),
            field("onboarding_status", "Select", options="unknown\nopted-in\nopted-out", default="unknown"),
            field("suppressed", "Check"), field("consent_version"), field("consent_source"),
            field("consent_at", "Datetime"), field("unsubscribed_at", "Datetime"),
        ],
        "Xheal Email Enrollment": [
            field("subscriber", "Link", options="Xheal Subscriber", reqd=1), field("sequence", reqd=1),
            field("status", "Select", options="active\ncompleted\nstopped", default="active"),
            field("started_at", "Datetime", reqd=1),
        ],
        "Xheal Email Send": [
            field("enrollment", "Link", options="Xheal Email Enrollment", reqd=1),
            field("subscriber", "Link", options="Xheal Subscriber", reqd=1), field("step", "Int", reqd=1),
            field("template", reqd=1), field("subscription", "Select", options="newsletter\nonboarding", reqd=1),
            field("due_at", "Datetime", reqd=1), field("attempted_at", "Datetime"), field("sent_at", "Datetime"),
            field("status", "Select", options="pending\nsending\nsent\nfailed\nunknown\nsuppressed", default="pending"),
            field("message_id"), field("error_code"),
        ],
    }
    for name, fields in schemas.items():
        if not frappe.db.exists("DocType", name):
            frappe.get_doc({
                "doctype": "DocType", "name": name, "module": "Xheal Email", "custom": 1,
                "autoname": "hash", "track_changes": 1, "fields": fields,
                "permissions": [{"role": "System Manager", "read": 1, "write": 1, "create": 1, "report": 1}],
            }).insert(ignore_permissions=True)
    from xheal_email.templates import seed_templates
    seed_templates()
