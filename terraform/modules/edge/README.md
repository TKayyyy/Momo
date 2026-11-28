# Module: `edge`

Provisions the unified single-origin HTTPS edge (**Amazon CloudFront** + private **Amazon S3 with OAC**):

- `/*` → S3 SPA bucket with a `cloudfront-js-2.0` viewer-request function rewriting SPA routes to `/index.html` without masking `/api/*` JSON errors.
- `/api/*` → Backend API (API Gateway in `dev`, ALB in `staging`/`prod`) using `Managed-CachingDisabled` + `Managed-AllViewerExceptHostHeader`.
- Optional `web_acl_arn` attaches AWS WAF v2 in `staging` (`Stage 2`) and `prod` (`Stage 3`).
