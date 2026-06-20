from fastapi import APIRouter

from app.models.greeting import GreetingRequest, GreetingResponse
from app.services.greeting import build_greeting

router = APIRouter(prefix="/greetings", tags=["greetings"])


@router.post("", response_model=GreetingResponse)
async def create_greeting(payload: GreetingRequest) -> GreetingResponse:
    """Thin router: validate at the boundary, delegate to the service."""
    return GreetingResponse(message=build_greeting(payload.name))
