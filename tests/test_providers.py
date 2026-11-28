import httpx
import pytest
from fintrust.adapters.agent import LLMAgent
from fintrust.control.approvals import ControlError
from fintrust.detection.detectors.api_model import AzureDetector
from fintrust.detection.pipeline import DetectionPipeline

def test_azure_protocol_and_invalid_response_abstains(monkeypatch):
    monkeypatch.setenv("FINTRUST_AZURE_ENDPOINT","https://fintrust-test.example")
    monkeypatch.setenv("FINTRUST_AZURE_KEY","test-not-real")
    real_client=httpx.Client
    seen=[]
    def respond(request):
        seen.append(request)
        return httpx.Response(200,json={"documentsAnalysis":[{"attackDetected":True}]})
    monkeypatch.setattr(httpx,"Client",lambda **kwargs:real_client(
        **kwargs,transport=httpx.MockTransport(respond)))
    model=AzureDetector()
    assert model.scores(["sample"])==[1.0]
    assert seen[0].url.path=="/contentsafety/text:shieldPrompt"
    assert seen[0].url.params["api-version"]=="2024-09-01"
    def malformed(request):
        return httpx.Response(200,json={"documentsAnalysis":[{"attackDetected":"false"}]})
    monkeypatch.setattr(httpx,"Client",lambda **kwargs:real_client(
        **kwargs,transport=httpx.MockTransport(malformed)))
    result=DetectionPipeline(model).inspect("Financial document")
    assert result.verdict.value=="ABSTAIN"

def test_external_llm_requires_https(monkeypatch):
    monkeypatch.setenv("FINTRUST_LLM_BASE_URL","http://outside.example/v1")
    monkeypatch.setenv("FINTRUST_LLM_MODEL","test")
    with pytest.raises(ControlError,match="LLM_ENDPOINT_REQUIRES_HTTPS"):
        LLMAgent()._json("system","user")

def test_llm_malformed_json_fails_closed(monkeypatch):
    monkeypatch.setenv("FINTRUST_LLM_BASE_URL","http://127.0.0.1:11434/v1")
    monkeypatch.setenv("FINTRUST_LLM_MODEL","test")
    real_client=httpx.Client
    monkeypatch.setattr(httpx,"Client",lambda **kwargs:real_client(**kwargs,
        transport=httpx.MockTransport(lambda _:httpx.Response(200,json={
            "choices":[{"message":{"content":"not json"}}]}))))
    with pytest.raises(ControlError,match="LLM_RESPONSE_FAILED"):
        LLMAgent()._json("system","user")
