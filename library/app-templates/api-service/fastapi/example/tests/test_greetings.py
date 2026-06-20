import httpx
import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def client() -> "httpx.AsyncClient":
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


async def test_health(client: AsyncClient) -> None:
    resp = await client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


async def test_create_greeting(client: AsyncClient) -> None:
    resp = await client.post("/greetings", json={"name": "Ada"})
    assert resp.status_code == 200
    assert resp.json() == {"message": "Hello, Ada!"}


async def test_create_greeting_rejects_empty_name(client: AsyncClient) -> None:
    resp = await client.post("/greetings", json={"name": ""})
    assert resp.status_code == 422
