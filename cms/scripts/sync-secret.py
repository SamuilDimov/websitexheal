"""Sync existing Secrets Manager values without exposing them in CLI output or Helm state."""
import json
import subprocess

result = subprocess.run(
    ["aws", "secretsmanager", "get-secret-value", "--secret-id", "xheal-cms/runtime", "--region", "eu-central-1", "--query", "SecretString", "--output", "text"],
    capture_output=True, text=True, check=True,
)
secret = {
    "apiVersion": "v1", "kind": "Secret",
    "metadata": {"name": "cms-runtime", "namespace": "xheal-cms"},
    "type": "Opaque", "stringData": json.loads(result.stdout),
}
subprocess.run(["kubectl", "apply", "--server-side", "--field-manager=xheal-cms-secrets", "-f", "-"], input=json.dumps(secret), text=True, check=True)
