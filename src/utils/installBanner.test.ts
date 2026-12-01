import { describe, expect, it } from 'vitest';
import {
	CLOSED_KEY,
	DISMISSED_KEY,
	VISITS_KEY,
	closeForThisVisit,
	countVisit,
	dismiss,
	getInstallMethod,
	isClosedThisVisit,
	isDismissed,
	isIos,
	shouldShowBanner,
} from '@utils/installBanner';

function memoryStorage(initial: Record<string, string> = {}) {
	const data = new Map(Object.entries(initial));
	return {
		data,
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => void data.set(key, value),
	};
}

const throwingStorage = {
	getItem: () => { throw new Error('blocked'); },
	setItem: () => { throw new Error('blocked'); },
};

describe('countVisit', () => {
	it('counts the first visit', () => {
		const local = memoryStorage();
		expect(countVisit(local, memoryStorage())).toBe(1);
		expect(local.data.get(VISITS_KEY)).toBe('1');
	});

	it('counts each page of one visit only once', () => {
		const local = memoryStorage();
		const session = memoryStorage();
		countVisit(local, session);
		expect(countVisit(local, session)).toBe(1);
		expect(countVisit(local, session)).toBe(1);
	});

	it('counts a new session as another visit', () => {
		const local = memoryStorage();
		countVisit(local, memoryStorage());
		expect(countVisit(local, memoryStorage())).toBe(2);
		expect(countVisit(local, memoryStorage())).toBe(3);
	});

	it('treats a garbled count as no visits', () => {
		expect(countVisit(memoryStorage({ [VISITS_KEY]: 'abc' }), memoryStorage())).toBe(1);
		expect(countVisit(memoryStorage({ [VISITS_KEY]: '-4' }), memoryStorage())).toBe(1);
	});

	it('survives storage that throws or is missing', () => {
		expect(countVisit(throwingStorage, throwingStorage)).toBe(1);
		expect(countVisit(null, undefined)).toBe(1);
	});
});

describe('dismissing and closing', () => {
	it('remembers "Don\'t show again"', () => {
		const local = memoryStorage();
		expect(isDismissed(local)).toBe(false);
		dismiss(local);
		expect(isDismissed(local)).toBe(true);
		expect(local.data.get(DISMISSED_KEY)).toBe('1');
	});

	it('remembers × for the visit', () => {
		const session = memoryStorage();
		expect(isClosedThisVisit(session)).toBe(false);
		closeForThisVisit(session);
		expect(isClosedThisVisit(session)).toBe(true);
		expect(session.data.get(CLOSED_KEY)).toBe('1');
	});

	it('survives storage that throws', () => {
		expect(() => dismiss(throwingStorage)).not.toThrow();
		expect(isDismissed(throwingStorage)).toBe(false);
		expect(() => closeForThisVisit(throwingStorage)).not.toThrow();
		expect(isClosedThisVisit(throwingStorage)).toBe(false);
	});
});

describe('getInstallMethod', () => {
	it('is nothing in the installed app', () => {
		expect(getInstallMethod({ installed: true, canPrompt: true, ios: true })).toBeNull();
	});

	it('uses the browser prompt when there is one', () => {
		expect(getInstallMethod({ installed: false, canPrompt: true, ios: false })).toBe('prompt');
	});

	it('gives iOS instructions on iOS', () => {
		expect(getInstallMethod({ installed: false, canPrompt: false, ios: true })).toBe('ios');
	});

	it('is nothing when the browser offers no way', () => {
		expect(getInstallMethod({ installed: false, canPrompt: false, ios: false })).toBeNull();
	});
});

describe('shouldShowBanner', () => {
	const base = { method: 'prompt' as const, visits: 2, dismissed: false, closedThisVisit: false };

	it('shows from the second visit', () => {
		expect(shouldShowBanner({ ...base, visits: 1 })).toBe(false);
		expect(shouldShowBanner(base)).toBe(true);
		expect(shouldShowBanner({ ...base, visits: 7 })).toBe(true);
	});

	it('shows for iOS instructions too', () => {
		expect(shouldShowBanner({ ...base, method: 'ios' })).toBe(true);
	});

	it('hides with no way to install', () => {
		expect(shouldShowBanner({ ...base, method: null })).toBe(false);
	});

	it('hides once dismissed or closed', () => {
		expect(shouldShowBanner({ ...base, dismissed: true })).toBe(false);
		expect(shouldShowBanner({ ...base, closedThisVisit: true })).toBe(false);
	});
});

describe('isIos', () => {
	const nav = (userAgent: string, platform = '', maxTouchPoints = 0) => ({ userAgent, platform, maxTouchPoints });

	it('spots iPhones, including other browsers there', () => {
		expect(isIos(nav('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1', 'iPhone', 5))).toBe(true);
		expect(isIos(nav('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) CriOS/131.0 Mobile', 'iPhone', 5))).toBe(true);
	});

	it('spots iPads that claim to be Macs', () => {
		expect(isIos(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', 'MacIntel', 5))).toBe(true);
	});

	it('leaves out Macs, Android and missing navigators', () => {
		expect(isIos(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', 'MacIntel', 0))).toBe(false);
		expect(isIos(nav('Mozilla/5.0 (Linux; Android 15) Chrome/131.0 Mobile', 'Linux armv8l', 5))).toBe(false);
		expect(isIos(undefined)).toBe(false);
	});
});
