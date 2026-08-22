import {specForBlock} from "../lang/resolve";
import {C_LIKE_PAIRS} from "../lang/specs";
import type {TextRange} from "../types";
import {
    getTabUnit,
    getTextRange,
    lineBounds,
    replaceText,
} from "./dom";

/** 光标是否夹在非引号的空括号对中间，例如 `{|}` */
const isBetweenEmptyBrackets = (hljs: HTMLElement, ctx: TextRange): boolean => {
    if (ctx.start !== ctx.end || ctx.start === 0) {
        return false;
    }
    const prev = ctx.text[ctx.start - 1];
    const next = ctx.text[ctx.start];
    if (!prev || !next) {
        return false;
    }
    const pairs = specForBlock(hljs).autoClosingPairs || C_LIKE_PAIRS;
    return pairs.some((item) => item.open !== item.close && item.open === prev && item.close === next);
};

interface EnterIndentPlan {
    insert: string;
    /** 相对插入起点的光标偏移 */
    caret: number;
}

const planEnterIndent = (hljs: HTMLElement): EnterIndentPlan | null => {
    const ctx = getTextRange(hljs);
    if (!ctx) {
        return null;
    }
    const bounds = lineBounds(ctx.text, ctx.start);
    const line = ctx.text.slice(bounds.start, bounds.end);
    const indentMatch = line.match(/^[ \t]*/);
    const base = indentMatch ? indentMatch[0] : "";
    const splitPair = isBetweenEmptyBrackets(hljs, ctx);
    const spec = specForBlock(hljs);
    const shouldIncrease = splitPair ||
        !!(spec.increaseIndentPattern && spec.increaseIndentPattern.test(line));
    const indent = shouldIncrease ? base + getTabUnit(hljs).text : base;
    if (splitPair) {
        return {
            insert: indent + "\n" + base,
            caret: indent.length,
        };
    }
    if (!indent) {
        return null;
    }
    return {insert: indent, caret: indent.length};
};

/** 等思源 Enter 插入换行并完成 highlightRender 后再写入缩进 */
const waitAfterSiYuanEnter = async (): Promise<void> => {
    await Promise.resolve();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
};

export const handleEnterIndent = (hljs: HTMLElement): void => {
    const plan = planEnterIndent(hljs);
    if (!plan) {
        return;
    }
    void waitAfterSiYuanEnter().then(() => {
        const ctx = getTextRange(hljs);
        if (!ctx) {
            return;
        }
        const caret = ctx.start + plan.caret;
        replaceText(hljs, ctx.start, ctx.start, plan.insert, caret, caret);
    });
};
