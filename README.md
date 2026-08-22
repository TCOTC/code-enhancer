# Code Enhancer

Smart indent, comment toggling, paired brackets, and indent-aware Backspace inside SiYuan code blocks.

## Features

* **Enter**: keep the previous line indent, and add one extra level when the line opens a block (language-aware). Pressing Enter between an empty bracket pair such as `{|}` splits it onto two lines with an indented blank line in the middle.
* **Ctrl+/** (Cmd+/ on macOS): toggle comments. The caret stays on the same code after the marker is added or removed. The shortcut is intercepted only inside a code block; elsewhere SiYuan still opens the block menu.
* **Backspace** in leading whitespace: delete back to the previous tab stop (for example 7 spaces with a 4-space tab deletes 3).
* **Brackets and quotes**: insert a matching pair, wrap the selection, skip an existing closer, and delete an empty pair with Backspace.

Indent width follows the code block `custom-sy-code-tab-spaces` attribute, or **Settings - Editor - Code block tab spaces** when the block uses the default.

## Settings

Open **Plugins - Code Enhancer - Settings** (from the plugin menu) to toggle each feature.

Use the command palette command **Toggle comment** if you want to comment without the Ctrl+/ shortcut.

## Build

```bash
pnpm install
pnpm run build
```

Development watch:

```bash
pnpm run dev
```

Requires Node.js 24+ and pnpm 11. Copy or symlink the plugin into SiYuan `data/plugins/code-enhancer` after a production build (`dist/` contents), or use `pnpm run dev` and point SiYuan at this folder.

See `AGENTS.md` if you are changing the source.
