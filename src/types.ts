export interface PluginConfig {
    autoIndent: boolean;
    toggleComment: boolean;
    smartBackspace: boolean;
    autoPair: boolean;
}

export interface AutoClosingPair {
    open: string;
    close: string;
}

export interface LanguageComments {
    line?: string;
    block?: [string, string];
}

export interface LanguageSpec {
    comments?: LanguageComments;
    increaseIndentPattern?: RegExp;
    autoClosingPairs?: AutoClosingPair[];
}

export interface TabUnit {
    /** 插入用的一档缩进，空格串或单个 Tab */
    text: string;
    /** 一档占用的字符数；Tab 为 1 */
    size: number;
    isTab: boolean;
}

export interface TextRange {
    text: string;
    start: number;
    end: number;
}
