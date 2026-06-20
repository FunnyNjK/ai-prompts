import factory

from .models import Article


class ArticleFactory(factory.django.DjangoModelFactory):
    """factory-boy factory for test fixtures. Override fields per test."""

    class Meta:
        model = Article

    title = factory.Sequence(lambda n: f"Article {n}")
    slug = factory.Sequence(lambda n: f"article-{n}")
    body = factory.Faker("paragraph")
    published = True
