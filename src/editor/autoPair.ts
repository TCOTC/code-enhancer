import {specForBlock} from "../lang/resolve";
import {getTextRange, replaceText, setSelection} from "./dom";
import {C_LIKE_PAIRS} from "../lang/specs";
import type {AutoClosingPair} from "../types";

const countUnescaped = (text: string, ch: string): number => {
    let count = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === "\\" && i + 1 < text.length) {
            i++;
            continue;
        }
        if (text[i] === ch) {
            count++;
        }
    }
    return count;
};

const pairsOf = (hljs: HTMLElement): AutoClosingPair[] => {
    return specForBlock(hljs).autoClosingPairs || C_LIKE_PAIRS;
};

/** 光标夹在空配对中间时删掉一对。处理了则返回 true。 */
export const handleEmptyPairBackspace = (hljs: HTMLElement): boolean => {
    const ctx = getTextRange(hljs);
    if (!ctx || ctx.start !== ctx.end || ctx.start === 0) {
        return false;
    }
    const prev = ctx.text[ctx.start - 1];
    const next = ctx.text[ctx.start];
    if (!prev || !next) {
        return false;
    }
    const pair = pairsOf(hljs).find((item) => item.open === prev && item.close === next);
    if (!pair) {
        return false;
    }
    const from = ctx.start - 1;
    replaceText(hljs, from, ctx.start + 1, "", from, from);
    return true;
};

/** 成对插入、包裹选区或跳过已有闭合符。处理了则返回 true。 */
export const handleAutoPair = (hljs: HTMLElement, key: string): boolean => {
    const pairs = pairsOf(hljs);
    const asOpen = pairs.find((item) => item.open === key);
    const asClose = pairs.find((item) => item.close === key);
    if (!asOpen && !asClose) {
        return false;
    }
    const ctx = getTextRange(hljs);
    if (!ctx) {
        return false;
    }
    if (ctx.start !== ctx.end) {
        if (!asOpen) {
            return false;
        }
        const selected = ctx.text.slice(ctx.start, ctx.end);
        const wrapped = asOpen.open + selected + asOpen.close;
        replaceText(
            hljs,
            ctx.start,
            ctx.end,
            wrapped,
            ctx.start + asOpen.open.length,
            ctx.start + asOpen.open.length + selected.length,
        );
        return true;
    }
    const next = ctx.text[ctx.start] ?? "";
    if (asClose && next === key) {
        setSelection(hljs, ctx.start + 1, ctx.start + 1);
        return true;
    }
    if (!asOpen) {
        return false;
    }
    if (asOpen.open === asOpen.close) {
        const lineStart = ctx.start === 0 ? 0 : ctx.text.lastIndexOf("\n", ctx.start - 1) + 1;
        const before = ctx.text.slice(lineStart, ctx.start);
        if (countUnescaped(before, key) % 2 === 1) {
            return false;
        }
    }
    const inserted = asOpen.open + asOpen.close;
    const caret = ctx.start + asOpen.open.length;
    replaceText(hljs, ctx.start, ctx.start, inserted, caret, caret);
    return true;
};
