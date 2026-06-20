import pytest
from django.urls import reverse

from web.factories import ArticleFactory

pytestmark = pytest.mark.django_db


def test_list_shows_only_published(client):
    ArticleFactory(title="Live", published=True)
    ArticleFactory(title="Draft", published=False)
    response = client.get(reverse("web:article_list"))
    assert response.status_code == 200
    assert b"Live" in response.content
    assert b"Draft" not in response.content


def test_detail_404_for_unpublished(client):
    article = ArticleFactory(published=False)
    response = client.get(reverse("web:article_detail", kwargs={"slug": article.slug}))
    assert response.status_code == 404


def test_create_view_persists_article(client):
    response = client.post(
        reverse("web:article_create"),
        data={
            "title": "Created via form",
            "slug": "created-via-form",
            "body": "Body.",
            "published": True,
        },
    )
    assert response.status_code == 302
    assert ArticleFactory._meta.model.objects.filter(slug="created-via-form").exists()
