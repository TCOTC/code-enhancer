import {LANGUAGE_ALIASES} from "./aliases";
import {DEFAULT_SPEC, LANGUAGE_SPECS} from "./specs";
import type {LanguageSpec} from "../types";

export const detectLanguage = (hljs: HTMLElement): string => {
    const label = hljs.parentElement
        ?.querySelector(".protyle-action__language")
        ?.textContent
        ?.trim() ?? "";
    return label;
};

export const resolveSpec = (language: string): LanguageSpec => {
    const key = language.trim().toLowerCase();
    if (!key) {
        return DEFAULT_SPEC;
    }
    const canonical = LANGUAGE_ALIASES[key] || key;
    return LANGUAGE_SPECS[canonical] || DEFAULT_SPEC;
};

export const specForBlock = (hljs: HTMLElement): LanguageSpec => {
    return resolveSpec(detectLanguage(hljs));
};
