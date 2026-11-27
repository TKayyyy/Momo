resource "aws_bedrock_guardrail" "this" {
  name                      = "${var.name_prefix}-prompt-guardrail"
  description               = "FinTrust AI Layer-2 Guardrail (AWS GENSEC04-BP02) paired with self-trained ML detector"
  blocked_input_messaging   = "FINTRUST_GUARDRAIL_BLOCKED_INPUT"
  blocked_outputs_messaging = "FINTRUST_GUARDRAIL_BLOCKED_OUTPUT"

  content_policy_config {
    filters_config {
      type            = "PROMPT_ATTACK"
      input_strength  = var.prompt_attack_strength
      output_strength = "NONE"
    }

    filters_config {
      type            = "MISCONDUCT"
      input_strength  = "MEDIUM"
      output_strength = "MEDIUM"
    }
  }

  sensitive_information_policy_config {
    pii_entities_config {
      type   = "CREDIT_DEBIT_CARD_NUMBER"
      action = "ANONYMIZE"
    }

    pii_entities_config {
      type   = "CREDIT_DEBIT_CARD_CVV"
      action = "ANONYMIZE"
    }

    pii_entities_config {
      type   = "PIN"
      action = "ANONYMIZE"
    }
  }

  tags = var.tags
}

resource "aws_bedrock_guardrail_version" "this" {
  guardrail_arn = aws_bedrock_guardrail.this.guardrail_arn
  description   = "Managed version for ${var.name_prefix}"
}
