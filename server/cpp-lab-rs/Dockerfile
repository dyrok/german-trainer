FROM rust:1-slim-bookworm AS builder
WORKDIR /app
COPY Cargo.toml Cargo.lock* ./
RUN mkdir src && echo "fn main() {}" > src/main.rs && cargo build --release || true
COPY src ./src
RUN touch src/main.rs && cargo build --release

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ \
    ca-certificates \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --create-home --shell /bin/false sandbox \
    && mkdir -p /app/data && chown -R sandbox:sandbox /app/data

COPY --from=builder /app/target/release/cpp-lab-rs /usr/local/bin/cpp-lab-rs

ENV PORT=8787 \
    RUST_LOG=info \
    CPP_COMPILER=g++ \
    CPP_LAB_MAX_CONCURRENT=4 \
    CPP_LAB_COMPILE_TIMEOUT_MS=8000 \
    CPP_LAB_EXEC_TIMEOUT_MS=2000 \
    DATA_DIR=/app/data

EXPOSE 8787
USER sandbox

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8787/health || exit 1

CMD ["cpp-lab-rs"]
