import type {PluginConfig} from "./types";

export const STORAGE_NAME = "config.json";

export const DEFAULT_CONFIG: PluginConfig = {
    autoIndent: true,
    toggleComment: true,
    smartBackspace: true,
    autoPair: true,
};

export const normalizeConfig = (raw: unknown): PluginConfig => {
    const source = raw && typeof raw === "object" && !Array.isArray(raw)
        ? raw as Partial<PluginConfig>
        : {};
    return {
        autoIndent: source.autoIndent !== false,
        toggleComment: source.toggleComment !== false,
        smartBackspace: source.smartBackspace !== false,
        autoPair: source.autoPair !== false,
    };
};
