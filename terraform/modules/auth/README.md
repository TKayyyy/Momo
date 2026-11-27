# Module: `auth`

Provisions **Amazon Cognito User Pool** + public SPA App Client (`generate_secret = false`) with custom claim `custom:owner_id` (`owner_demo` / `owner_linh`) and configurable MFA (`OFF` in dev, `OPTIONAL` in staging, `ON` in prod).
