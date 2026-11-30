import { persistentAtom } from "@nanostores/persistent";
import {
    DEFAULT_TRANSLATION,
    isTranslationId,
    type TranslationId,
} from "@utils/translations";

/**
 * localStorage key for the translation preference. Base.astro reads it
 * directly in an inline script, before any module loads, so keep the two in
 * sync.
 */
export const TRANSLATION_STORAGE_KEY = "translation";

/** The user's preferred Bible translation, persisted across visits and tabs. */
export const $translation = persistentAtom<TranslationId>(
    TRANSLATION_STORAGE_KEY,
    DEFAULT_TRANSLATION,
    {
        encode: (value) => value,
        decode: (value) => (isTranslationId(value) ? value : DEFAULT_TRANSLATION),
    },
);
