import {specForBlock} from "../lang/resolve";
import type {LanguageComments} from "../types";
import {
    expandToLineRange,
    getActiveHljs,
    getTextRange,
    replaceText,
} from "./dom";

const escapeRegExp = (value: string): string => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const withSpace = (token: string): string => {
    return token.endsWith(" ") ? token : token + " ";
};

const leadingWs = (line: string): string => {
    const match = line.match(/^[ \t]*/);
    return match ? match[0] : "";
};

const isLineCommented = (line: string, token: string): boolean => {
    const trimmed = line.trim();
    if (trimmed === "") {
        return false;
    }
    return trimmed.startsWith(token);
};

interface CommentResult {
    text: string;
    mapOffset: (rel: number) => number;
}

interface LineEdit {
    next: string;
    mapCol: (col: number) => number;
}

const identityResult = (text: string): CommentResult => ({
    text,
    mapOffset: (rel) => rel,
});

const mapThroughLines = (lines: string[], edits: LineEdit[]): CommentResult => {
    const text = edits.map((edit) => edit.next).join("\n");
    const mapOffset = (rel: number): number => {
        let oldPos = 0;
        let newPos = 0;
        for (let i = 0; i < lines.length; i++) {
            const lineLen = lines[i].length;
            if (rel <= oldPos + lineLen) {
                return newPos + edits[i].mapCol(rel - oldPos);
            }
            oldPos += lineLen;
            newPos += edits[i].next.length;
            if (i < lines.length - 1) {
                oldPos += 1;
                newPos += 1;
            }
        }
        return newPos;
    };
    return {text, mapOffset};
};

const toggleLineComments = (text: string, lineToken: string): CommentResult => {
    const token = lineToken.trimEnd();
    const prefix = withSpace(token);
    const lines = text.split("\n");
    const nonEmpty = lines.filter((line) => line.trim() !== "");
    if (nonEmpty.length === 0) {
        return identityResult(text);
    }
    const allCommented = nonEmpty.every((line) => isLineCommented(line, token));
    const edits: LineEdit[] = allCommented ?
        uncommentLines(lines, token) :
        commentLines(lines, prefix, nonEmpty);
    return mapThroughLines(lines, edits);
};

const uncommentLines = (lines: string[], token: string): LineEdit[] => {
    const pattern = new RegExp(`^([ \\t]*)${escapeRegExp(token)} ?`);
    return lines.map((line) => {
        if (line.trim() === "") {
            return {next: line, mapCol: (col) => col};
        }
        const match = line.match(pattern);
        if (!match) {
            return {next: line, mapCol: (col) => col};
        }
        const removedStart = match[1].length;
        const removedEnd = match[0].length;
        const removedLen = removedEnd - removedStart;
        return {
            next: line.replace(pattern, "$1"),
            mapCol: (col) => {
                if (col <= removedStart) {
                    return col;
                }
                if (col < removedEnd) {
                    return removedStart;
                }
                return col - removedLen;
            },
        };
    });
};

const commentLines = (lines: string[], prefix: string, nonEmpty: string[]): LineEdit[] => {
    const minIndent = nonEmpty
        .map(leadingWs)
        .reduce((shortest, current) => current.length < shortest.length ? current : shortest);
    const minLen = minIndent.length;
    return lines.map((line) => {
        if (line.trim() === "") {
            return {next: line, mapCol: (col) => col};
        }
        const insertAt = Math.min(minLen, line.length);
        return {
            next: line.slice(0, insertAt) + prefix + line.slice(insertAt),
            mapCol: (col) => col < insertAt ? col : col + prefix.length,
        };
    });
};

const unwrapBlock = (text: string, open: string, close: string): CommentResult | null => {
    const openToken = open.trim();
    const closeToken = close.trim();
    const start = text.indexOf(openToken);
    const end = text.lastIndexOf(closeToken);
    if (start === -1 || end === -1 || end < start + openToken.length) {
        return null;
    }
    if (text.slice(0, start).trim() !== "") {
        return null;
    }
    if (text.slice(end + closeToken.length).trim() !== "") {
        return null;
    }
    let inner = text.slice(start + openToken.length, end);
    let prefixExtra = 0;
    if (inner.startsWith(" ")) {
        inner = inner.slice(1);
        prefixExtra = 1;
    }
    if (inner.endsWith(" ")) {
        inner = inner.slice(0, -1);
    }
    const contentStart = start + openToken.length + prefixExtra;
    return {
        text: inner,
        mapOffset: (rel) => {
            if (rel <= contentStart) {
                return 0;
            }
            if (rel >= contentStart + inner.length) {
                return inner.length;
            }
            return rel - contentStart;
        },
    };
};

const wrapBlock = (text: string, open: string, close: string): CommentResult => {
    const openToken = withSpace(open.trimEnd());
    const closeToken = close.trimStart().startsWith(" ") ? close.trimStart() : " " + close.trim();
    return {
        text: openToken + text + closeToken,
        mapOffset: (rel) => rel + openToken.length,
    };
};

const applyComments = (selected: string, comments: LanguageComments | undefined): CommentResult => {
    if (comments?.line) {
        return toggleLineComments(selected, comments.line);
    }
    if (comments?.block) {
        const unwrapped = unwrapBlock(selected, comments.block[0], comments.block[1]);
        if (unwrapped !== null) {
            return unwrapped;
        }
        return wrapBlock(selected, comments.block[0], comments.block[1]);
    }
    return identityResult(selected);
};

export const toggleCommentInBlock = (hljs: HTMLElement): void => {
    const ctx = getTextRange(hljs);
    if (!ctx) {
        return;
    }
    const spec = specForBlock(hljs);
    if (!spec.comments?.line && !spec.comments?.block) {
        return;
    }
    const span = expandToLineRange(ctx.text, ctx.start, ctx.end);
    const selected = ctx.text.slice(span.start, span.end);
    const result = applyComments(selected, spec.comments);
    if (result.text === selected) {
        return;
    }
    const clamp = (rel: number): number => Math.max(0, Math.min(result.text.length, result.mapOffset(rel)));
    const selectStart = span.start + clamp(ctx.start - span.start);
    const selectEnd = span.start + clamp(ctx.end - span.start);
    replaceText(hljs, span.start, span.end, result.text, selectStart, selectEnd);
};

export const toggleCommentAtCursor = (): void => {
    const hljs = getActiveHljs();
    if (!hljs) {
        return;
    }
    toggleCommentInBlock(hljs);
};
