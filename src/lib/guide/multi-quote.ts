// "Ask up to 3 providers for a quote at once" (guide page): pure, no DOM, so it can be tested with node --test.
// The text typed by the visitor only goes into the wa.me link: never store it or send it to metrics.

export const MAX_SELECTED = 3;

/**
 * Name used in the WhatsApp greeting: always the business name (what comes before the "·"), Rodrigo's decision
 * on 14/12/2026. A very long name returns '' (the greeting becomes just "Olá!").
 */
export function greetingName(name: string): string {
	const company = name.split('·')[0].trim().replace(/[!.,;:]+$/, ''); // "Batataê!" does not become "Batataê!!"
	return company.length <= 30 ? company : '';
}

/** Opening of every message from a card: "Olá, Fulano! Vi o seu serviço no Torre Z". */
export function greeting(name: string, siteName: string): string {
	const who = greetingName(name);
	return `${who ? `Olá, ${who}!` : 'Olá!'} Vi o seu serviço no ${siteName}`;
}

export function quoteMessage(name: string, siteName: string, service: string): string {
	const text = service.trim();
	return `${greeting(name, siteName)} e queria um orçamento${text ? `: ${text}` : '.'}`;
}

export function whatsappUrl(phone: string, message: string): string {
	return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

/**
 * Marks or unmarks a provider. Returns the new list and `full: true` when a new one was refused
 * because the limit was already reached.
 */
export function toggleSelection(selected: readonly string[], slug: string, checked: boolean): { selected: string[]; full: boolean } {
	if (!checked) return { selected: selected.filter((s) => s !== slug), full: false };
	if (selected.includes(slug)) return { selected: [...selected], full: false };
	if (selected.length >= MAX_SELECTED) return { selected: [...selected], full: true };
	return { selected: [...selected, slug], full: false };
}

/** Where focus goes when the control that had it disappears: the first visible candidate, else the fallback. */
export function focusTarget<T>(candidates: T[], isVisible: (el: T) => boolean, fallback: T | null): T | null {
	return candidates.find(isVisible) ?? fallback;
}
