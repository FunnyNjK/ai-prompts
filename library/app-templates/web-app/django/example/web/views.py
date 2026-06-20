from django.shortcuts import get_object_or_404, redirect, render

from .forms import ArticleForm
from .models import Article


def article_list(request):
    """List published articles. Keep views thin; push logic into models."""
    articles = Article.objects.filter(published=True)
    return render(request, "web/article_list.html", {"articles": articles})


def article_detail(request, slug: str):
    article = get_object_or_404(Article, slug=slug, published=True)
    return render(request, "web/article_detail.html", {"article": article})


def article_create(request):
    """Create an article. Validate via the form before saving."""
    if request.method == "POST":
        form = ArticleForm(request.POST)
        if form.is_valid():
            article = form.save()
            return redirect(article)
    else:
        form = ArticleForm()
    return render(request, "web/article_form.html", {"form": form})
