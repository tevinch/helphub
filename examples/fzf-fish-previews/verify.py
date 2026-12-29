"""Exercise the stock fzf Ctrl-R widget in a disposable fish session."""
import os
from pathlib import Path
import shutil
import tempfile
import time

import pexpect
import pyte


def run(home):
    settings = r"""
        history append 'echo third' 'echo second' 'echo first'
        set -g fish_greeting
        set -g FZF_TMUX_HEIGHT 100%
        set -g FZF_CTRL_R_OPTS --no-mouse
        fzf --fish | source
        source preview.fish
        function fish_prompt
            echo -n 'CHECK> '
        end
        bind ctrl-g 'commandline > "$HOME/result"'
    """
    env = dict(HOME=home, TERM='xterm-256color', PATH=os.environ['PATH'],
               SHELL=shutil.which('fish'), LANG='en_US.UTF-8')
    shell = pexpect.spawn('fish', ['--no-config', '-i', '-C', settings],
                          dimensions=(32, 140), env=env, encoding='utf-8',
                          codec_errors='replace')
    screen = pyte.Screen(140, 32)
    stream = pyte.Stream(screen)

    def wait(check):
        stop = time.monotonic() + 6
        while time.monotonic() < stop:
            try:
                data = shell.read_nonblocking(65536, timeout=0.08)
                if '\x1b[6n' in data:
                    shell.send('\x1b[1;1R' * data.count('\x1b[6n'))
                if '\x1b[c' in data or '\x1b[0c' in data:
                    shell.send('\x1b[?1;2c')
                stream.feed(data)
            except pexpect.TIMEOUT:
                if check():
                    return
        raise AssertionError('\n'.join(screen.display))

    def panes():
        result = {}
        active = None
        for row in screen.display:
            right = row[70:]
            for label in ('Picked', 'Cursor'):
                if label in right:
                    active = label
                    result[label] = []
            if active and 'echo ' in right:
                result[active].append(right.split('echo ', 1)[1].split()[0])
        return result

    def press(key, count, **expected):
        shell.send(key)
        wait(lambda: f'3/3 ({count})' in '\n'.join(screen.display) and panes() == expected)
        print('Selected', count, 'Visible', panes())

    one, two, tab, up, down = '\x1b1', '\x1b2', '\t', '\x1b[A', '\x1b[B'
    try:
        wait(lambda: 'CHECK>' in '\n'.join(screen.display))
        press('\x12', 0)
        press(two, 0, Cursor=['first'])
        press(tab, 1, Picked=['first'], Cursor=['first'])
        press(up, 1, Picked=['first'], Cursor=['second'])
        press(one, 1, Cursor=['second'])
        press(two, 1)
        press(one, 1, Picked=['first'])
        press(two, 1, Picked=['first'], Cursor=['second'])
        press(two, 1, Picked=['first'])
        press(down, 1, Picked=['first'])
        press(tab, 0)
        press(tab, 1, Picked=['first'])
        press(up, 1, Picked=['first'])
        press(tab, 2, Picked=['first', 'second'])
        press(two, 2, Picked=['first', 'second'], Cursor=['first'])
        shell.send('\r')
        wait(lambda: 'CHECK> echo first' in '\n'.join(screen.display))
        shell.send('\x07')
        result = Path(home) / 'result'
        wait(result.exists)
        assert result.read_text().strip() == 'echo first\necho second'
        print('Both selections reached the editable command line.')
    finally:
        shell.close(force=True)


with tempfile.TemporaryDirectory() as directory:
    run(directory)
