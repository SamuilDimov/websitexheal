// One-time/admin provisioning. Subsequent releases use deploy-demo.mjs.
import { execFileSync } from "node:child_process";
import { packageDemo } from "./package-demo.mjs";

const account = "569380617479";
const profile = process.env.AWS_PROFILE ?? "xheal-staging";
const region = "eu-central-1";
const bucket = `xheal-website-deploy-${account}`;
function aws(args) {
  return JSON.parse(execFileSync("aws", [...args, "--profile", profile, "--region", region, "--output", "json"], { encoding: "utf8" }));
}
if (aws(["sts", "get-caller-identity"]).Account !== account) throw new Error("Unexpected account");
// Reuse the artifact bucket and origin-token secret created for the newsletter.
const originSecret = aws(["secretsmanager", "describe-secret", "--secret-id", "xheal/website/newsletter-origin"]).ARN;
const artifact = await packageDemo();
const key = `demo/${artifact.sha}.zip`;
aws(["s3api", "put-object", "--bucket", bucket, "--key", key, "--body", artifact.zip]);
execFileSync("aws", ["cloudformation", "deploy", "--profile", profile, "--region", region,
  "--stack-name", "xheal-website-demo", "--template-file", "infra/aws/demo-stack.yaml",
  "--capabilities", "CAPABILITY_IAM", "--no-fail-on-empty-changeset", "--parameter-overrides",
  `CodeBucket=${bucket}`, `CodeKey=${key}`, `OriginTokenSecretArn=${originSecret}`,
], { stdio: "inherit" });
const stage = aws(["apigatewayv2", "get-stage", "--api-id", "7lykqeemra", "--stage-name", "$default"]);
aws(["apigatewayv2", "update-stage", "--api-id", "7lykqeemra", "--stage-name", "$default", "--route-settings", JSON.stringify({
  ...stage.RouteSettings,
  "POST /api/demo": { ThrottlingRateLimit: 2, ThrottlingBurstLimit: 5, DetailedMetricsEnabled: false },
  "POST /api/provider-request": { ThrottlingRateLimit: 2, ThrottlingBurstLimit: 5, DetailedMetricsEnabled: false },
})]);
execFileSync("aws", ["iam", "put-role-policy", "--profile", profile, "--region", region,
  "--role-name", "xheal-website-github-deploy", "--policy-name", "DemoLambdaRelease", "--policy-document", JSON.stringify({
    Version: "2012-10-17", Statement: [{ Effect: "Allow", Action: ["lambda:GetFunction", "lambda:GetFunctionConfiguration", "lambda:UpdateFunctionCode", "lambda:PublishVersion", "lambda:UpdateAlias"],
      Resource: [`arn:aws:lambda:${region}:${account}:function:xheal-website-demo`, `arn:aws:lambda:${region}:${account}:function:xheal-website-demo:live`],
    }],
  }),
], { stdio: "inherit" });
console.log(`Demo infrastructure ready. Artifact: s3://${bucket}/${key}`);
