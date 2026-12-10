from gi.repository import GLib

from zim.gui.notebookview import NotebookViewExtension
from zim.notebook.index.pages import IndexNotFoundError
from zim.plugins import PluginClass, find_extension
from zim.plugins.pageindex import PageIndexNotebookViewExtension
from zim.signals import SIGNAL_AFTER


class PagePositionPlugin(PluginClass):
    plugin_info = {
        "name": "Page Index Context",
        "description": "Keep neighboring rows visible around the active page in the Page Index.",
        "author": "Tevinch",
    }


class PagePositionViewExtension(NotebookViewExtension):
    def __init__(self, plugin, pageview):
        super().__init__(plugin, pageview)
        self.pending = 0
        self.hidden_tree = None
        self.awaiting_save = None
        self.connectto(pageview, "page-changed", self.page_changed, order=SIGNAL_AFTER)
        self.connectto(pageview.notebook, "stored-page", self.page_saved, order=SIGNAL_AFTER)

    def page_changed(self, view, page):
        self.awaiting_save = page.name if not page.exists() else None
        self.schedule(page.name)

    def page_saved(self, notebook, page):
        if page.name == self.awaiting_save:
            self.awaiting_save = None
            self.schedule(page.name)

    def schedule(self, name):
        if self.pending:
            GLib.source_remove(self.pending)
        self.pending = GLib.idle_add(self.place_row, name)

    def stop_waiting_for_index(self):
        if self.hidden_tree:
            tree, handler = self.hidden_tree
            tree.disconnect(handler)
            self.hidden_tree = None

    def index_shown(self, tree):
        self.stop_waiting_for_index()
        if self.pageview.page:
            self.schedule(self.pageview.page.name)

    def place_row(self, name):
        self.pending = 0
        index = find_extension(self.pageview, PageIndexNotebookViewExtension)
        if not index or not index.plugin.preferences["autoexpand"]:
            return False
        tree = index.treeview
        if self.pageview.page.name != name:
            return False
        if not tree.get_mapped():
            self.stop_waiting_for_index()
            self.hidden_tree = tree, tree.connect_after("map", self.index_shown)
            return False
        model = tree.get_model()
        if model is None:
            return False
        # The native index discovers a newly written journal page on its first save.
        try:
            paths = model.find_all(self.pageview.page)
        except IndexNotFoundError:
            return False
        if not paths:
            return False
        path = paths[0]
        row = tree.get_cell_area(path, tree.get_column(0))
        visible = tree.get_visible_rect()
        if row.height <= 0 or visible.height < 4 * row.height:
            return False
        margin = 2 * row.height
        available = visible.height - row.height
        if row.y < margin:
            tree.scroll_to_cell(path, None, True, margin / available, 0)
        elif row.y > available - margin:
            tree.scroll_to_cell(path, None, True, 1 - margin / available, 0)
        return False

    def teardown(self):
        self.stop_waiting_for_index()
        if self.pending:
            GLib.source_remove(self.pending)
        super().teardown()
