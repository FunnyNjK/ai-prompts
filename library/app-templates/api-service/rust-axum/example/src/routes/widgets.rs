use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::Json;
use serde::{Deserialize, Serialize};

use crate::error::AppError;
use crate::state::AppState;

/// A widget as returned to clients. Response types are `Serialize`.
#[derive(Debug, Clone, Serialize)]
pub struct Widget {
    pub id: u64,
    pub name: String,
}

/// Incoming payload for creating a widget. Request types are `Deserialize`
/// and validated at the boundary before any work is done.
#[derive(Debug, Deserialize)]
pub struct CreateWidget {
    pub name: String,
}

/// GET /widgets — list all widgets.
pub async fn list_widgets(State(state): State<AppState>) -> Result<Json<Vec<Widget>>, AppError> {
    let store = state.store.read().expect("store lock poisoned");
    Ok(Json(store.clone()))
}

/// GET /widgets/:id — fetch one widget or 404.
pub async fn get_widget(
    State(state): State<AppState>,
    Path(id): Path<u64>,
) -> Result<Json<Widget>, AppError> {
    let store = state.store.read().expect("store lock poisoned");
    store
        .iter()
        .find(|w| w.id == id)
        .cloned()
        .map(Json)
        .ok_or(AppError::NotFound)
}

/// POST /widgets — validate, create, return 201 with the new widget.
pub async fn create_widget(
    State(state): State<AppState>,
    Json(payload): Json<CreateWidget>,
) -> Result<(StatusCode, Json<Widget>), AppError> {
    let name = payload.name.trim();
    if name.is_empty() {
        return Err(AppError::BadRequest("name must not be empty".into()));
    }

    let mut store = state.store.write().expect("store lock poisoned");
    let id = store.len() as u64 + 1;
    let widget = Widget {
        id,
        name: name.to_string(),
    };
    store.push(widget.clone());

    Ok((StatusCode::CREATED, Json(widget)))
}
