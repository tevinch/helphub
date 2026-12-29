"""Standalone ModelForm example. Run in a fresh process, outside manage.py."""
from html.parser import HTMLParser
import unittest

import django
from django.conf import settings

settings.configure(
    INSTALLED_APPS=["markdownx"],
    MARKDOWNX_URLS_PATH="/editor/preview/",
    MARKDOWNX_SERVER_CALL_LATENCY=725,
    STATIC_URL="/static/",
    USE_I18N=False,
)
django.setup()

from django import forms
from django.db import models
from markdownx.models import MarkdownxField
from markdownx.widgets import MarkdownxWidget


class Article(models.Model):
    content = MarkdownxField()

    class Meta:
        app_label = "example"


class ArticleForm(forms.ModelForm):
    class Meta:
        model = Article
        fields = ["content"]
        widgets = {"content": MarkdownxWidget(attrs={"cols": 60})}

    # Optional, for a different width on just one form.
    def __init__(self, *args, cols=None, **kwargs):
        super().__init__(*args, **kwargs)
        if cols is not None:
            self.fields["content"].widget.attrs["cols"] = cols


class PlainWidgetForm(forms.ModelForm):
    class Meta:
        model = Article
        fields = ["content"]
        widgets = {"content": forms.Textarea(attrs={"cols": 60})}


class EditorHTML(HTMLParser):
    def __init__(self, form):
        super().__init__()
        self.areas = []
        self.preview = False
        self.feed(str(form["content"]))
        self.close()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "textarea":
            self.areas.append(values)
        if "markdownx-preview" in values.get("class", "").split():
            self.preview = True


class TestEditor(unittest.TestCase):
    def check_editor(self, form, cols):
        parsed = EditorHTML(form)
        self.assertEqual(len(parsed.areas), 1)
        attrs = parsed.areas[0]
        self.assertEqual(attrs["cols"], str(cols))
        self.assertIn("markdownx-editor", attrs["class"].split())
        self.assertEqual(attrs["data-markdownx-urls-path"], "/editor/preview/")
        self.assertEqual(attrs["data-markdownx-latency"], "725")
        self.assertTrue(parsed.preview)
        self.assertIn("markdownx/js/markdownx", str(form.media))

    def test_plain_textarea_is_replaced(self):
        form = PlainWidgetForm()
        self.assertIsInstance(form.fields["content"].widget, MarkdownxWidget)
        self.check_editor(form, 40)

    def test_independent_forms(self):
        first = ArticleForm(initial={"content": "# Draft"})
        second = ArticleForm(cols=84)
        self.check_editor(first, 60)
        self.check_editor(second, 84)
        first.fields["content"].widget.attrs["cols"] = 70
        self.check_editor(second, 84)
        self.check_editor(first, 70)
        self.assertIn("# Draft", str(first["content"]))
        fresh = ArticleForm()
        self.check_editor(fresh, 60)
        self.assertNotIn("# Draft", str(fresh["content"]))

    def test_bound_content_and_validation(self):
        text = "**Notes** <tag> & more"
        form = ArticleForm({"content": text}, cols=90)
        self.assertTrue(form.is_valid(), form.errors)
        self.assertEqual(form.save(commit=False).content, text)
        self.check_editor(form, 90)
        self.assertIn("**Notes** &lt;tag&gt; &amp; more", str(form["content"]))
        empty = ArticleForm({"content": ""})
        self.assertFalse(empty.is_valid())
        self.assertTrue(empty.has_error("content", "required"))
        self.check_editor(empty, 60)
        self.assertNotIn("Notes", str(empty["content"]))


if __name__ == "__main__":
    unittest.main(verbosity=2)
