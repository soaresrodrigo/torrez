import { withTrailingSlash } from './lib/seo.ts';

// Nome do produto e contato, num lugar só: menu, rodapé, títulos das páginas e WhatsApp.
export const NOME_SITE = 'Torre Z';

export const WHATSAPP = '5571987784959';
export const WHATSAPP_VISIVEL = '(71) 98778-4959';

// Perfil do Torre Z no Instagram (sem o @).
export const INSTAGRAM = 'br.torre_z';
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM}/`;

/** Link para abrir conversa no WhatsApp com uma mensagem pronta. */
export function linkWhatsapp(mensagem = `Olá! Vim pelo site ${NOME_SITE}.`): string {
	return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
}

// Código da conta no GoatCounter (https://<codigo>.goatcounter.com). Vazio desliga a medição.
export const GOATCOUNTER = 'torrezbr';

// Google Tag Manager container (GA4 lives inside it). Only loads after "Aceitar" in the cookie banner. Empty turns it off.
export const GTM = 'GTM-5F6RCRFK';

// Caminho base do site: '/' (domínio próprio torrez.com.br).
export const BASE = import.meta.env.BASE_URL;
/**
 * Internal URL from the site root. Pages get a trailing slash ('guia-prestadores' → '/guia-prestadores/'),
 * see withTrailingSlash in lib/seo.ts.
 */
export const caminho = (rota: string) => `${BASE.replace(/\/$/, '')}/${withTrailingSlash(rota.replace(/^\//, ''))}`;

