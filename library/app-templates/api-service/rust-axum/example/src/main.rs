use std::net::SocketAddr;

use tower_http::trace::TraceLayer;
use tracing_subscriber::EnvFilter;

use rust_axum_example::routes;
use rust_axum_example::state::AppState;

#[tokio::main]
async fn main() {
    // Structured logging. Honour RUST_LOG, default to `info`.
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .init();

    // In a real service, build the state from config + a sqlx pool here:
    //   let pool = sqlx::PgPool::connect(&std::env::var("DATABASE_URL")?).await?;
    //   let state = AppState { pool };
    let state = AppState::new();

    let app = routes::router(state).layer(TraceLayer::new_for_http());

    let addr = SocketAddr::from(([0, 0, 0, 0], 3000));
    tracing::info!(%addr, "starting server");

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("failed to bind address");

    axum::serve(listener, app).await.expect("server error");
}
