# Set the width of a MarkdownX editor per form

For a model with `content = MarkdownxField()`, give the model form a MarkdownX widget. A plain `forms.Textarea` gets replaced when Django MarkdownX builds the form field. Its `cols` setting disappears with it.

```python
from django import forms
from markdownx.widgets import MarkdownxWidget
from .models import Article

class ArticleForm(forms.ModelForm):
    class Meta:
        model = Article
        fields = ["content"]
        widgets = {"content": MarkdownxWidget(attrs={"cols": 60})}
```

For just one editor, change the widget on the form instance.

```python
wide = ArticleForm()
wide.fields["content"].widget.attrs["cols"] = 84
regular = ArticleForm()  # still 60
```

Keep `ArticleForm.base_fields` unchanged. Django shares it across instances. If the HTML contains the right `cols` but the width looks unchanged, inspect the CSS width applied to the textarea. A style rule can override the intrinsic size.

## Verify the rendered HTML

In a fresh Python 3.12 environment, run the [standalone example](verify.py).

```sh
python -m pip install django==6.1.4 django-markdownx==4.0.11
python verify.py
```

Three tests compare the plain widget (40 columns) with the configured one (60), render several forms in sequence, and check posted Markdown, validation, preview markup, script references and custom preview settings. The example needs no database and measures HTML attributes only.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
