# Module: `ai`

Tạo Amazon Bedrock Guardrail và phiên bản phát hành cố định để lọc tấn công prompt và ẩn dữ liệu PII thanh toán.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_bedrock_guardrail`: định nghĩa chính sách lọc nội dung (`PROMPT_ATTACK`, các bộ lọc thù ghét, bạo lực, tình dục, xúc phạm) và quy tắc ẩn thông tin nhạy cảm (`CREDIT_DEBIT_CARD_NUMBER`, `EMAIL`, `PHONE`).
- `aws_bedrock_guardrail_version`: xuất bản snapshot phiên bản bất biến cho môi trường chạy.

## Requirements

| Name | Version |
| --- | --- |
| terraform | `>= 1.10, < 2.0` |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |

## Providers

| Name | Version |
| --- | --- |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |

## Modules

No modules.

## Resources

| Name | Type |
| --- | --- |
| [aws_bedrock_guardrail](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/bedrock_guardrail).`this` | resource |
| [aws_bedrock_guardrail_version](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/bedrock_guardrail_version).`this` | resource |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for Bedrock Guardrail | `string` | n/a | yes |
| `prompt_attack_strength` | Bedrock Guardrails PROMPT_ATTACK filter strength (LOW, MEDIUM, HIGH) | `string` | `"HIGH"` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `guardrail_id` | Bedrock Guardrail ID |
| `guardrail_arn` | Bedrock Guardrail ARN for IAM least-privilege scoping |
| `guardrail_version` | Published Bedrock Guardrail version |
