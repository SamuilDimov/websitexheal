import frappe


def assert_local():
    if frappe.local.site != "newsletter.localhost" or not frappe.conf.get("xheal_local_mode"):
        raise RuntimeError("Local test tooling cannot run on a deployed site")


def provision_user():
    assert_local()
    from frappe.utils.password import set_encrypted_password
    user_id = "newsletter-integration@example.com"
    if not frappe.db.exists("User", user_id):
        frappe.get_doc({"doctype": "User", "email": user_id, "first_name": "Local Newsletter Integration", "send_welcome_email": 0, "roles": [{"role": "Xheal Newsletter Integration"}]}).insert(ignore_permissions=True)
    # Intentionally public fixture credentials, valid only on this local site.
    frappe.db.set_value("User", user_id, "api_key", "local-newsletter-key")
    set_encrypted_password("User", user_id, "local-newsletter-secret", "api_secret")
    frappe.db.commit()
