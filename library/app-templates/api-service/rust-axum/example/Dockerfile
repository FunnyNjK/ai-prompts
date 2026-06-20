# ---- Build stage --------------------------------------------------------
FROM rust:1.82-slim AS builder
WORKDIR /app

# Build offline against checked-in .sqlx/ metadata (no DB needed at build time).
ENV SQLX_OFFLINE=true

# Cache dependency compilation: copy manifests, build a stub, then the real src.
COPY Cargo.toml Cargo.lock ./
RUN mkdir src \
    && echo 'fn main() {}' > src/main.rs \
    && echo '' > src/lib.rs \
    && cargo build --release \
    && rm -rf src

# Now copy the real sources and build. The dependency layer above stays cached
# as long as Cargo.toml / Cargo.lock are unchanged.
COPY . .
RUN cargo build --release --bin rust-axum-example

# ---- Runtime stage ------------------------------------------------------
# Distroless: no shell, no package manager, minimal attack surface.
FROM gcr.io/distroless/cc-debian12 AS runtime
WORKDIR /app

COPY --from=builder /app/target/release/rust-axum-example /usr/local/bin/app

EXPOSE 3000
USER nonroot:nonroot
ENTRYPOINT ["/usr/local/bin/app"]
