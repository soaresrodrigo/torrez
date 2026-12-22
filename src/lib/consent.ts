// Cookie consent and Google Tag Manager.
// Rule: nothing from Google or Microsoft loads before "Aceitar" (accept). GTM carries GA4 and Microsoft Clarity,
// so both only run after consent. Visitors who decline (or never answer) are only counted by GoatCounter, which uses no cookies.

export const CONSENT_KEY = 'torrez-cookies-v1';
export type Choice = 'aceito' | 'recusado';

declare global {
	interface Window {
		dataLayer?: Record<string, unknown>[];
		__torrezGtm?: boolean;
		clarity?: (...args: unknown[]) => void;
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

/** Whether a cookie belongs to GA4 (_ga, _ga_XXXX, _gid) or Clarity (_clck, _clsk). */
export function isTrackingCookie(name: string): boolean {
	return name === '_ga' || name.startsWith('_ga_') || name === '_gid' || name === '_clck' || name === '_clsk';
}

/**
 * Withdraws consent when the visitor switches to "Recusar" (decline) after accepting:
 * tells Clarity (which then drops its own cookies) and deletes the GA4 and Clarity cookies on this site.
 */
export function revokeTracking(): void {
	try {
		window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
	} catch {
		/* Clarity not loaded */
	}
	const names = document.cookie
		.split(';')
		.map((c) => c.split('=')[0].trim())
		.filter(isTrackingCookie);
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
 * The `prestador` key is the GA4 event parameter (custom dimension "Prestador"), so it stays as is.
 */
export function gaEvent(path: string): { event: string; prestador?: string; origem?: string } | null {
	const [kind, ...rest] = path.split('/');
	const value = rest.join('/').slice(0, 80) || undefined;
	switch (kind) {
		case 'whatsapp':
			return { event: 'whatsapp_click', prestador: value };
		case 'orcamento':
			return { event: 'orcamento_click', prestador: value };
		// Quote asked to up to 3 providers. Without a slug: the list was opened. Never carries the typed text.
		case 'orcamento-multiplo':
			return { event: 'orcamento_multiplo', prestador: value };
		case 'link':
			return { event: 'link_copiado', prestador: value };
		// Provider details opened: 'detalhes/<origem>/<slug>'. Only the public slug, never text typed by the visitor.
		case 'detalhes': {
			const [origem, ...slug] = rest;
			const prestador = slug.join('/').slice(0, 80);
			return { event: 'detalhes_aberto', ...(prestador ? { prestador } : {}), origem };
		}
		case 'busca':
			return { event: 'busca_guia' };
		case 'categoria':
			return { event: 'filtro_categoria' };
		case 'cadastro':
			return { event: 'cadastro_enviado' };
		case 'checklist':
			return { event: 'checklist_download' };
		default:
			return null;
	}
}
