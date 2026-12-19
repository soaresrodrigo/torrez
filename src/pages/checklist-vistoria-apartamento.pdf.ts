// The checklist PDF, generated at build time from the same data as the page.
import type { APIRoute } from 'astro';
import { CHECKLIST, CHECKLIST_TIPS, CHECKLIST_WARNING } from '../data/checklist-vistoria.ts';
import { buildChecklistPdf } from '../lib/checklist/pdf.ts';
import { CHECKLIST_PAGE } from '../lib/seo.ts';
import { sitePath } from '../site.ts';

export const GET: APIRoute = ({ site }) => {
	const pdf = buildChecklistPdf({
		title: 'Checklist de vistoria de apartamento',
		warning: CHECKLIST_WARNING,
		tips: CHECKLIST_TIPS,
		themes: CHECKLIST,
		guideUrl: new URL(sitePath('guia-prestadores'), site).href,
		pageUrl: new URL(sitePath(CHECKLIST_PAGE.slug), site).href,
	});
	return new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } });
};
