import {getTabUnit, getTextRange, lineBounds, replaceText} from "./dom";

/** 仅在本行光标前全是空白时，删到上一档 tab stop。处理了则返回 true。 */
export const handleSmartBackspace = (hljs: HTMLElement): boolean => {
    const ctx = getTextRange(hljs);
    if (!ctx || ctx.start !== ctx.end) {
        return false;
    }
    const {start} = lineBounds(ctx.text, ctx.start);
    const prefix = ctx.text.slice(start, ctx.start);
    if (prefix.length === 0) {
        return false;
    }
    const unit = getTabUnit(hljs);
    if (unit.isTab) {
        if (ctx.text[ctx.start - 1] !== "\t") {
            return false;
        }
        replaceText(hljs, ctx.start - 1, ctx.start, "", ctx.start - 1, ctx.start - 1);
        return true;
    }
    if (!/^ +$/.test(prefix)) {
        return false;
    }
    const column = prefix.length;
    const deleteCount = column % unit.size || unit.size;
    const from = ctx.start - deleteCount;
    replaceText(hljs, from, ctx.start, "", from, from);
    return true;
};
