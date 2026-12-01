/**
 * When to offer installing the site as an app: the banner under the navigation bar (from the
 * second visit on, until it's turned off) and the footer link (whenever installing is possible).
 */

/** localStorage: how many visits (browser sessions) there have been. */
export const VISITS_KEY = 'install-banner-visits';
/** localStorage: set by "Don't show again". */
export const DISMISSED_KEY = 'install-banner-dismissed';
/** sessionStorage: this session's visit is already counted. */
export const VISIT_COUNTED_KEY = 'install-banner-visit-counted';
/** sessionStorage: the banner was closed with × for the rest of this visit. */
export const CLOSED_KEY = 'install-banner-closed';

/** The banner shows from this visit on. */
export const FIRST_VISIT_TO_SHOW = 2;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function read(storage: StorageLike | null | undefined, key: string): string | null {
	try {
		return storage ? storage.getItem(key) : null;
	} catch {
		return null;
	}
}

function write(storage: StorageLike | null | undefined, key: string, value: string): void {
	try {
		storage?.setItem(key, value);
	} catch {
		// Storage blocked or full: the banner just won't remember.
	}
}

/**
 * Counts this visit once per browser session, so moving between pages doesn't count as more
 * visits, and returns the number of visits so far, this one included.
 */
export function countVisit(local: StorageLike | null | undefined, session: StorageLike | null | undefined): number {
	const stored = Number.parseInt(read(local, VISITS_KEY) ?? '', 10);
	const visits = Number.isFinite(stored) && stored > 0 ? stored : 0;
	if (read(session, VISIT_COUNTED_KEY)) return Math.max(visits, 1);
	write(session, VISIT_COUNTED_KEY, '1');
	write(local, VISITS_KEY, String(visits + 1));
	return visits + 1;
}

export function isDismissed(local: StorageLike | null | undefined): boolean {
	return read(local, DISMISSED_KEY) === '1';
}

export function dismiss(local: StorageLike | null | undefined): void {
	write(local, DISMISSED_KEY, '1');
}

export function isClosedThisVisit(session: StorageLike | null | undefined): boolean {
	return read(session, CLOSED_KEY) === '1';
}

export function closeForThisVisit(session: StorageLike | null | undefined): void {
	write(session, CLOSED_KEY, '1');
}

/** How installing works here: the browser's own prompt, Share → Add to Home Screen on iOS, or neither. */
export type InstallMethod = 'prompt' | 'ios' | null;

export function getInstallMethod({ installed, canPrompt, ios }: {
	installed: boolean;
	/** The browser has offered its install prompt (beforeinstallprompt) on this page. */
	canPrompt: boolean;
	ios: boolean;
}): InstallMethod {
	if (installed) return null;
	if (canPrompt) return 'prompt';
	if (ios) return 'ios';
	return null;
}

export function shouldShowBanner({ method, visits, dismissed, closedThisVisit }: {
	method: InstallMethod;
	visits: number;
	dismissed: boolean;
	closedThisVisit: boolean;
}): boolean {
	return method !== null && visits >= FIRST_VISIT_TO_SHOW && !dismissed && !closedThisVisit;
}

/**
 * Whether this is iOS or iPadOS, where every browser installs through Share → Add to Home Screen
 * and none offers an install prompt. iPads report themselves as Macs, but with a touch screen.
 */
export function isIos(nav: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'> | undefined): boolean {
	if (!nav) return false;
	if (/iPhone|iPad|iPod/.test(nav.userAgent)) return true;
	return nav.platform === 'MacIntel' && nav.maxTouchPoints > 1;
}
