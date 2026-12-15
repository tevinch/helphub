# Read Zig diagnostics in compile-mode with colors and no progress redraws

Let compile-mode read from a pipe. Ask Zig to emit colors explicitly and let Baleia render them in the compilation buffer. That separates diagnostic color from the terminal updates that draw the moving progress tree.

## Set up Neovim

Add [baleia.nvim](https://github.com/m00qek/baleia.nvim) version 1.3.0 to the dependencies of [compile-mode.nvim](https://github.com/ej-shafran/compile-mode.nvim/blob/v5.16.0/doc/compile-mode.txt) alongside plenary.nvim. Set these fields in your existing `vim.g.compile_mode` table before the first compilation.

```lua
vim.g.compile_mode = {
  use_pseudo_terminal = false,
  ansi_color = { kind = "render", baleia_options = {} },
}
```

Keep any other settings you already use. If you had the deprecated top-level `baleia_setup`, move its options into `baleia_options` and remove the old key. Restart Neovim after changing startup settings. Check `:checkhealth compile-mode` if color is still missing.

## Build, run and repeat

In a Zig project with a `run` step, try

```vim
:Compile zig build run --color on --error-style minimal --summary line -- "two words" --mode
```

Keep all three flags before `--` so [Zig’s build system](https://ziglang.org/learn/build-system/) receives them.

- `--color on` retains ANSI diagnostic colors through a pipe.
- `--error-style minimal` omits the verbose build-step tree and full compiler command.
- `--summary line` keeps the totals without drawing a second tree. Use `--summary none` to omit the totals.

Without the last two flags, the live progress went away but a failed build still left raw box-drawing escapes in the buffer.

Replace everything after the separator with your program’s arguments. Use `:FirstError` to visit a diagnostic and `:Recompile` after saving the change. For just a build, use `:Compile zig build --color on --error-style minimal --summary line`.

The switch controls Zig diagnostics. If your own program only emits color on a TTY, use its color option after the separator. A program that needs interactive input or terminal cursor movement still needs a terminal. The PTY setting affects other compile-mode commands too.

## Try it in a scratch project

Run `zig init` in a new empty directory. In that disposable project only, put this in `src/main.zig`.

```zig
pub fn main() void {
    @compileError("red marker");
}
```

Run the command above. Look for a colored error on line 2 and a nonzero exit code. Replace the scratch file with the following program, save, then run `:Recompile` twice.

```zig
const std = @import("std");

pub fn main(init: std.process.Init) !void {
    const args = try init.minimal.args.toSlice(init.arena.allocator());
    for (args[1..]) |value| {
        std.debug.print("\x1b[32mreceived <{s}>\x1b[0m\n", .{value});
    }
}
```

Both runs should print two green lines in the compilation buffer, followed by a successful exit.

```text
received <two words>
received <--mode>
```

I checked this in headless Neovim 0.13.0 on macOS with compile-mode.nvim 5.16.0, Baleia 1.3.0 and Zig 0.17.1. The PTY run left repeated progress lines and escape bytes. In the pipe run I checked the actual highlight groups on the error and both program output lines. `:FirstError` reached line 2, column 5. Both successful reruns had a one-line summary and no raw escapes. The failure status was 2 with minimal errors and 1 with verbose errors in this test. Check for a nonzero status if that distinction matters.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
