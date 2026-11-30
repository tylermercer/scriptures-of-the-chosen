/**
 * Bible translations the site offers, keyed by their bible.helloao.org
 * translation ID. Names are loaded from the API by the `translations`
 * content collection; the abbreviation here overrides the API's short name,
 * which isn't always the familiar one (e.g. "KJAV" for the KJV, "NETB" for the NET).
 *
 * This module is imported by client-side code, so keep it free of
 * server-only imports.
 */
export const TRANSLATIONS = [
    { id: "eng_kjv", abbreviation: "KJV" },
    { id: "BSB", abbreviation: "BSB" },
    { id: "ENGWEBP", abbreviation: "WEB" },
    // NET's license requires "(NET)" after each quotation, linked to its site
    { id: "eng_net", abbreviation: "NET", attributionUrl: "https://netbible.org" },
] as const satisfies readonly { id: string; abbreviation: string; attributionUrl?: string }[];

export type TranslationId = (typeof TRANSLATIONS)[number]["id"];

export const DEFAULT_TRANSLATION: TranslationId = "eng_kjv";

export const TRANSLATION_IDS: readonly TranslationId[] = TRANSLATIONS.map((t) => t.id);

/** The link a translation's license requires after each quotation, if any. */
export function getAttributionUrl(id: TranslationId): string | undefined {
    const translation = TRANSLATIONS.find((t) => t.id === id);
    return translation && "attributionUrl" in translation ? translation.attributionUrl : undefined;
}

export function isTranslationId(value: unknown): value is TranslationId {
    return typeof value === "string" && (TRANSLATION_IDS as readonly string[]).includes(value);
}
