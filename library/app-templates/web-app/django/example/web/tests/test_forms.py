import pytest

from web.forms import ArticleForm

# ModelForm validation hits the DB (unique slug check), so enable db access.
pytestmark = pytest.mark.django_db


def test_valid_form():
    form = ArticleForm(
        data={
            "title": "A Good Title",
            "slug": "a-good-title",
            "body": "Some body text.",
            "published": True,
        }
    )
    assert form.is_valid()


def test_short_title_is_rejected():
    form = ArticleForm(data={"title": "Hi", "slug": "hi", "body": "x", "published": False})
    assert not form.is_valid()
    assert "title" in form.errors
