// Service + city pages (e.g. /pintor-em-salvador/), generated from the providers list.
// Rule (Obsidian notes 19 and 26): a page only exists for a combination with at least MIN_PROVIDERS
// active providers, and only for categories with their own copy below. Thin or empty pages hurt the site on Google.
// The page copy itself is in Portuguese (it is what visitors read).
import type { Categoria } from './categorias.ts';
import { CIDADES, type Cidade } from './cidades.ts';
import type { Prestador } from './prestadores.ts';

export const MIN_PROVIDERS = 3;

export interface ServiceCopy {
	categoria: Categoria;
	/** How people search for it: "pintor", "eletricista". Becomes the start of the URL. */
	trade: string;
	/** Plural used in the copy: "pintores". */
	plural: string;
	/** Opening paragraph; the city replaces {cidade}. */
	intro: string;
	/** What to agree on before hiring. */
	checklist: string[];
	/** Ids from src/data/precos.ts with a reference range (ranges only, never a single quote). */
	prices: string[];
}

export const SERVICE_COPY: ServiceCopy[] = [
	{
		categoria: 'pintura',
		trade: 'pintor',
		plural: 'pintores',
		intro:
			'Pintores que atendem em {cidade} para pintar apartamento e casa: massa corrida, pintura de parede e teto, textura, grafiato e acabamento. Veja o que cada um faz e peça orçamento direto pelo WhatsApp.',
		checklist: [
			'Se o preço é por metro quadrado ou por empreitada, e se inclui massa corrida, lixamento e proteção do piso e dos móveis.',
			'Quantas demãos de tinta estão previstas e quem compra o material.',
			'Prazo, horário de trabalho e as regras do condomínio para obra e barulho.',
			'Fotos de trabalhos parecidos e, se possível, o contato de um cliente anterior.',
			'Pagamento por etapa, sem pagar tudo adiantado.',
		],
		prices: ['pintura-parede', 'pintura-teto'],
	},
	{
		categoria: 'eletrica',
		trade: 'eletricista',
		plural: 'eletricistas',
		intro:
			'Eletricistas que atendem em {cidade}: instalação de tomadas e interruptores, iluminação e LED, chuveiro, quadro de luz e revisão da parte elétrica do apartamento. Fale direto com cada um pelo WhatsApp.',
		checklist: [
			'Se o valor inclui o material (fios, disjuntores, tomadas, luminárias) ou é só a mão de obra.',
			'Se o circuito aguenta o aparelho novo (chuveiro, ar-condicionado, forno) e se vai precisar mexer no quadro de luz.',
			'Se o condomínio pedir responsável técnico (ART) para a reforma, quem vai providenciar.',
			'Prazo e garantia do serviço, por escrito.',
			'Pagamento por etapa, sem pagar tudo adiantado.',
		],
		prices: [],
	},
	{
		categoria: 'pedreiro',
		trade: 'pedreiro',
		plural: 'pedreiros',
		intro:
			'Pedreiros que atendem em {cidade}: assentamento de piso e porcelanato, revestimento de parede, reforma de banheiro, reboco e levante de parede. Veja o que cada um faz e chame pelo WhatsApp.',
		checklist: [
			'Se o preço é por metro quadrado, por diária ou por empreitada, e o que está incluído.',
			'Quem compra argamassa, rejunte e o restante do material, e quanto comprar (a calculadora ajuda).',
			'Se a remoção do piso antigo e a retirada do entulho entram no preço.',
			'Prazo, horário de trabalho, regras do condomínio e, se exigido, o responsável técnico (ART).',
			'Pagamento por etapa, sem pagar tudo adiantado.',
		],
		prices: ['piso', 'revestimento'],
	},
	{
		categoria: 'gesso',
		trade: 'gesseiro',
		plural: 'gesseiros',
		intro:
			'Gesseiros que atendem em {cidade}: forro de gesso, sanca, rebaixamento de teto e drywall. Fale direto com cada um pelo WhatsApp e compare os orçamentos.',
		checklist: [
			'Se o forro é de placa de gesso ou de drywall, e onde vai a iluminação embutida.',
			'Se o preço inclui placas, estrutura e acabamento (massa e lixa) ou é só a mão de obra.',
			'Se a pintura depois do gesso está no orçamento ou fica com o pintor.',
			'Prazo e as regras do condomínio para obra.',
			'Pagamento por etapa, sem pagar tudo adiantado.',
		],
		prices: ['gesso'],
	},
	{
		categoria: 'hidraulica',
		trade: 'encanador',
		plural: 'encanadores',
		intro:
			'Encanadores e serviços de hidráulica em {cidade}: vazamentos, instalação de chuveiro, torneira, pia e ralo, e a parte hidráulica da reforma. Chame direto pelo WhatsApp.',
		checklist: [
			'Se a visita para olhar o problema é cobrada.',
			'Se o valor inclui o material (canos, conexões, registros) ou é só a mão de obra.',
			'Se vai precisar quebrar parede ou piso, e quem refaz o acabamento depois.',
			'Garantia do serviço, por escrito.',
			'Pagamento por etapa, sem pagar tudo adiantado.',
		],
		prices: [],
	},
];

export interface ServiceCityPage {
	slug: string;
	copy: ServiceCopy;
	city: Cidade;
	cityName: string;
	providers: Prestador[];
}

const slugify = (s: string) =>
	s
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

/** Combinations that become a page, most providers first. */
export function serviceCityPages(list: Prestador[]): ServiceCityPage[] {
	const pages: ServiceCityPage[] = [];
	for (const copy of SERVICE_COPY) {
		for (const c of CIDADES) {
			const providers = list.filter((p) => p.categorias.includes(copy.categoria) && p.cidades.includes(c.id));
			if (providers.length < MIN_PROVIDERS) continue;
			pages.push({
				slug: `${copy.trade}-em-${slugify(c.nome)}`,
				copy,
				city: c.id,
				cityName: c.nome,
				providers,
			});
		}
	}
	return pages.sort((a, b) => b.providers.length - a.providers.length);
}
