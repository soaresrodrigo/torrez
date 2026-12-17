// Medição de uso.
// - GoatCounter: sem cookies, sem dados pessoais, conta todo mundo. Só no site publicado.
// - GA4 (via GTM): só para quem clicou em "Aceitar" no aviso de cookies.
import { eventoGa, lerEscolha } from './consentimento.ts';

declare global {
	interface Window {
		goatcounter?: { count?: (v: { path: string; title?: string; event?: boolean }) => void };
	}
}

/** Registra um evento (ex.: 'whatsapp/maria-clara'). Silencioso se o contador não carregou ou foi bloqueado. */
export function contar(path: string, title = path): void {
	try {
		window.goatcounter?.count?.({ path: path.slice(0, 80), title, event: true });
	} catch {
		/* contador bloqueado: segue a vida */
	}
	try {
		const ev = eventoGa(path);
		if (ev && window.dataLayer && lerEscolha() === 'aceito') window.dataLayer.push(ev);
	} catch {
		/* idem */
	}
}
