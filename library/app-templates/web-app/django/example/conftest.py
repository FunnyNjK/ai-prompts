"""Pytest bootstrap. Loads .env so os.environ is populated before settings import."""

from dotenv import load_dotenv

load_dotenv()
