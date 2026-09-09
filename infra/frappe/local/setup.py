"""Local-only provisioning. Never run against the populated AWS site."""
import json
from pathlib import Path
import secrets
import subprocess

bench = Path("/home/frappe/frappe-bench")
sites = bench / "sites"
site = "newsletter.localhost"
(sites / "apps.txt").write_text("frappe\nerpnext\ncrm\nxheal_email\n")
common = sites / "common_site_config.json"
config = json.loads(common.read_text()) if common.exists() else {}
config.update(db_host="db", db_port=3306, redis_cache="redis://redis:6379/0", redis_queue="redis://redis:6379/1", redis_socketio="redis://redis:6379/2", socketio_port=9000)
common.write_text(json.dumps(config))
if not (sites / site / "site_config.json").exists():
    subprocess.run(["bench", "new-site", site, "--db-root-password", "local-newsletter-only", "--admin-password", "local-review-only", "--mariadb-user-host-login-scope", "%", "--install-app", "erpnext", "--install-app", "crm"], check=True)
subprocess.run(["bench", "--site", site, "install-app", "xheal_email"], check=True)
site_config = sites / site / "site_config.json"
settings = json.loads(site_config.read_text())
settings.update(host_name="http://localhost:8085", xheal_local_mode=True, xheal_sending_enabled=True, xheal_audience_enabled=False, xheal_transport="mailpit", xheal_sender="xHeal Local <hello@xheal.ai>", xheal_company_address="LOCAL TEST ONLY — xHeal", xheal_test_recipients=["review@example.com", "sequence@example.com", "unsubscribe@example.com", "bulgarian@example.com"], allow_tests=True)
settings.setdefault("xheal_unsubscribe_secret", secrets.token_hex(32))
site_config.write_text(json.dumps(settings))
subprocess.run(["bench", "--site", site, "execute", "xheal_email.local_test.provision_user"], check=True)
subprocess.run(["bench", "--site", site, "enable-scheduler"], check=True)
print("Local ERPNext provisioned; UI http://localhost:8085 / Administrator / local-review-only")
