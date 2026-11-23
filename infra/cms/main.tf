terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
    kubernetes = { source = "hashicorp/kubernetes", version = "~> 2.38" }
  }
  backend "s3" {
    bucket = "xheal-staging-tf-remote-state"
    key = "cms/terraform.tfstate"
    region = "eu-central-1"
    use_lockfile = true
    encrypt = true
  }
}

provider "aws" {
  region = "eu-central-1"
  allowed_account_ids = ["569380617479"]
  default_tags { tags = { Project = "xheal-cms", ManagedBy = "terraform" } }
}
provider "aws" {
  alias = "dns"
  region = "us-east-2"
  profile = "xheal"
  allowed_account_ids = ["050451365515"]
}
data "aws_eks_cluster" "existing" { name = "xheal-staging" }
provider "kubernetes" {
  host = data.aws_eks_cluster.existing.endpoint
  cluster_ca_certificate = base64decode(data.aws_eks_cluster.existing.certificate_authority[0].data)
  exec {
    api_version = "client.authentication.k8s.io/v1beta1"
    command = "aws"
    args = ["eks", "get-token", "--cluster-name", "xheal-staging", "--region", "eu-central-1"]
  }
}
resource "kubernetes_namespace_v1" "cms" {
  metadata { name = "xheal-cms" }
  lifecycle { prevent_destroy = true }
}
resource "kubernetes_storage_class_v1" "cms" {
  metadata { name = "xheal-cms-gp3-retain" }
  storage_provisioner = "ebs.csi.aws.com"
  reclaim_policy = "Retain"
  volume_binding_mode = "WaitForFirstConsumer"
  allow_volume_expansion = true
  parameters = { type = "gp3", encrypted = "true" }
}
data "aws_lb" "shared" { name = "k8s-xhealstaging-23742acbdd" }
resource "aws_ecr_repository" "cms" {
  name = "xheal-staging/cms"
  image_tag_mutability = "IMMUTABLE"
  image_scanning_configuration { scan_on_push = true }
}
resource "aws_ecr_lifecycle_policy" "cms" {
  repository = aws_ecr_repository.cms.name
  policy = jsonencode({ rules = [{ rulePriority = 1, description = "Expire untagged build layers", selection = { tagStatus = "untagged", countType = "sinceImagePushed", countUnit = "days", countNumber = 7 }, action = { type = "expire" } }] })
}
resource "aws_s3_bucket" "backups" {
  bucket = "xheal-cms-backups-569380617479"
  lifecycle { prevent_destroy = true }
}
resource "aws_s3_bucket_public_access_block" "backups" {
  bucket = aws_s3_bucket.backups.id
  block_public_acls = true
  block_public_policy = true
  ignore_public_acls = true
  restrict_public_buckets = true
}
resource "aws_s3_bucket_server_side_encryption_configuration" "backups" {
  bucket = aws_s3_bucket.backups.id
  rule {
    apply_server_side_encryption_by_default { sse_algorithm = "AES256" }
  }
}
resource "aws_s3_bucket_lifecycle_configuration" "backups" {
  bucket = aws_s3_bucket.backups.id
  rule {
    id = "daily-retention"
    status = "Enabled"
    filter { prefix = "daily/" }
    expiration { days = 14 }
    abort_incomplete_multipart_upload { days_after_initiation = 1 }
  }
}
resource "aws_secretsmanager_secret" "cms" {
  name = "xheal-cms/runtime"
  description = "Strapi runtime keys and initial owner credentials; values populated outside Terraform state"
  recovery_window_in_days = 30
  lifecycle { prevent_destroy = true }
}
locals {
  issuer = replace(data.aws_eks_cluster.existing.identity[0].oidc[0].issuer, "https://", "")
}
resource "aws_iam_role" "cms" {
  name = "xheal-cms-runtime"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Principal = { Federated = "arn:aws:iam::569380617479:oidc-provider/${local.issuer}" }, Action = "sts:AssumeRoleWithWebIdentity", Condition = { StringEquals = { "${local.issuer}:aud" = "sts.amazonaws.com", "${local.issuer}:sub" = "system:serviceaccount:xheal-cms:cms" } } }] })
}
resource "aws_iam_role_policy" "runtime" {
  role = aws_iam_role.cms.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [
    { Effect = "Allow", Action = ["s3:PutObject"], Resource = "${aws_s3_bucket.backups.arn}/daily/*" },
    { Effect = "Allow", Action = ["ses:SendEmail", "ses:SendRawEmail"], Resource = "arn:aws:ses:eu-central-1:569380617479:identity/xheal.ai", Condition = { StringEquals = { "ses:FromAddress" = "cms@xheal.ai" } } }
  ] })
}
resource "aws_acm_certificate" "cms" {
  domain_name = "cms.xheal.ai"
  validation_method = "DNS"
  lifecycle { create_before_destroy = true }
}
resource "aws_route53_record" "validation" {
  provider = aws.dns
  for_each = { for record in aws_acm_certificate.cms.domain_validation_options : record.domain_name => record }
  zone_id = "Z07696072G209B9Q0F0AS"
  name = each.value.resource_record_name
  type = each.value.resource_record_type
  ttl = 300
  records = [each.value.resource_record_value]
}
resource "aws_acm_certificate_validation" "cms" {
  certificate_arn = aws_acm_certificate.cms.arn
  validation_record_fqdns = [for record in aws_route53_record.validation : record.fqdn]
}
resource "aws_route53_record" "cms" {
  provider = aws.dns
  zone_id = "Z07696072G209B9Q0F0AS"
  name = "cms.xheal.ai"
  type = "A"
  alias {
    name = data.aws_lb.shared.dns_name
    zone_id = data.aws_lb.shared.zone_id
    evaluate_target_health = false
  }
}
resource "aws_iam_role" "deploy" {
  name = "xheal-cms-github-deploy"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Principal = { Federated = "arn:aws:iam::569380617479:oidc-provider/token.actions.githubusercontent.com" }, Action = "sts:AssumeRoleWithWebIdentity", Condition = { StringEquals = { "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com", "token.actions.githubusercontent.com:sub" = "repo:xheal/xheal-website:ref:refs/heads/main" } } }] })
}
resource "aws_iam_role_policy" "deploy" {
  role = aws_iam_role.deploy.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [
    { Effect = "Allow", Action = ["ecr:GetAuthorizationToken"], Resource = "*" },
    { Effect = "Allow", Action = ["ecr:BatchCheckLayerAvailability", "ecr:BatchGetImage", "ecr:GetDownloadUrlForLayer", "ecr:InitiateLayerUpload", "ecr:UploadLayerPart", "ecr:CompleteLayerUpload", "ecr:PutImage", "ecr:DescribeImages"], Resource = aws_ecr_repository.cms.arn },
    { Effect = "Allow", Action = ["eks:DescribeCluster"], Resource = data.aws_eks_cluster.existing.arn },
    { Effect = "Allow", Action = ["secretsmanager:GetSecretValue"], Resource = aws_secretsmanager_secret.cms.arn }
  ] })
}
resource "aws_eks_access_entry" "deploy" {
  cluster_name = data.aws_eks_cluster.existing.name
  principal_arn = aws_iam_role.deploy.arn
}
resource "aws_eks_access_policy_association" "deploy" {
  cluster_name = data.aws_eks_cluster.existing.name
  principal_arn = aws_iam_role.deploy.arn
  policy_arn = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSEditPolicy"
  access_scope {
    type = "namespace"
    namespaces = ["xheal-cms"]
  }
  depends_on = [aws_eks_access_entry.deploy]
}
output "certificate_arn" { value = aws_acm_certificate_validation.cms.certificate_arn }
output "image_repository" { value = aws_ecr_repository.cms.repository_url }
output "runtime_role_arn" { value = aws_iam_role.cms.arn }
output "deploy_role_arn" { value = aws_iam_role.deploy.arn }
output "backup_bucket" { value = aws_s3_bucket.backups.id }
