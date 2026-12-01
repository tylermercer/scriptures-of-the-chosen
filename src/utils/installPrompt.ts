/**
 * The browser's install prompt (beforeinstallprompt: Chrome and Edge, mostly on Android), caught
 * by an inline script in Base.astro and kept on window, since it can fire before module scripts
 * load. Base.astro fires "installpromptchange" when it arrives or the app gets installed;
 * promptInstall fires it when the prompt is used up.
 */

export interface BeforeInstallPromptEvent extends Event {
	prompt(): Promise<void>;
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
	interface Window {
		__installPrompt?: BeforeInstallPromptEvent | null;
		__appInstalled?: boolean;
	}
}

export const INSTALL_PROMPT_CHANGE = 'installpromptchange';

/** Whether the browser's install prompt can be opened now. */
export function canPrompt(): boolean {
	return Boolean(window.__installPrompt);
}

/** Whether the app was installed while this page was open. */
export function wasJustInstalled(): boolean {
	return window.__appInstalled === true;
}

/** Calls listener whenever the prompt becomes available or is used up, or the app is installed. */
export function onInstallPromptChange(listener: () => void): void {
	window.addEventListener(INSTALL_PROMPT_CHANGE, listener);
}

/**
 * Opens the browser's install prompt. Each prompt can only be shown once; if it's dismissed,
 * Chrome offers a new one on a later page load.
 */
export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
	const prompt = window.__installPrompt;
	if (!prompt) return 'unavailable';
	window.__installPrompt = null;
	window.dispatchEvent(new Event(INSTALL_PROMPT_CHANGE));
	await prompt.prompt();
	const { outcome } = await prompt.userChoice;
	return outcome;
}
