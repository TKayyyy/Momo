# Module: `serverless-compute`

Provisions the **`dev` (`Stage 1`)** ARM64 Lambda Container compute tier inside the Private VPC:

- **`api` Lambda**: FastAPI + Mangum + self-trained `baseline.joblib` + Control Layer.
- **`db_init` Lambda**: One-shot PostgreSQL schema initializer & demo wallet/invoice resetter.
- **API Gateway Routes**: Wires `GET /api/health` & `GET /api/meta` publicly and protects `ANY /api/{proxy+}` with the Native Cognito JWT Authorizer.
