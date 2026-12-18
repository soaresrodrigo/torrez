import { withTrailingSlash } from './lib/seo.ts';

// Product name and contact in one place: menu, footer, page titles and WhatsApp.
export const SITE_NAME = 'Torre Z';

export const WHATSAPP = '5571987784959';
export const WHATSAPP_DISPLAY = '(71) 98778-4959';

// Torre Z Instagram profile (without the @).
export const INSTAGRAM = 'br.torre_z';
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM}/`;

/** Link to open a WhatsApp chat with a prefilled message. */
export function whatsappLink(message = `Olá! Vim pelo site ${SITE_NAME}.`): string {
	return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

// GoatCounter account code (https://<code>.goatcounter.com). Empty turns metrics off.
export const GOATCOUNTER = 'torrezbr';

// Google Tag Manager container (GA4 lives inside it). Only loads after "Aceitar" in the cookie banner. Empty turns it off.
export const GTM = 'GTM-5F6RCRFK';

// Tally form for providers who want to join the guide (answers stay in Tally, with an email for each one).
export const TALLY_SIGNUP_FORM = '7XDavL';

// Site base path: '/' (own domain torrez.com.br).
export const BASE = import.meta.env.BASE_URL;
/**
 * Internal URL from the site root. Pages get a trailing slash ('guia-prestadores' → '/guia-prestadores/'),
 * see withTrailingSlash in lib/seo.ts.
 */
export const sitePath = (route: string) => `${BASE.replace(/\/$/, '')}/${withTrailingSlash(route.replace(/^\//, ''))}`;

