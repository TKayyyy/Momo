FROM node:22-bookworm-slim AS web
WORKDIR /web
COPY apps/web/package*.json ./
RUN npm ci
COPY apps/web/ ./
RUN npm run build

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 FINTRUST_ROOT=/app
WORKDIR /app
COPY pyproject.toml ./
COPY requirements.lock ./
COPY src ./src
RUN pip install --no-cache-dir -c requirements.lock ".[postgres]"
COPY configs ./configs
COPY models/baseline.joblib models/registry.json ./models/
COPY evaluation/reports/detection.json ./evaluation/reports/detection.json
COPY --from=web /web/dist ./apps/web/dist
RUN useradd --create-home --uid 10001 fintrust && mkdir -p /app/var && chown -R fintrust:fintrust /app
USER fintrust
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=3)"
CMD ["fintrust","serve","--host","0.0.0.0","--port","8000"]
