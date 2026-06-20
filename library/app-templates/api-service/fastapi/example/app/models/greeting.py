from pydantic import BaseModel, Field


class GreetingRequest(BaseModel):
    """Inbound payload for a greeting."""

    name: str = Field(min_length=1, max_length=100, examples=["Ada"])


class GreetingResponse(BaseModel):
    """Outbound greeting."""

    message: str = Field(examples=["Hello, Ada!"])
