// The "not verified by Torre Z" notice at the end of a provider's own page. Only the page of the site owner
// goes without it: every other provider, new ones included, shows it. There is no field in the providers file
// on purpose, so nobody turns the notice off by accident.
export const SITE_OWNER_SLUG = 'rodrigo-soares';

export const showsOwnPageNotice = (slug: string): boolean => slug !== SITE_OWNER_SLUG;
