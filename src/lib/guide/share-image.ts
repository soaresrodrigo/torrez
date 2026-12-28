// Share preview image (Open Graph) of a provider's own page. One rule for
// scripts/generate-og-providers.mjs, the page and the tests.
import type { Provider } from '../../data/providers.ts';

export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

/** Picture shown on the preview: the full photo when there is one. A logo used as cover lives in `photo` too. */
export const shareSource = (p: Pick<Provider, 'photo' | 'fullPhoto'>) => p.fullPhoto ?? p.photo;

/** Path relative to public/. */
export const shareImagePath = (slug: string) => `og/prestadores/${slug}.jpg`;

/** Who gets an image. Drafts only when named, because everything in public/ is published. */
export const needsShareImage = (p: Pick<Provider, 'slug' | 'tier' | 'status' | 'photo' | 'fullPhoto'>, drafts: string[] = []) =>
	p.tier === 'pagina' && !!shareSource(p) && (p.status === 'ativo' || drafts.includes(p.slug));
