/**
 * Whether the site is running as the installed app (from the home screen or app drawer) rather
 * than in a browser tab. Ported from mercer-family-recipes-site.
 *
 * Base.astro runs an inlined copy of this before first paint and adds INSTALLED_APP_CLASS to
 * <html>, so styles can change the installed app's look without a flash. Keep the two in step.
 */

/** The display modes a manifest can launch into, other than a normal browser tab. */
export const INSTALLED_APP_QUERY =
	'(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)';

/** The class Base.astro puts on <html> in the installed app. */
export const INSTALLED_APP_CLASS = 'installed-app';

/** Whether the page is running as the installed app. False outside a browser. */
export function isInstalledApp(win: Window | undefined = typeof window === 'undefined' ? undefined : window): boolean {
	if (!win) return false;
	// iOS before 16.4 doesn't match display-mode, but sets navigator.standalone.
	if ((win.navigator as Navigator & { standalone?: boolean }).standalone === true) return true;
	return typeof win.matchMedia === 'function' && win.matchMedia(INSTALLED_APP_QUERY).matches;
}
