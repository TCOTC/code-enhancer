import type {AutoClosingPair, LanguageSpec} from "../types";

/** C 系括号与引号 */
export const C_LIKE_PAIRS: AutoClosingPair[] = [
    {open: "{", close: "}"},
    {open: "[", close: "]"},
    {open: "(", close: ")"},
    {open: "\"", close: "\""},
    {open: "'", close: "'"},
    {open: "`", close: "`"},
];

/** 不含反引号，供 Python / SQL 等使用 */
export const PLAIN_PAIRS: AutoClosingPair[] = [
    {open: "{", close: "}"},
    {open: "[", close: "]"},
    {open: "(", close: ")"},
    {open: "\"", close: "\""},
    {open: "'", close: "'"},
];

/** 花括号、圆括号、方括号未闭合时下一行加缩进 */
export const C_LIKE_INDENT = /^((?!\/\/).)*(\{[^}"'`]*|\([^)"'`]*|\[[^\]"'`]*)$/;

const cLike = (line?: string): LanguageSpec => ({
    comments: line ? {line, block: ["/*", "*/"]} : {block: ["/*", "*/"]},
    increaseIndentPattern: C_LIKE_INDENT,
    autoClosingPairs: C_LIKE_PAIRS,
});

/**
 * 按 highlight.js / 思源语言名索引。别名在 aliases.ts 中映射到这里的键。
 */
export const LANGUAGE_SPECS: Record<string, LanguageSpec> = {
    javascript: cLike("//"),
    typescript: cLike("//"),
    java: cLike("//"),
    c: {
        comments: {line: "//", block: ["/*", "*/"]},
        increaseIndentPattern: C_LIKE_INDENT,
        autoClosingPairs: PLAIN_PAIRS,
    },
    cpp: cLike("//"),
    csharp: cLike("//"),
    go: cLike("//"),
    rust: cLike("//"),
    swift: cLike("//"),
    kotlin: cLike("//"),
    dart: cLike("//"),
    php: {
        comments: {line: "//", block: ["/*", "*/"]},
        increaseIndentPattern: /^((?!\/\/).)*(\{[^}"'`]*|\([^)"'`]*|\[[^\]"'`]*|:\s*)$/,
        autoClosingPairs: C_LIKE_PAIRS,
    },
    scala: cLike("//"),
    groovy: cLike("//"),
    objectivec: cLike("//"),
    python: {
        comments: {line: "#"},
        increaseIndentPattern: /(:\s*|\\\s*)$/,
        autoClosingPairs: PLAIN_PAIRS.concat([{open: "`", close: "`"}]),
    },
    ruby: {
        comments: {line: "#"},
        increaseIndentPattern: /(\b(do|if|unless|while|until|def|class|module|begin|case)\b.*|\{\s*|->\s*)$/i,
        autoClosingPairs: PLAIN_PAIRS,
    },
    perl: {
        comments: {line: "#"},
        increaseIndentPattern: C_LIKE_INDENT,
        autoClosingPairs: PLAIN_PAIRS,
    },
    lua: {
        comments: {line: "--", block: ["--[[", "]]"]},
        increaseIndentPattern: /(\b(then|else|do|function|repeat)\b|\{\s*)\s*$/i,
        autoClosingPairs: PLAIN_PAIRS,
    },
    shell: {
        comments: {line: "#"},
        increaseIndentPattern: /(\b(then|do|else|elif)\b|\{\s*|\(\s*)\s*$/i,
        autoClosingPairs: PLAIN_PAIRS,
    },
    powershell: {
        comments: {line: "#", block: ["<#", "#>"]},
        increaseIndentPattern: /(\{|\(|\[|\b(begin|process|end|if|foreach|for|while|function|switch)\b.*)\s*$/i,
        autoClosingPairs: PLAIN_PAIRS,
    },
    yaml: {
        comments: {line: "#"},
        increaseIndentPattern: /:\s*$/,
        autoClosingPairs: [
            {open: "{", close: "}"},
            {open: "[", close: "]"},
            {open: "\"", close: "\""},
            {open: "'", close: "'"},
        ],
    },
    toml: {
        comments: {line: "#"},
        increaseIndentPattern: /[\[{]\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
    makefile: {
        comments: {line: "#"},
        increaseIndentPattern: /:\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
    dockerfile: {
        comments: {line: "#"},
        autoClosingPairs: PLAIN_PAIRS,
    },
    html: {
        comments: {block: ["<!--", "-->"]},
        increaseIndentPattern: /<(?!\/)[A-Za-z][^>]*[^/]>\s*$/,
        autoClosingPairs: [
            {open: "{", close: "}"},
            {open: "[", close: "]"},
            {open: "(", close: ")"},
            {open: "\"", close: "\""},
            {open: "'", close: "'"},
        ],
    },
    xml: {
        comments: {block: ["<!--", "-->"]},
        increaseIndentPattern: /<(?!\/)[A-Za-z][^>]*[^/]>\s*$/,
        autoClosingPairs: [
            {open: "{", close: "}"},
            {open: "[", close: "]"},
            {open: "\"", close: "\""},
            {open: "'", close: "'"},
        ],
    },
    markdown: {
        comments: {block: ["<!--", "-->"]},
        increaseIndentPattern: /^\s*([*\-+]|\d+\.)\s+\S/,
        autoClosingPairs: [
            {open: "[", close: "]"},
            {open: "(", close: ")"},
            {open: "`", close: "`"},
            {open: "\"", close: "\""},
        ],
    },
    css: {
        comments: {block: ["/*", "*/"]},
        increaseIndentPattern: /\{\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
    scss: cLike("//"),
    less: cLike("//"),
    sql: {
        comments: {line: "--", block: ["/*", "*/"]},
        increaseIndentPattern: /(\b(BEGIN|CASE|THEN|ELSE)\b|\(\s*)$/i,
        autoClosingPairs: PLAIN_PAIRS,
    },
    json: {
        comments: {line: "//", block: ["/*", "*/"]},
        increaseIndentPattern: /[{\[]\s*$/,
        autoClosingPairs: [
            {open: "{", close: "}"},
            {open: "[", close: "]"},
            {open: "\"", close: "\""},
        ],
    },
    graphql: {
        comments: {line: "#"},
        increaseIndentPattern: /[{\[]\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
    r: {
        comments: {line: "#"},
        increaseIndentPattern: /(\{|\()\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
    vim: {
        comments: {line: "\""},
        increaseIndentPattern: /(\b(function|if|for|while)\b.*)\s*$/i,
        autoClosingPairs: PLAIN_PAIRS,
    },
    bat: {
        comments: {line: "REM "},
        increaseIndentPattern: /(\b(if|else|for)\b.*)\s*$/i,
        autoClosingPairs: PLAIN_PAIRS,
    },
    vb: {
        comments: {line: "'"},
        increaseIndentPattern: /(\b(If|For|While|Select|Class|Sub|Function|Do)\b.*)\s*$/i,
        autoClosingPairs: [
            {open: "(", close: ")"},
            {open: "\"", close: "\""},
        ],
    },
    applescript: {
        comments: {line: "--", block: ["(*", "*)"]},
        increaseIndentPattern: /(\b(on|tell|if|repeat|with|using terms from)\b|->\s*)\s*$/i,
        autoClosingPairs: PLAIN_PAIRS,
    },
    haskell: {
        comments: {line: "--", block: ["{-", "-}"]},
        increaseIndentPattern: /(=\s*|where\s*|do\s*|of\s*)\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
    elixir: {
        comments: {line: "#"},
        increaseIndentPattern: /(do\s*|->\s*)\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
    erlang: {
        comments: {line: "%"},
        increaseIndentPattern: /(->\s*|\(\s*)\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
    clojure: {
        comments: {line: ";"},
        increaseIndentPattern: /\(\s*$/,
        autoClosingPairs: [
            {open: "(", close: ")"},
            {open: "[", close: "]"},
            {open: "{", close: "}"},
            {open: "\"", close: "\""},
        ],
    },
    lisp: {
        comments: {line: ";"},
        increaseIndentPattern: /\(\s*$/,
        autoClosingPairs: [
            {open: "(", close: ")"},
            {open: "\"", close: "\""},
        ],
    },
    ini: {
        comments: {line: ";"},
        autoClosingPairs: [
            {open: "\"", close: "\""},
            {open: "'", close: "'"},
        ],
    },
    proto: cLike("//"),
    cmake: {
        comments: {line: "#"},
        increaseIndentPattern: /\(\s*$/,
        autoClosingPairs: PLAIN_PAIRS,
    },
};

export const DEFAULT_SPEC: LanguageSpec = {
    comments: {line: "//", block: ["/*", "*/"]},
    increaseIndentPattern: C_LIKE_INDENT,
    autoClosingPairs: C_LIKE_PAIRS,
};
