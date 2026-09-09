import frappe

WELCOME = {
    "en": ("Welcome to xHeal: here’s what to expect", """<p>Hi {{ first_name }},</p>
<p>Thanks for subscribing to the xHeal newsletter.</p>
{% if topics %}<p>You told us you are most interested in: <strong>{{ topics }}</strong>. We will use this to send you relevant stories, advice, and tools.</p>{% endif %}
<p>Here’s what you can expect:</p><ul><li>Short, clear breakdowns of what actually moves the needle</li><li>Practical ideas you can try in under 10 minutes</li><li>Occasional updates about the xHeal app and new features</li></ul>
<p>We usually write about better sleep, stress, everyday routines, movement, and tracking flare-ups, energy, and symptoms.</p>
<p><a href="https://apps.apple.com/us/app/xheal/id6748074977">Download xHeal</a></p><p>Talk soon,<br>The xHeal team</p>"""),
    "bg": ("Добре дошли в xHeal: какво да очаквате", """<p>Здравейте, {{ first_name }},</p>
<p>Благодарим ви, че се абонирахте за бюлетина на xHeal.</p>
{% if topics %}<p>Интересувате се от: <strong>{{ topics }}</strong>. Ще използваме това, за да ви изпращаме подходящи истории, съвети и инструменти.</p>{% endif %}
<p>Очаквайте кратки и ясни обяснения, практични идеи и новини за приложението xHeal.</p>
<p>Пишем за сън, стрес, ежедневни навици, движение и проследяване на симптоми и енергия.</p>
<p><a href="https://apps.apple.com/us/app/xheal/id6748074977">Изтеглете xHeal</a></p><p>До скоро,<br>Екипът на xHeal</p>"""),
}


def seed_templates():
    if not frappe.db.exists("Email Group", "xHeal newsletter"):
        frappe.get_doc({"doctype": "Email Group", "title": "xHeal newsletter"}).insert(ignore_permissions=True)
    for locale, (subject, body) in WELCOME.items():
        name = f"xHeal welcome {locale} v1"
        if not frappe.db.exists("Email Template", name):
            frappe.get_doc({"doctype": "Email Template", "name": name, "subject": subject, "use_html": 1, "response_html": body}).insert(ignore_permissions=True)


def render(row, subscriber):
    from html import escape
    from urllib.parse import urlencode
    import json
    from xheal_email.api import signature

    if row.template != "welcome":
        frappe.throw("Unapproved template")
    locale = subscriber.locale
    template = frappe.get_doc("Email Template", f"xHeal welcome {locale} v1")
    first_name = frappe.db.get_value("Contact", subscriber.contact, "first_name") or ("there" if locale == "en" else "приятелю")
    labels = {
        "en": {"chronic": "Living with a chronic condition", "optimize": "Optimizing health & performance", "understand": "Understanding my body better"},
        "bg": {"chronic": "Живот с хронично заболяване", "optimize": "Оптимизиране на здравето", "understand": "Разбиране на тялото"},
    }
    context = {"first_name": escape(first_name), "topics": escape(", ".join(labels[locale][t] for t in json.loads(subscriber.topics or "[]")))}
    host = frappe.conf.get("host_name", "").rstrip("/")
    if not host:
        frappe.throw("Public site URL is required")
    url = host + "/api/method/xheal_email.api.unsubscribe?" + urlencode({"subscriber": subscriber.name, "scope": row.subscription, "token": signature(subscriber.name, row.subscription)})
    address = frappe.conf.get("xheal_company_address")
    if not address:
        frappe.throw("Company address is required")
    body = frappe.render_template(template.response_html, context)
    label = "Unsubscribe" if locale == "en" else "Отписване"
    footer = f'<hr><p>{escape(address)}</p><p><a href="{escape(url)}">{label}</a></p>'
    return template.subject, f'<!doctype html><html><body style="font-family:Arial,sans-serif;color:#141933;max-width:600px;margin:auto;padding:24px">{body}{footer}</body></html>'
