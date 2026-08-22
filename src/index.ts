import {Plugin, showMessage} from "siyuan";
import type zhCN from "./i18n/zh-CN.json";
import {DEFAULT_CONFIG, STORAGE_NAME, normalizeConfig} from "./config";
import {handleKeydown} from "./editor/keydown";
import {toggleCommentAtCursor} from "./editor/comment";
import {createSetting} from "./settings";
import type {PluginConfig} from "./types";
import "./index.scss";

export default class CodeEnhancerPlugin extends Plugin {
    declare i18n: typeof zhCN;

    private config: PluginConfig = DEFAULT_CONFIG;

    private readonly onKeyDown = (event: KeyboardEvent) => {
        handleKeydown(event, this.config);
    };

    async onload() {
        const raw = await this.loadData(STORAGE_NAME);
        this.config = normalizeConfig(raw);
        this.setting = createSetting(this, () => this.config, (config) => {
            this.config = config;
        });
        this.addCommand({
            langKey: "toggleComment",
            hotkey: "",
            callback: () => {
                if (this.config.toggleComment) {
                    toggleCommentAtCursor();
                }
            },
            editorCallback: () => {
                if (this.config.toggleComment) {
                    toggleCommentAtCursor();
                }
            },
        });
        document.addEventListener("keydown", this.onKeyDown, true);
    }

    onunload() {
        document.removeEventListener("keydown", this.onKeyDown, true);
    }

    uninstall() {
        this.removeData(STORAGE_NAME).catch((e: {msg?: string}) => {
            const errorMessage = `${this.displayName}: failed to uninstall remove data [${STORAGE_NAME}]: ${e.msg}`;
            showMessage(errorMessage);
            console.error(errorMessage);
        });
    }
}
