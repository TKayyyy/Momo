variable "name_prefix" {
  description = "Resource naming prefix (e.g., fintrust-dev)"
  type        = string
}

variable "prompt_attack_strength" {
  description = "Bedrock Guardrails PROMPT_ATTACK filter strength (LOW, MEDIUM, HIGH)"
  type        = string
  default     = "HIGH"

  validation {
    condition     = contains(["LOW", "MEDIUM", "HIGH"], var.prompt_attack_strength)
    error_message = "prompt_attack_strength must be LOW, MEDIUM, or HIGH."
  }
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
