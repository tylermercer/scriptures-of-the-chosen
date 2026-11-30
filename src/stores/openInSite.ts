import { persistentAtom } from "@nanostores/persistent";
import { OPEN_IN_SITES } from "@utils/openInSites";

/**
 * The site the user chose to always open passages in, or "" to choose each
 * time.
 */
export const $openInSite = persistentAtom<string>("open-in-site", "", {
    encode: (value) => value,
    decode: (value) => (OPEN_IN_SITES.some((s) => s.id === value) ? value : ""),
});
