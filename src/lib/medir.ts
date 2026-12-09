// Medição de uso com o GoatCounter (sem cookies, sem dados pessoais).
// Só conta no site publicado: em `astro dev` o script nem é carregado.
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
}
