import {getAllEditor} from "siyuan";
import type {
    TabUnit,
    TextRange,
} from "../types";

const CODE_TAB_SPACE_VALUES = [0, 2, 4, 6, 8];
const CODE_TAB_SPACES_ATTR = "custom-sy-code-tab-spaces";

export const isMac = (): boolean => {
    return navigator.platform.toUpperCase().indexOf("MAC") > -1;
};

export const getActiveHljs = (): HTMLElement | null => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
        return null;
    }
    const node = selection.getRangeAt(0).startContainer;
    const element = node.nodeType === Node.TEXT_NODE ?
        node.parentElement :
        node as HTMLElement;
    const hljs = element?.closest(".hljs") ?? null;
    if (!hljs || !hljs.closest('[data-type="NodeCodeBlock"]')) {
        return null;
    }
    if (hljs.querySelector(".protyle-linenumber__rows")?.contains(element)) {
        return null;
    }
    return hljs;
};

export const getCodeBlockElement = (hljs: HTMLElement): HTMLElement | null => {
    return hljs.closest('[data-type="NodeCodeBlock"]') as HTMLElement | null;
};

const isLineNumberText = (node: Node, hljs: HTMLElement): boolean => {
    const element = node.nodeType === Node.ELEMENT_NODE ?
        node as Element :
        node.parentElement;
    const rows = element?.closest(".protyle-linenumber__rows");
    return !!(rows && hljs.contains(rows));
};

const codeTextFilter = (hljs: HTMLElement): NodeFilter => {
    return {
        acceptNode: (node: Node) => {
            return isLineNumberText(node, hljs) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        },
    } as NodeFilter;
};

const walkCodeText = (hljs: HTMLElement): TreeWalker => {
    return document.createTreeWalker(hljs, NodeFilter.SHOW_TEXT, codeTextFilter(hljs));
};

export const getTabUnit = (hljs: HTMLElement): TabUnit => {
    const block = getCodeBlockElement(hljs);
    const attr = block?.getAttribute(CODE_TAB_SPACES_ATTR);
    let spaces = window.siyuan?.config?.editor?.codeTabSpaces ?? 4;
    if (attr !== null && attr !== undefined) {
        const parsed = parseInt(attr, 10);
        if (CODE_TAB_SPACE_VALUES.indexOf(parsed) > -1) {
            spaces = parsed;
        }
    }
    if (spaces === 0) {
        return {text: "\t", size: 1, isTab: true};
    }
    return {text: " ".repeat(spaces), size: spaces, isTab: false};
};

const collectCodeText = (hljs: HTMLElement): string => {
    const walker = walkCodeText(hljs);
    let text = "";
    let node = walker.nextNode();
    while (node) {
        text += (node as Text).data;
        node = walker.nextNode();
    }
    return text;
};

const offsetFromPoint = (hljs: HTMLElement, container: Node, nodeOffset: number): number => {
    const walker = walkCodeText(hljs);
    let pos = 0;
    let node = walker.nextNode();
    while (node) {
        const text = node as Text;
        if (text === container) {
            return pos + nodeOffset;
        }
        if (container.nodeType === Node.ELEMENT_NODE) {
            const before = container.childNodes[nodeOffset];
            if (
                before &&
                (text === before || (before.nodeType === Node.ELEMENT_NODE && (before as Element).contains(text)))
            ) {
                return pos;
            }
        }
        pos += text.data.length;
        node = walker.nextNode();
    }
    return pos;
};

export const getTextRange = (hljs: HTMLElement): TextRange | null => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
        return null;
    }
    const range = selection.getRangeAt(0);
    if (!hljs.contains(range.startContainer) && range.startContainer !== hljs) {
        return null;
    }
    if (isLineNumberText(range.startContainer, hljs)) {
        return null;
    }
    const start = offsetFromPoint(hljs, range.startContainer, range.startOffset);
    return {
        text: collectCodeText(hljs),
        start,
        end: start + range.toString().length,
    };
};

const locateOffset = (hljs: HTMLElement, offset: number): {node: Node; offset: number;} | null => {
    const walker = walkCodeText(hljs);
    let pos = 0;
    let node = walker.nextNode();
    while (node) {
        const text = node as Text;
        const len = text.data.length;
        if (pos + len >= offset) {
            return {node: text, offset: offset - pos};
        }
        pos += len;
        node = walker.nextNode();
    }
    if (offset <= 0) {
        return {node: hljs, offset: 0};
    }
    return {node: hljs, offset: hljs.childNodes.length};
};

export const setSelection = (hljs: HTMLElement, start: number, end: number): void => {
    const startPos = locateOffset(hljs, start);
    const endPos = locateOffset(hljs, end);
    if (!startPos || !endPos) {
        return;
    }
    const range = document.createRange();
    range.setStart(startPos.node, startPos.offset);
    range.setEnd(endPos.node, endPos.offset);
    const selection = window.getSelection();
    if (!selection) {
        return;
    }
    selection.removeAllRanges();
    selection.addRange(range);
};

/**
 * 捕获阶段拦截按键时思源来不及 setInsertWbrHTML。
 * 若不先写入 lastHTMLs，撤回事务的 data 为空，内核报 `update data is invalid`。
 */
const snapshotUndoHtml = (hljs: HTMLElement): void => {
    const block = getCodeBlockElement(hljs);
    const id = block?.getAttribute("data-node-id");
    if (!block || !id) {
        return;
    }
    const wysiwyg = hljs.closest(".protyle-wysiwyg");
    if (!wysiwyg) {
        return;
    }
    const editor = getAllEditor().find((item) => item.protyle.wysiwyg?.element === wysiwyg);
    const lastHTMLs = editor?.protyle.wysiwyg?.lastHTMLs;
    if (!lastHTMLs) {
        return;
    }
    lastHTMLs[id] = block.outerHTML;
};

/** 把代码写回可编辑子节点，避免跨高亮 span 做 deleteContents 撕坏 DOM */
const writeCodeText = (hljs: HTMLElement, text: string): void => {
    const last = hljs.lastElementChild as HTMLElement | null;
    if (last && last.tagName === "DIV" && !last.classList.contains("protyle-linenumber__rows")) {
        last.textContent = text;
        return;
    }
    const rows = hljs.querySelector(":scope > .protyle-linenumber__rows");
    Array.from(hljs.childNodes).forEach((node) => {
        if (node !== rows) {
            node.remove();
        }
    });
    hljs.appendChild(document.createTextNode(text));
};

export const replaceText = (
    hljs: HTMLElement,
    start: number,
    end: number,
    text: string,
    selectStart: number,
    selectEnd: number,
): void => {
    snapshotUndoHtml(hljs);
    const current = collectCodeText(hljs);
    writeCodeText(hljs, current.slice(0, start) + text + current.slice(end));
    setSelection(hljs, selectStart, selectEnd);
    dispatchInput(hljs);
};

export const insertAtCursor = (hljs: HTMLElement, text: string): void => {
    if (!text) {
        return;
    }
    const ctx = getTextRange(hljs);
    if (!ctx) {
        return;
    }
    replaceText(hljs, ctx.start, ctx.start, text, ctx.start + text.length, ctx.start + text.length);
};

export const dispatchInput = (hljs: HTMLElement): void => {
    const editable = hljs.closest("[contenteditable]") as HTMLElement | null ?? hljs;
    editable.dispatchEvent(new Event("input", {bubbles: true}));
};

export const lineBounds = (text: string, offset: number): {start: number; end: number;} => {
    const start = offset === 0 ? 0 : text.lastIndexOf("\n", offset - 1) + 1;
    const nl = text.indexOf("\n", offset);
    return {start, end: nl === -1 ? text.length : nl};
};

/** 将选区扩展到整行；若终点落在行首（刚好比上一个换行靠后），则不包含该空行 */
export const expandToLineRange = (text: string, start: number, end: number): {start: number; end: number;} => {
    const lineStart = start === 0 ? 0 : text.lastIndexOf("\n", start - 1) + 1;
    if (end > start && text[end - 1] === "\n") {
        return {start: lineStart, end: end - 1};
    }
    const nl = text.indexOf("\n", end);
    return {start: lineStart, end: nl === -1 ? text.length : nl};
};
