import type {PluginConfig} from "../types";
import {handleAutoPair, handleEmptyPairBackspace} from "./autoPair";
import {toggleCommentInBlock} from "./comment";
import {getActiveHljs, isMac} from "./dom";
import {handleEnterIndent} from "./indent";
import {handleSmartBackspace} from "./smartBackspace";

const isTypingTarget = (event: KeyboardEvent): boolean => {
    const target = event.target as HTMLElement | null;
    if (!target) {
        return false;
    }
    if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return true;
    }
    return false;
};

export const handleKeydown = (event: KeyboardEvent, config: PluginConfig): void => {
    if (event.isComposing || event.key === "Process") {
        return;
    }
    if (isTypingTarget(event)) {
        return;
    }
    const hljs = getActiveHljs();
    if (!hljs) {
        return;
    }

    const mod = isMac() ? event.metaKey : event.ctrlKey;

    if (event.key === "Enter" && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        if (!config.autoIndent) {
            return;
        }
        handleEnterIndent(hljs);
        return;
    }

    if (mod && event.key === "/" && !event.shiftKey && !event.altKey) {
        if (!config.toggleComment) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        toggleCommentInBlock(hljs);
        return;
    }

    if (event.key === "Backspace" && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        if (config.autoPair && handleEmptyPairBackspace(hljs)) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        if (config.smartBackspace && handleSmartBackspace(hljs)) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        return;
    }

    if (
        config.autoPair
        && event.key.length === 1
        && !event.ctrlKey
        && !event.metaKey
        && !event.altKey
        && handleAutoPair(hljs, event.key)
    ) {
        event.preventDefault();
        event.stopPropagation();
    }
};
