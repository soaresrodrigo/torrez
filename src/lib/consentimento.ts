// Consentimento de cookies e Google Tag Manager.
// Regra: nada do Google carrega antes do "Aceitar". Quem recusa (ou não responde) só é contado pelo GoatCounter, sem cookies.

export const CHAVE_CONSENTIMENTO = 'torrez-cookies-v1';
export type Escolha = 'aceito' | 'recusado';

declare global {
	interface Window {
		dataLayer?: Record<string, unknown>[];
		__torrezGtm?: boolean;
	}
}

/** Escolha guardada no navegador, ou null se a pessoa ainda não respondeu (ou o armazenamento está bloqueado). */
export function lerEscolha(): Escolha | null {
	try {
		const v = localStorage.getItem(CHAVE_CONSENTIMENTO);
		return v === 'aceito' || v === 'recusado' ? v : null;
	} catch {
		return null;
	}
}

export function salvarEscolha(escolha: Escolha): void {
	try {
		localStorage.setItem(CHAVE_CONSENTIMENTO, escolha);
	} catch {
		/* navegador sem armazenamento: vale só para esta página */
	}
}

/** Carrega o contêiner do GTM uma vez. Só chamar depois do aceite. */
export function carregarGtm(id: string): void {
	if (!id || window.__torrezGtm) return;
	window.__torrezGtm = true;
	window.dataLayer = window.dataLayer || [];
	window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
	const s = document.createElement('script');
	s.async = true;
	s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
	document.head.appendChild(s);
}

/** Apaga os cookies do Google Analytics (_ga, _ga_XXXX) quando a pessoa muda para "Recusar". */
export function apagarCookiesGa(): void {
	const nomes = document.cookie
		.split(';')
		.map((c) => c.split('=')[0].trim())
		.filter((n) => n === '_ga' || n.startsWith('_ga_') || n === '_gid');
	const host = location.hostname;
	const dominios = ['', host, `.${host}`, `.${host.split('.').slice(-3).join('.')}`];
	for (const n of nomes) {
		for (const d of dominios) {
			document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`;
		}
	}
}

/**
 * Traduz um evento do GoatCounter (ex.: 'whatsapp/maria-clara') no evento que vai para o dataLayer do GTM.
 * Nunca manda o texto digitado na busca: pode ter nome ou telefone.
 */
export function eventoGa(path: string): { event: string; prestador?: string } | null {
	const [tipo, ...resto] = path.split('/');
	const valor = resto.join('/').slice(0, 80) || undefined;
	switch (tipo) {
		case 'whatsapp':
			return { event: 'whatsapp_click', prestador: valor };
		case 'orcamento':
			return { event: 'orcamento_click', prestador: valor };
		case 'link':
			return { event: 'link_copiado', prestador: valor };
		case 'busca':
			return { event: 'busca_guia' };
		case 'categoria':
			return { event: 'filtro_categoria' };
		default:
			return null;
	}
}
