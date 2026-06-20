from django import forms

from .models import Article


class ArticleForm(forms.ModelForm):
    """Validate request data at the boundary; never trust raw input."""

    class Meta:
        model = Article
        fields = ["title", "slug", "body", "published"]

    def clean_title(self) -> str:
        title = self.cleaned_data["title"].strip()
        if len(title) < 3:
            raise forms.ValidationError("Title must be at least 3 characters.")
        return title
