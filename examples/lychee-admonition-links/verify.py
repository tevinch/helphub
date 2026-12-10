"""Exercise the released lychee CLI on nested notes, tabs, links and code."""
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory


fixture = '''# Operations

!!! note

    [Open the guide](guide.html)

    === "First tab"

        [Read the checklist](../shared/checklist.html)

    === "Second tab"

        [See the reference][reference]

        ```sh
        curl https://fenced.invalid/inside-tab
        ```

[reference]: reference.html

Read `https://inline.invalid/` and this command as examples.

```sh
curl https://fenced.invalid/outside
```
'''

with TemporaryDirectory() as temp:
    root = Path(temp)
    docs = root / 'manual pages'
    docs.mkdir()
    shared = root / 'shared'
    shared.mkdir()
    page = docs / 'ops.md'
    page.write_text(fixture, encoding='utf-8')
    targets = [docs / 'guide.html', shared / 'checklist.html', docs / 'reference.html']
    for target in targets[:2]:
        target.write_text('<p>Available</p>', encoding='utf-8')
    executable = shutil.which('lychee')
    if not executable:
        raise SystemExit('Install lychee and put it on PATH.')
    preprocessor = Path(__file__).with_name('render_fragment.py').resolve()

    def run(*options):
        return subprocess.run(
            [executable, '--no-progress', *options, str(page)],
            cwd=root, capture_output=True, text=True,
        )

    baseline = run('--dump')
    assert baseline.returncode == 0 and 'guide.html' not in baseline.stdout, baseline
    (root / 'lychee.toml').write_text('include_verbatim = true\n', encoding='utf-8')
    settings = ['--config', str(root / 'lychee.toml'), '--include-verbatim=false', '--preprocess', str(preprocessor)]
    links = run('--dump', *settings)
    assert links.returncode == 0, links.stderr
    assert set(links.stdout.splitlines()) == {p.absolute().as_uri() for p in targets}, links.stdout
    missing = run('--offline', *settings)
    assert missing.returncode == 2 and 'reference.html' in missing.stdout + missing.stderr, missing
    targets[2].write_text('<p>Restored</p>', encoding='utf-8')
    restored = run('--offline', *settings)
    assert restored.returncode == 0, restored.stdout + restored.stderr
    assert page.read_text(encoding='utf-8') == fixture
    print('Three content links. Missing relative target fails. Restoring it passes. Source preserved.')
