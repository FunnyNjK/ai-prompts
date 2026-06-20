//! Library crate: holds the router, state, and error types so that both the
//! binary (`main.rs`) and the integration tests (`tests/`) build against the
//! exact same code. Integration tests can only import from a library target,
//! which is why the app lives here rather than in `main.rs`.

pub mod error;
pub mod routes;
pub mod state;

pub use error::AppError;
pub use state::AppState;
