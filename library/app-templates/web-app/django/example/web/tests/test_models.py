import pytest

from web.factories import ArticleFactory

pytestmark = pytest.mark.django_db


def test_str_returns_title():
    article = ArticleFactory(title="Hello World")
    assert str(article) == "Hello World"


def test_get_absolute_url_uses_slug():
    article = ArticleFactory(slug="hello-world")
    assert article.get_absolute_url() == "/hello-world/"


def test_default_ordering_is_newest_first():
    older = ArticleFactory()
    newer = ArticleFactory()
    assert list(type(older).objects.all()) == [newer, older]
