ARG BASE_IMAGE=569380617479.dkr.ecr.eu-central-1.amazonaws.com/erpnext-crm@sha256:dec9b6193242e690d98ea4a22552e1e757ed8c96017bfebcc4f95f44ce733d07
FROM ${BASE_IMAGE}
COPY --chown=frappe:frappe xheal_email /home/frappe/frappe-bench/apps/xheal_email
RUN /home/frappe/frappe-bench/env/bin/pip install --no-cache-dir -e /home/frappe/frappe-bench/apps/xheal_email
