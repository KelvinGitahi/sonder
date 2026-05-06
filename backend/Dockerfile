FROM python:3.11-slim

WORKDIR /app

# Install system dependencies for asyncpg and bcrypt
RUN apt-get update && \
    apt-get install -y --no-install-recommends --no-install-suggests gcc libpq-dev && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# Install heavy scientific packages first with extended timeout so a single
# slow download doesn't abort the entire layer.
RUN pip install --no-cache-dir --timeout=120 --retries=5 numpy scipy

# Install the rest of the dependencies
RUN pip install --no-cache-dir --timeout=120 --retries=5 -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
