use axum::routing::get;
use axum::Router;

use crate::state::AppState;

pub mod widgets;

/// Build the application router. Kept separate from `main` so integration
/// tests can construct the exact same router and drive it with
/// `tower::ServiceExt::oneshot`.
pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/health", get(health))
        .route(
            "/widgets",
            get(widgets::list_widgets).post(widgets::create_widget),
        )
        .route("/widgets/:id", get(widgets::get_widget))
        .with_state(state)
}

/// Liveness probe — no state, no dependencies.
async fn health() -> &'static str {
    "ok"
}
