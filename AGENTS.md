# AGENTS.md

面向后续在本仓库开发的人与 AI。本目录是独立的思源插件，不依赖思源主仓库里的约定文件。用户向文档见 `README.md` / `README.zh-CN.md`。

## 插件做什么

在思源代码块内增强编辑：

1. 无修饰键的 Enter：不拦截默认换行（思源自己会插入 `\n` 并重绘高亮）。先记下上一行缩进，等 highlightRender 后再写入。保底对齐上一行；上一行匹配当前语言的 `increaseIndentPattern` 时再加一档。若光标夹在空括号对中间（如 `{|}`，不含成对引号），再插入一档缩进、换行和原行缩进，光标停在中间那行缩进之后，使闭合符单独成行。输入 `}` 时不要自动减缩进。
2. Ctrl+/（macOS 为 Cmd+/）：仅在代码块内拦截并切换注释。块外必须放行，以便思源打开块菜单。行注释按所选行的最小缩进列对齐插入；无行注释时用块注释包裹整段。切换后光标（或选区端点）按注释标记的增减平移，不要整段选中导致跳到行首。
3. 无修饰键的 Backspace：若光标夹在空配对（如 `{|}`）中间，删掉一对；否则若本行光标前全是空格，删到上一档 tab stop（`deleteCount = column % unit || unit`）。单位为 Tab 时只删 1 个 Tab。行内已有非空白内容时不要拦截。
4. 括号与引号：开符号在空选区插入配对并把光标放中间；有选区则包裹；若下一字符已是对应闭合符则跳过（不重复插入）；成对引号在本行光标前未转义引号为奇数时视为已在字符串内，不自动配对。

缩进单位读取代码块节点 `[data-type="NodeCodeBlock"]` 的 `custom-sy-code-tab-spaces`（合法值 0/2/4/6/8，`0` 表示 Tab）。未设置时用 `window.siyuan.config.editor.codeTabSpaces`。

设置项存在 `/data/storage/petal/code-enhancer/config.json`，四个布尔值默认均为 `true`：`autoIndent`、`toggleComment`、`smartBackspace`、`autoPair`。

## 不要做的事

- 不要新增 npm 依赖，不要把 Monaco / CodeMirror / Prettier 打进插件。
- 不要用 `plugin.addCommand({ hotkey: "⌘/" })` 作为 Ctrl+/ 的实现：思源把 `⌘/` 标为保留键，且编辑器里块菜单处理早于插件 `editorCallback`。必须用 `document.addEventListener("keydown", handler, true)`，在代码块内 `preventDefault` + `stopPropagation`。
- 不要调用思源内部的 `updateTransaction`。改 DOM 后对 `[contenteditable]` 派发冒泡 `input` 事件，让 Protyle 自己落盘。
- 不要跨高亮 span 做 `range.deleteContents()`。改代码走 `src/editor/dom.ts` 的 `replaceText`（写回 `.hljs.lastElementChild`）。
- 不要实现整块格式化、JSDoc `onEnterRules`、输入 `}` 时自动减缩进。空括号对中间回车拆成「缩进空行 + 闭合符行」是允许的。
- Enter 分支不要 `preventDefault`；忽略 Ctrl/Meta/Shift/Alt+Enter。
- `onunload` 必须移除捕获监听，禁用插件后不得继续抢按键。
- IME 输入（`event.isComposing` 或 `key === "Process"`）不要处理自动配对。

## 思源约束（搬走后仍适用）

- 代码块 DOM：`div[data-type="NodeCodeBlock"].code-block` → 工具条里 `.protyle-action__language`（语言名，与 highlight.js 一致）+ `.hljs`。真正承载代码的是 `.hljs.lastElementChild`（`flex: 1` 的容器；`.hljs` 里还有 `.protyle-linenumber__rows`）。思源 `getContenteditableElement` 对代码块返回的也是这个 last child。高亮会把一行拆成多个文本节点，读写文本请用 `src/editor/dom.ts` 的偏移量 API，不要假设光标始终在同一个 `Text` 里。统计文本时必须跳过 `.protyle-linenumber__rows`，否则行号数字会污染偏移量。
- 思源会拦截代码块中的 Enter（`preventDefault` 后自行插入 `\n` 并 `highlightRender`）。因此回车缩进必须先记下上一行缩进，再等至少两帧 `requestAnimationFrame`，在高亮重写 innerHTML 之后插入空白，否则会被冲掉。
- 撤回：Protyle 用 `wysiwyg.lastHTMLs[id]` 作为 update 事务的 undo data。普通按键在 keydown 里 `setInsertWbrHTML` 写入它。本插件在捕获阶段 `stopPropagation`，这条路径不会走。改 DOM 前必须用 `getAllEditor()` 找到对应 Protyle，把当前块 `outerHTML` 写入 `lastHTMLs[id]`。漏写时，点进代码块不打字就 Ctrl+/ 再 Ctrl+Z，内核报 `update data is invalid`（`operation.Data` 为空）。含 `<` 或模板字符串反引号的代码若再用 `deleteContents` 撕高亮 span，块 HTML 还会解析失败。
- 语言名从 `.protyle-action__language` 读取，经 `src/lang/aliases.ts` 归一到 `src/lang/specs.ts` 的键。未知语言用 `DEFAULT_SPEC`（`//` 注释、C 系括号、通用加缩进正则）。
- 命令面板可以注册无快捷键的 `toggleComment`（`langKey` 对应 i18n）。真正的 Ctrl+/ 只走捕获监听。
- 设置面板用 `siyuan` 包导出的 `Setting`，开关用 `input.b3-switch`。

## 目录

```
src/index.ts                 插件生命周期：读配置、设置、命令、绑定/解绑 keydown
src/config.ts                默认配置与 normalizeConfig
src/types.ts                 PluginConfig / LanguageSpec / TabUnit
src/settings.ts              Setting 面板
src/editor/keydown.ts        捕获阶段分发
src/editor/dom.ts            光标、偏移量、lastHTMLs 快照、写回代码、input、tab 空格
src/editor/indent.ts         回车智能缩进；空括号对中间拆成缩进空行 + 闭合符行
src/editor/comment.ts        行注释按最小缩进列对齐；无行注释时用块注释包裹整段；切换后平移光标
src/editor/smartBackspace.ts 行首 tab stop 删除
src/editor/autoPair.ts       配对、包裹、跳过、空配对删除
src/lang/specs.ts            语言规则（comments / increaseIndentPattern / autoClosingPairs）
src/lang/aliases.ts          hljs 别名
src/lang/resolve.ts          语言检测与 spec 解析
src/i18n/zh-CN.json          与 en.json 键必须齐全
plugin.json                  集市元数据
```

语言规则语义对齐 VS Code `language-configuration.json`，但只手写常用语言，不要 vendor 整份 Monaco。

## 编码约定

- TypeScript：分号、双引号、空格缩进（dprint：`indentWidth` 4）。
- 注释用中文；中文与英文、数字之间加空格；中文标点保持全角。
- 不要用注释描述「相对旧实现改了什么」。
- JSON（含 i18n）：2 空格缩进。不要套用思源主仓库 `langs/*.json` 的 tab 缩进规则。
- UI 文案里的导航用「 - 」分隔（例如 `设置 - 编辑器`），不要用箭头。
- 省略号用三个 ASCII 句点 `...`。
- 改完后在本目录执行 `pnpm run lint` 与 `pnpm run format:check`（不要用 `pnpm run build` 去「验证能否跑」，除非用户要打包）。开发时由用户自行 `pnpm run dev`。

## 构建

本仓库使用 pnpm（见 `package.json` 的 `packageManager`）。在**本插件目录**安装依赖，不要把依赖装进思源主仓库。

- `pnpm run dev`：watch，产物在插件根目录 `index.js` / `index.css` / `i18n/`
- `pnpm run build`：生产包 `dist/` 与 `package.zip`
- webpack 把 `siyuan` 标为 external，运行时由思源注入

## 建议的手动验证

1. JavaScript 代码块：`if (true) {` 后回车，下一行应多一档缩进；普通语句回车应与上一行对齐。`const c = ()=>{|}` 回车应变为中间一行带缩进、光标在缩进后、`}` 单独成行且与 `const` 对齐。
2. 将代码块 Tab 空格改为 2 或 0（块菜单），确认缩进单位跟着变。
3. 选中若干行 Ctrl+/ 两次，注释应对齐到最小缩进列，再取消。光标在行中时 Ctrl+/ 应留在对应代码处，不要跳到行首。CSS 无行注释，应使用 `/* */` 包裹。
4. 点进代码块后不打字，对一行 Ctrl+/ 再 Ctrl+Z，应能撤回且不报 `update data is invalid`。模板字符串里的 CSS 行、以及含 `<` 的已注释行，取消注释再撤回同样不得报错。
5. 光标不在代码块时 Ctrl+/ 仍应打开块菜单。
6. 行首 7 个空格、单位 4，Backspace 后剩 4 个；再按一次剩 0 个。行内 `foo  |bar` 的 Backspace 只删 1 个空格。
7. 输入 `{` 得到 `{|}`；再输入 `}` 应跳过；在 `{|}` 按 Backspace 应变空。选中 `foo` 再按 `"` 得到 `"foo"`。
8. 禁用插件后，以上拦截应全部消失。
