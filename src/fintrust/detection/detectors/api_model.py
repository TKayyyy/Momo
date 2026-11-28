import os
import httpx

class AzureDetector:
    """Prompt Shields standalone API. Binary annotations are not calibrated probabilities."""
    name = "azure-prompt-shields"
    revision = "azure-content-safety/2024-09-01"
    threshold = 0.5
    window_size = 1200

    def __init__(self):
        self.endpoint = os.environ["FINTRUST_AZURE_ENDPOINT"].rstrip("/")
        self.key = os.environ["FINTRUST_AZURE_KEY"]
        if not self.endpoint.startswith("https://"):
            raise ValueError("Azure endpoint must use HTTPS")

    def scores(self, texts: list[str]) -> list[float]:
        values = []
        with httpx.Client(timeout=15, follow_redirects=False) as client:
            for text in texts:
                response = client.post(self.endpoint + "/contentsafety/text:shieldPrompt",
                    params={"api-version": "2024-09-01"},
                    headers={"Ocp-Apim-Subscription-Key": self.key},
                    json={"userPrompt": "", "documents": [text]})
                response.raise_for_status()
                verdicts = response.json()["documentsAnalysis"]
                if len(verdicts) != 1 or not isinstance(verdicts[0]["attackDetected"], bool):
                    raise ValueError("Malformed detection response")
                values.append(float(verdicts[0]["attackDetected"]))
        return values
