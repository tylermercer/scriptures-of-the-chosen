/**
 * Bible translations the site offers, keyed by their bible.helloao.org
 * translation ID. Names are loaded from the API by the `translations`
 * content collection; the abbreviation here overrides the API's short name,
 * which isn't always the familiar one (e.g. "KJAV" for the KJV).
 *
 * This module is imported by client-side code, so keep it free of
 * server-only imports.
 */
export const TRANSLATIONS = [
    { id: "eng_kjv", abbreviation: "KJV" },
    { id: "BSB", abbreviation: "BSB" },
    { id: "ENGWEBP", abbreviation: "WEB" },
] as const;

export type TranslationId = (typeof TRANSLATIONS)[number]["id"];

export const DEFAULT_TRANSLATION: TranslationId = "eng_kjv";

export const TRANSLATION_IDS: readonly TranslationId[] = TRANSLATIONS.map((t) => t.id);

export function isTranslationId(value: unknown): value is TranslationId {
    return typeof value === "string" && (TRANSLATION_IDS as readonly string[]).includes(value);
}
