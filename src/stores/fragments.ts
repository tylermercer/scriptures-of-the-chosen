import { nanoquery } from "@nanostores/query";

/**
 * Singleton fetcher for HTML fragments. Sharing one nanoquery instance means
 * every fetcher store shares a cache and deduplicates requests, so switching
 * back to a translation that was already loaded is instant.
 */
export const [createFragmentStore] = nanoquery({
    fetcher: async (...keys) => {
        const url = keys.join("");
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
        }
        return response.text();
    },
    // Fragments are static, so there's nothing to revalidate
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupeTime: Infinity,
});
