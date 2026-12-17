// Cookie consent and Google Tag Manager.
// Rule: nothing from Google loads before "Aceitar" (accept). Visitors who decline (or never answer)
// are only counted by GoatCounter, which uses no cookies.

export const CONSENT_KEY = 'torrez-cookies-v1';
export type Choice = 'aceito' | 'recusado';

declare global {
	interface Window {
		dataLayer?: Record<string, unknown>[];
		__torrezGtm?: boolean;
	}
}

/** Stored choice, or null if the visitor hasn't answered yet (or storage is blocked). */
export function readChoice(): Choice | null {
	try {
		const v = localStorage.getItem(CONSENT_KEY);
		return v === 'aceito' || v === 'recusado' ? v : null;
	} catch {
		return null;
	}
}

export function saveChoice(choice: Choice): void {
	try {
		localStorage.setItem(CONSENT_KEY, choice);
	} catch {
		/* no storage: the choice only lasts for this page */
	}
}

/** Loads the GTM container once. Only call after consent. */
export function loadGtm(id: string): void {
	if (!id || window.__torrezGtm) return;
	window.__torrezGtm = true;
	window.dataLayer = window.dataLayer || [];
	window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
	const s = document.createElement('script');
	s.async = true;
	s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
	document.head.appendChild(s);
}

/** Deletes Google Analytics cookies (_ga, _ga_XXXX, _gid) when the visitor switches to "Recusar" (decline). */
export function deleteGaCookies(): void {
	const names = document.cookie
		.split(';')
		.map((c) => c.split('=')[0].trim())
		.filter((n) => n === '_ga' || n.startsWith('_ga_') || n === '_gid');
	const host = location.hostname;
	const domains = ['', host, `.${host}`, `.${host.split('.').slice(-3).join('.')}`];
	for (const n of names) {
		for (const d of domains) {
			document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`;
		}
	}
}

/**
 * Maps a GoatCounter event path (e.g. 'whatsapp/maria-clara') to the event pushed to the GTM dataLayer.
 * Never sends what was typed in the search box: it may contain a name or phone number.
 */
export function gaEvent(path: string): { event: string; prestador?: string } | null {
	const [kind, ...rest] = path.split('/');
	const value = rest.join('/').slice(0, 80) || undefined;
	switch (kind) {
		case 'whatsapp':
			return { event: 'whatsapp_click', prestador: value };
		case 'orcamento':
			return { event: 'orcamento_click', prestador: value };
		case 'link':
			return { event: 'link_copiado', prestador: value };
		case 'busca':
			return { event: 'busca_guia' };
		case 'categoria':
			return { event: 'filtro_categoria' };
		default:
			return null;
	}
}
