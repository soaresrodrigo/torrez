// Move-in inspection checklist: the content of the page and of the PDF (built from this same file).
// Own, generic text: no builder, development or building rules, and nothing that reads as technical or legal opinion.
// Only Latin-1 characters (the PDF uses the standard Helvetica font).
import type { Category } from './categories.ts';

export interface ChecklistTheme {
	id: string;
	title: string;
	/** Guide category that the theme links to (only categories that have cards). */
	category: Category;
	linkLabel: string;
	items: string[];
}

export const CHECKLIST_WARNING = 'É um guia de conferência, não substitui vistoria por profissional.';

export const CHECKLIST_TIPS = [
	'Vá de dia e leve carregador de celular, lanterna, um balde e uma bolinha de gude.',
	'Fotografe cada problema, anote o cômodo e peça o registro por escrito antes de assinar.',
];

export const CHECKLIST: ChecklistTheme[] = [
	{
		id: 'portas',
		title: 'Portas e fechaduras',
		category: 'reparos',
		linkLabel: 'Pequenos reparos no guia',
		items: [
			'As portas abrem e fecham sem arrastar no piso nem bater no batente.',
			'Fechaduras, trincos e maçanetas funcionam e todas as chaves foram entregues.',
			'Folhas e batentes sem riscos, trincas, manchas ou partes estufadas.',
			'Dobradiças firmes, sem barulho e com todos os parafusos.',
		],
	},
	{
		id: 'janelas',
		title: 'Janelas, vidros e esquadrias',
		category: 'vidracaria',
		linkLabel: 'Vidraçaria no guia',
		items: [
			'Janelas e portas de vidro correm sem travar e as travas fecham.',
			'Vidros sem trincas, riscos ou lascas.',
			'Borrachas e vedação inteiras, sem frestas por onde passe luz ou vento.',
			'Jogue um pouco de água no trilho: ela deve escorrer para fora.',
		],
	},
	{
		id: 'eletrica',
		title: 'Elétrica',
		category: 'eletrica',
		linkLabel: 'Eletricistas no guia',
		items: [
			'Teste todas as tomadas com o carregador do celular.',
			'Todos os interruptores acendem o ponto de luz certo.',
			'O quadro de energia tem os disjuntores identificados.',
			'Espelhos de tomadas e interruptores estão firmes e sem partes faltando.',
			'Campainha e interfone funcionam, se houver.',
		],
	},
	{
		id: 'hidraulica',
		title: 'Hidráulica',
		category: 'hidraulica',
		linkLabel: 'Encanadores no guia',
		items: [
			'Abra torneiras e chuveiro: água com boa pressão e sem vazamento.',
			'Encha pias e tanque e solte a água: o ralo escoa e o sifão não pinga.',
			'Jogue água nos ralos e no piso do box e da área de serviço: ela corre para o ralo.',
			'Dê descarga algumas vezes: o vaso enche, para de correr e não vaza na base.',
			'Os registros fecham de verdade a água.',
		],
	},
	{
		id: 'gas',
		title: 'Gás',
		category: 'engenharia',
		linkLabel: 'Engenharia no guia',
		items: [
			'O registro de gás é fácil de alcançar e abre e fecha sem força.',
			'Os pontos de gás estão onde vão ficar o fogão e o aquecedor.',
			'Há ventilação livre na cozinha e na área de serviço.',
			'Cheiro de gás: feche o registro, abra as janelas e chame ajuda. Nunca teste com fogo.',
		],
	},
	{
		id: 'pisos',
		title: 'Pisos e revestimentos',
		category: 'piso',
		linkLabel: 'Piso no guia',
		items: [
			'Bata de leve nas peças: som oco pode indicar peça mal assentada.',
			'Peças sem trincas, lascas, manchas ou desnível entre uma e outra.',
			'Rejunte completo e da mesma cor.',
			'Rodapés colados, alinhados e sem frestas.',
			'Solte a bolinha de gude para notar caimentos estranhos no piso.',
		],
	},
	{
		id: 'pintura',
		title: 'Paredes, teto e pintura',
		category: 'pintura',
		linkLabel: 'Pintores no guia',
		items: [
			'Olhe as paredes com a lanterna de lado: procure ondas, buracos e falhas na tinta.',
			'Sem trincas, bolhas ou pintura descascando.',
			'Sem manchas de umidade ou mofo, principalmente perto de janelas e banheiros.',
			'Portas, janelas, tomadas e piso sem respingos de tinta.',
		],
	},
	{
		id: 'comuns',
		title: 'Áreas comuns ligadas ao seu apartamento',
		category: 'vistoria',
		linkLabel: 'Vistoria no guia',
		items: [
			'A vaga de garagem é a do seu documento, está demarcada e o carro manobra bem.',
			'Depósito e caixa de correio, se houver, abrem e têm chave.',
			'Os medidores de água, luz e gás estão identificados com o número certo.',
			'Anote a leitura dos medidores no dia da entrega.',
		],
	},
];
