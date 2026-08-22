declare module "*.scss" {
    const content: Record<string, string>;
    export default content;
}

interface SiYuanEditorConfig {
    codeTabSpaces?: number;
}

interface SiYuanConfig {
    editor?: SiYuanEditorConfig;
}

interface Window {
    siyuan?: {
        config?: SiYuanConfig;
    };
}
