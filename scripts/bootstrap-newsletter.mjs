// One-time/admin infrastructure provisioning. Does not deploy the static website.
// Subsequent releases use deploy-newsletter.mjs, matching the existing Lambda alias release pattern.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { packageNewsletter } from "./package-newsletter.mjs";

const account = "569380617479";
const profile = process.env.AWS_PROFILE ?? "xheal-staging";
const region = "eu-central-1";
const bucket = `xheal-website-deploy-${account}`;
const secretName = "xheal/website/newsletter-origin";
function aws(args, input) {
  let directory;
  try {
    if (input) {
      // Node pipes are not readable through /dev/stdin by AWS CLI on macOS.
      // Use a private temporary input file, outside the repo, removed in finally.
      directory = mkdtempSync(path.join(tmpdir(), "xheal-secret-input-"));
      const file = path.join(directory, "input.json");
      writeFileSync(file, JSON.stringify(input), { mode: 0o600 });
      args = [...args, "--cli-input-json", `file://${file}`];
    }
    const output = execFileSync("aws", [...args, "--profile", profile, "--region", region, "--output", "json"], { encoding: "utf8" });
    return output.trim() ? JSON.parse(output) : null;
  } finally {
    if (directory) rmSync(directory, { recursive: true, force: true });
  }
}
if (aws(["sts", "get-caller-identity"]).Account !== account) throw new Error("Unexpected account");
const buckets = aws(["s3api", "list-buckets"]).Buckets;
if (!buckets.some(item => item.Name === bucket)) {
  aws(["s3api", "create-bucket", "--bucket", bucket, "--create-bucket-configuration", `LocationConstraint=${region}`]);
}
aws(["s3api", "put-public-access-block", "--bucket", bucket, "--public-access-block-configuration", "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"]);
aws(["s3api", "put-bucket-versioning", "--bucket", bucket, "--versioning-configuration", "Status=Enabled"]);
aws(["s3api", "put-bucket-encryption", "--bucket", bucket, "--server-side-encryption-configuration", JSON.stringify({ Rules: [{ ApplyServerSideEncryptionByDefault: { SSEAlgorithm: "AES256" } }] })]);

// Transfer the existing origin token through protected temporary CLI input to
// Secrets Manager. Never put its value in arguments, stdout, or repository files.
const distribution = aws(["cloudfront", "get-distribution-config", "--id", "E1H6219NW8HF8B"]);
const origin = distribution.DistributionConfig.Origins.Items.find(item => item.Id === "xheal-website-api");
const token = origin?.CustomHeaders?.Items?.find(header => header.HeaderName.toLowerCase() === "x-xheal-origin-token")?.HeaderValue;
if (!token) throw new Error("Expected CloudFront API origin token not found");
const secrets = aws(["secretsmanager", "list-secrets"]).SecretList;
let secretArn = secrets.find(secret => secret.Name === secretName)?.ARN;
if (secretArn) {
  const current = JSON.parse(aws(["secretsmanager", "get-secret-value", "--secret-id", secretArn]).SecretString);
  if (current.originToken !== token) throw new Error("Existing secret does not match CloudFront; reconcile before deployment");
} else {
  secretArn = aws(["secretsmanager", "create-secret"], { Name: secretName, SecretString: JSON.stringify({ originToken: token }) }).ARN;
}
const artifact = await packageNewsletter();
const key = `newsletter/${artifact.sha}.zip`;
aws(["s3api", "put-object", "--bucket", bucket, "--key", key, "--body", artifact.zip]);
// Use CLI deploy directly: its human-readable output is not JSON.
execFileSync("aws", ["cloudformation", "deploy", "--profile", profile, "--region", region,
  "--stack-name", "xheal-website-newsletter", "--template-file", "infra/aws/newsletter-stack.yaml",
  "--capabilities", "CAPABILITY_IAM", "--no-fail-on-empty-changeset", "--parameter-overrides",
  `CodeBucket=${bucket}`, `CodeKey=${key}`, `OriginTokenSecretArn=${secretArn}`,
], { stdio: "inherit" });

const stage = aws(["apigatewayv2", "get-stage", "--api-id", "7lykqeemra", "--stage-name", "$default"]);
aws(["apigatewayv2", "update-stage", "--api-id", "7lykqeemra", "--stage-name", "$default", "--route-settings", JSON.stringify({
  ...stage.RouteSettings,
  "POST /api/newsletter": { ThrottlingRateLimit: 5, ThrottlingBurstLimit: 10, DetailedMetricsEnabled: false },
})]);
aws(["iam", "put-role-policy", "--role-name", "xheal-website-github-deploy", "--policy-name", "NewsletterLambdaRelease", "--policy-document", JSON.stringify({
  Version: "2012-10-17", Statement: [{ Effect: "Allow", Action: ["lambda:GetFunction", "lambda:GetFunctionConfiguration", "lambda:UpdateFunctionCode", "lambda:PublishVersion", "lambda:UpdateAlias"],
    Resource: [`arn:aws:lambda:${region}:${account}:function:xheal-website-newsletter`, `arn:aws:lambda:${region}:${account}:function:xheal-website-newsletter:live`],
  }],
})]);
console.log(`Newsletter infrastructure ready. Artifact: s3://${bucket}/${key}. No HubSpot submission made.`);
