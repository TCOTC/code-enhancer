import {Setting} from "siyuan";
import type {Plugin} from "siyuan";
import type {PluginConfig} from "./types";
import {STORAGE_NAME, normalizeConfig} from "./config";

const createSwitch = (checked: boolean): HTMLInputElement => {
    const input = document.createElement("input");
    input.className = "b3-switch fn__flex-center";
    input.type = "checkbox";
    input.checked = checked;
    return input;
};

export const createSetting = (
    plugin: Plugin,
    getConfig: () => PluginConfig,
    setConfig: (config: PluginConfig) => void,
): Setting => {
    const autoIndent = createSwitch(getConfig().autoIndent);
    const toggleComment = createSwitch(getConfig().toggleComment);
    const smartBackspace = createSwitch(getConfig().smartBackspace);
    const autoPair = createSwitch(getConfig().autoPair);

    const setting = new Setting({
        confirmCallback: () => {
            const next = normalizeConfig({
                autoIndent: autoIndent.checked,
                toggleComment: toggleComment.checked,
                smartBackspace: smartBackspace.checked,
                autoPair: autoPair.checked,
            });
            setConfig(next);
            void plugin.saveData(STORAGE_NAME, next);
        },
    });

    setting.addItem({
        title: plugin.i18n.settingAutoIndent,
        description: plugin.i18n.settingAutoIndentDesc,
        actionElement: autoIndent,
    });
    setting.addItem({
        title: plugin.i18n.settingToggleComment,
        description: plugin.i18n.settingToggleCommentDesc,
        actionElement: toggleComment,
    });
    setting.addItem({
        title: plugin.i18n.settingSmartBackspace,
        description: plugin.i18n.settingSmartBackspaceDesc,
        actionElement: smartBackspace,
    });
    setting.addItem({
        title: plugin.i18n.settingAutoPair,
        description: plugin.i18n.settingAutoPairDesc,
        actionElement: autoPair,
    });
    return setting;
};
