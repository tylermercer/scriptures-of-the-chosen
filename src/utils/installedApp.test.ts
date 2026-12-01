import { describe, expect, it, vi } from 'vitest';
import { INSTALLED_APP_QUERY, isInstalledApp } from '@utils/installedApp';

function fakeWindow({ matches, standalone }: { matches: boolean; standalone?: boolean }) {
	const matchMedia = vi.fn(() => ({ matches }));
	const win = { matchMedia, navigator: { standalone } } as unknown as Window;
	return { win, matchMedia };
}

describe('isInstalledApp', () => {
	it('is true when an installed display mode matches', () => {
		const { win, matchMedia } = fakeWindow({ matches: true });
		expect(isInstalledApp(win)).toBe(true);
		expect(matchMedia).toHaveBeenCalledWith(INSTALLED_APP_QUERY);
	});

	it('is false in a browser tab', () => {
		expect(isInstalledApp(fakeWindow({ matches: false }).win)).toBe(false);
	});

	it('is true on older iOS, which sets navigator.standalone instead', () => {
		expect(isInstalledApp(fakeWindow({ matches: false, standalone: true }).win)).toBe(true);
	});

	it('is false outside a browser', () => {
		expect(isInstalledApp(undefined)).toBe(false);
	});

	it('is false when matchMedia is missing', () => {
		expect(isInstalledApp({ navigator: {} } as unknown as Window)).toBe(false);
	});
});
