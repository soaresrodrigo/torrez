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

// Contêiner do Google Tag Manager (GA4 dentro dele). Só carrega depois do "Aceitar" no aviso de cookies. Vazio desliga.
export const GTM = 'GTM-5F6RCRFK';

// Caminho base do site: '/' (domínio próprio torrez.com.br).
export const BASE = import.meta.env.BASE_URL;
export const caminho = (rota: string) => `${BASE.replace(/\/$/, '')}/${rota.replace(/^\//, '')}`;
