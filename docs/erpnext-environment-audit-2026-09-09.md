# ERPNext environment audit — 2026-09-09

Read-only inspection through the authenticated browser at `https://crm.xheal.ai/crm/`, AWS CLI profile `xheal-staging`, and explicit Kubernetes context `arn:aws:eks:eu-central-1:569380617479:cluster/xheal-staging`. No contact creation, email sending, configuration changes, or deployments were performed.

## Installed application and hosting

| Component | Verified value |
|---|---|
| Frappe Framework | 16.26.3 |
| ERPNext | 16.26.2 |
| Frappe CRM | 1.77.3 |
| AWS account/region | 569380617479 / eu-central-1 |
| EKS cluster | xheal-staging |
| Namespace | erpnext-staging |
| Helm release/chart | erpnext-crm / erpnext-8.0.65 |
| Container image | `569380617479.dkr.ecr.eu-central-1.amazonaws.com/erpnext-crm:v16.26.3-erpnext-v16.26.2-crm-v1.77.3` |
| Database | MariaDB 10.6, 20 GiB gp3 PVC, bound |
| Shared site storage | 20 GiB EFS RWX PVC, bound |

All ten inspected pods were Running/Ready with zero restarts at inspection: Gunicorn, nginx, scheduler, Socket.IO, MariaDB, cache/queue Valkey, and short/default/long workers. `bench doctor` reported three online workers. Scheduled Job Type records showed recent execution on 2026-09-09 for queue flush/retry and campaign jobs, with `stopped = 0`. This verifies active background processing, not actual outbound delivery.

The CRM UI exposes an existing populated Leads list (288 results in the current filtered view). Do not treat it as a clean test database or infer newsletter consent from those records. Branding displays ApplauseLab; verify xHeal sender/company identity independently.

The site is a self-hosted image/Helm deployment, not a Frappe Cloud installation. A custom app can be packaged in a new image and migrated through the existing deployment process; the source repository/pipeline still needs locating. All relevant app containers must receive a consistent image. Do not install an app only into a running pod.

## Contacts and automation readiness

- Installed types include `Contact`, `Campaign`, `Email Campaign`, `Email Group`, and `Email Group Member`.
- No `CRM Contact` type was found; use and verify the shared `Contact` model rather than inventing a CRM-specific contact type.
- **No `Newsletter` DocType was returned**, including a wildcard newsletter-name query. Earlier generic recommendations to use the native Newsletter UI must be revised for this v16 installation. Determine a version-compatible broadcast implementation before promising that feature.
- No sequence-named DocTypes found. Subscription-named types belong to accounting, not marketing consent.
- Zero Email Campaign records and zero Email Groups returned.
- Two Campaign and two Email Template records exist; none are the audited HubSpot journeys.
- Inspected Contact/CRM Lead custom fields do not include the planned newsletter/onboarding consent, topics, or sequence state. Existing lead enrichment fields belong to other integrations and should be preserved.
- The installed `send_email_to_leads_or_contacts` job is **Daily Maintenance**, confirming the native campaign timing limitation on the actual installation as well as the previously researched v15 source.

## Outbound email

The only Email Account returned is `kris@xheal.ai` using `smtp.gmail.com`; both `enable_outgoing` and `default_outgoing` are 0. No usable outgoing Email Account is currently configured through this mechanism. This inspection did not export SMTP passwords or API secrets, and does not rule out unrelated application-specific sending elsewhere.

### Existing Amazon SES capacity

In eu-central-1, `xheal-staging`:

- Production access enabled; sending enabled; enforcement status HEALTHY.
- Daily quota: 50,000; send rate: 14/second; reported sent in last 24 hours: 0.
- Both `xheal.ai` and `hello@xheal.ai` are verified for sending.
- **Both identities report DKIM FAILED**, although signing is enabled.
- No identity-default configuration set is assigned to these identities. Inspect any application/request-level event handling before concluding no delivery events exist anywhere.
- The domain has no custom MAIL FROM domain in the returned settings.

Public DNS lookup returned ENOTFOUND for all three SES-required DKIM CNAMEs:

| Name | Expected CNAME target |
|---|---|
| `o2rnksb6cmwqy76rfi5o23nvig6lmouu._domainkey.xheal.ai` | `o2rnksb6cmwqy76rfi5o23nvig6lmouu.dkim.amazonses.com` |
| `qrkb77l24lrmz3ehd3vjuujgmlt67adt._domainkey.xheal.ai` | `qrkb77l24lrmz3ehd3vjuujgmlt67adt.dkim.amazonses.com` |
| `l5igeihlpmdtl6pd3lq4nbsjsdv7ps3i._domainkey.xheal.ai` | `l5igeihlpmdtl6pd3lq4nbsjsdv7ps3i.dkim.amazonses.com` |

These are public DNS records, not secrets. Add/restore the records through the authoritative DNS account, then verify DNS and SES DKIM SUCCESS before deployed email acceptance. The website runbook places xheal.ai DNS in account `050451365515` / profile `xheal`; verify the current hosted zone before editing. Do not replace other providers' DKIM records.

## Implementation consequences

1. Build a local environment matching the three installed versions, with Mailpit and synthetic contacts. Actual live contacts must not be used as local fixtures.
2. Implement Contact + independent preferences + idempotent enrollment transaction in a versioned custom Frappe app, using the existing scheduler/worker infrastructure.
3. Implement elapsed-time sequences rather than relying on daily native campaigns. Migrate approved templates and working preference links.
4. Use existing SES for deployed sending after fixing DKIM, configuring a restricted sender integration, and implementing bounce/complaint suppression. No new email vendor is necessary solely for this migration.
5. Follow the local acceptance -> deployment -> internal-recipient deployed acceptance gates in the migration plan. The current site is already populated; keep new automated sending restricted until verified.

Still needed: application/deployment source repository, local container runtime/environment setup, and the internal test recipient. Credentials should be provisioned server-side when the adapter is ready, not copied into frontend configuration or chat.
