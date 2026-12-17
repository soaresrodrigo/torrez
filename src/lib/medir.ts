// Usage metrics.
// - GoatCounter: no cookies, no personal data, counts everyone. Production site only.
// - GA4 (through GTM): only for visitors who clicked "Aceitar" in the cookie banner.
import { gaEvent, readChoice } from './consent.ts';

declare global {
	interface Window {
		goatcounter?: { count?: (v: { path: string; title?: string; event?: boolean }) => void };
	}
}

/** Records an event (e.g. 'whatsapp/maria-clara'). Silent if the counter didn't load or was blocked. */
export function contar(path: string, title = path): void {
	try {
		window.goatcounter?.count?.({ path: path.slice(0, 80), title, event: true });
	} catch {
		/* counter blocked: carry on */
	}
	try {
		const ev = gaEvent(path);
		if (ev && window.dataLayer && readChoice() === 'aceito') window.dataLayer.push(ev);
	} catch {
		/* same */
	}
}
