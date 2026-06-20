use std::sync::Arc;
use std::sync::RwLock;

/// Shared application state handed to every handler via the `State` extractor.
///
/// Hold long-lived, cheaply-cloneable dependencies here (a `sqlx` pool, config,
/// HTTP clients). `AppState` derives `Clone`; clone it freely — the inner
/// handle is reference-counted, not a deep copy.
///
/// In a real service you would store `pool: sqlx::PgPool`. To keep this example
/// runnable without a live Postgres, we use an in-memory store instead. Swap
/// `store` for `pool` once you wire up a database.
#[derive(Clone)]
pub struct AppState {
    pub store: Arc<RwLock<Vec<crate::routes::widgets::Widget>>>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            store: Arc::new(RwLock::new(Vec::new())),
        }
    }
}

impl Default for AppState {
    fn default() -> Self {
        Self::new()
    }
}
