import { z } from 'astro/zod';
import { IDS_CATEGORIAS } from './categorias.ts';
import { exemplos } from './prestadores-exemplo.ts';

// Vitrine de prestadores. Só entra no site quem AUTORIZOU por escrito (WhatsApp vale):
// guarde o print e ponha a data em `consentimento_em`. Sem data, o card não pode ficar 'ativo'
// e o build quebra. Cards 'pendente' aparecem só no `astro dev`, marcados como rascunho.
// Fotos em public/prestadores/<slug>/ (webp ~800 px), enviadas pelo próprio prestador.
// Nunca escrever aqui de onde veio o contato.

const dados = [
	{
		// Maicon autorizou por escrito no WhatsApp em 10/12/2026. Nº 7 da lista da nota 15 (10x no grupo).
		// Instagram: não colocar (pedido do Rodrigo). Telefone da lista da nota 15: confirmar.
		slug: 'maicon-matos-gesso',
		nome: 'Maicon Matos Gesso',
		pessoa: 'Maicon Matos',
		categorias: ['gesso'],
		descricao: 'Gesso liso, sancas, barrados e rebaixamento decorado.',
		whatsapp: '5571991286779',
		foto: 'prestadores/maicon-matos-gesso.jpg',
		tags: ['gesseiro', 'sanca', 'barrado', 'rebaixamento', 'gesso liso', 'forro'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		// Tribo Gelada: mesma empresa, dois cards a pedido dela (contatos e faturamento separados).
		// Autorizou por escrito no WhatsApp em 10/12/2026 ("Sim, autorizo!"). Instagram @tribogelada: só no perfil completo.
		slug: 'tribo-gelada-delivery',
		nome: 'Tribo Gelada · Açaí e tapioca',
		categorias: ['comida'],
		descricao: 'Açaí cremoso e tapioca em Salvador, com delivery. Monte o seu do seu jeito: aqui o cacique é você!',
		bairro: 'Salvador',
		whatsapp: '5571993155091',
		foto: 'prestadores/tribo-gelada-delivery.jpg',
		fotoOriginal: 'prestadores/tribo-gelada-delivery-original.jpg',
		tags: ['acai', 'tapioca', 'delivery', 'geladinho', 'sobremesa', 'tribo gelada'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		// Tribo Gelada, card de eventos (contato: Fernanda). Mesma autorização de 10/12/2026.
		slug: 'tribo-gelada-eventos',
		nome: 'Tribo Gelada · Açaí para eventos',
		pessoa: 'Fernanda',
		categorias: ['festas', 'comida'],
		descricao: 'Carrinho de açaí para aniversários, casamentos, noivados, chá de casa nova, chá de bebê e festas, com equipe uniformizada.',
		whatsapp: '5571984242591',
		foto: 'prestadores/tribo-gelada-eventos.jpg',
		fotoOriginal: 'prestadores/tribo-gelada-eventos-original.jpg',
		descricaoLonga:
			'Levamos o melhor açaí da tribo para o seu evento: um carrinho completo para surpreender seus convidados.\n\nTambém realizamos eventos como casamentos, chá de casa nova, aniversários, noivados e festas em geral.\n\nEquipe uniformizada e treinada, copos de açaí personalizados na hora e produtos de qualidade. Consulte a disponibilidade para a sua data!',
		tags: ['acai', 'carrinho de acai', 'casamento', 'aniversario', 'noivado', 'cha de bebe', 'cha de casa nova', 'evento', 'tribo gelada'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		// Thamirez autorizou por escrito no WhatsApp em 10/12/2026. Texto e foto enviados por ela.
		// Veterinária: conferir a regra de publicidade do CRMV (número do registro no anúncio?) antes de ativar.
		slug: 'thamirez-amorim',
		nome: 'Thamirez Amorim · Veterinária a domicílio',
		pessoa: 'Thamirez Amorim',
		categorias: ['veterinaria'],
		descricao: 'Veterinária a domicílio para cães e gatos: consultas, vacinas, testes rápidos, microchip, atestados de saúde e viagem e coleta de exames.',
		whatsapp: '5571997297251',
		foto: 'prestadores/thamirez-amorim.jpg',
		fotoOriginal: 'prestadores/thamirez-amorim-original.jpg',
		descricaoLonga:
			[
				'*Thamirez Amorim | Médica Veterinária à Domicílio*',
				'',
				'Ofereço atendimento veterinário domiciliar para cães e gatos, proporcionando cuidado, conforto e praticidade aos tutores e seus animais. Realizo consultas clínicas, vacinação, testes rápidos, microchipagem, emissão de atestados de saúde e viagem, curativos e coleta de exames laboratoriais. Meu objetivo é oferecer um atendimento individualizado, com atenção às necessidades de cada paciente, promovendo saúde, prevenção e bem-estar em todas as fases da vida.',
				'',
				'*Agendamentos e informações:*',
				'📲 WhatsApp: (71) 99729-7251',
				'🌐 Instagram: @vet.thamirez',
			].join('\n'),
		tags: ['medica veterinaria', 'atendimento domiciliar', 'consulta em casa', 'curativo', 'exames', 'atestado de viagem'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		// Wesley respondeu "MANDA BALA" ao pedido de autorização no WhatsApp em 10/12/2026.
		// Texto e foto enviados por ele em 10/12/2026 (foto gerada com IA, escolhida por ele).
		slug: 'ibw-tecnologia',
		nome: 'IBW Tecnologia',
		pessoa: 'Wesley',
		categorias: ['informatica'],
		descricao: 'Assistência técnica e loja de informática: conserto de notebook e PC, placa-mãe, upgrade de SSD e memória, e notebooks com garantia.',
		bairro: 'Lauro de Freitas e região metropolitana de Salvador',
		whatsapp: '5571987465932',
		foto: 'prestadores/ibw-tecnologia.jpg',
		fotoOriginal: 'prestadores/ibw-tecnologia-original.jpg',
		descricaoLonga:
			'Somos uma assistência técnica e loja de informática especializada em computadores e notebooks em Lauro de Freitas – BA. Realizamos venda de notebooks novos e seminovos revisados com garantia, além de consultoria de compra, manutenção, diagnóstico e reparo avançado de placa-mãe, placa de vídeo e carcaça. Também oferecemos upgrades de SSD e memória RAM, formatação e recuperação de arquivos. Cada máquina passa por análise técnica rigorosa em bancada e testes de estabilidade antes da entrega. Contamos com laboratório completo para garantir soluções seguras e eficientes.\n\n📍 Atendimento em Lauro de Freitas e região metropolitana de Salvador.\n📞 Solicite seu orçamento ou cotação.',
		tags: ['ibw', 'loja de informatica', 'notebook novo', 'consultoria de compra', 'carcaca'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		slug: 'rodrigo-soares',
		nome: 'Rodrigo Soares',
		categorias: ['sites'],
		descricao: 'Fiz este site. Faço sites, landing pages e sistemas para o seu negócio.',
		whatsapp: '5571987784959',
		foto: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&h=900&q=75',
		tags: ['fez este site'],
		status: 'ativo',
		consentimento_em: '2026-12-09',
		plano: 'gratis',
	},
	{
		// Viviane autorizou por escrito em 10/12/2026, 08:42 ("Autorizo sim"), do número 71 99301-2737.
		// O contato começou pelo noivo (71 98875-3159). WhatsApp do card: o dela, de vendas (confirmado em 10/12). Título e texto enviados por ela.
		slug: 'viviane-santos',
		nome: 'Batataê!',
		pessoa: 'Viviane Santos',
		categorias: ['comida'],
		descricao: 'Batatas recheadas cremosas e caprichadas, sobremesas variadas e brigadeiros gourmet. Faça sua encomenda!',
		// Como ela escreveu no WhatsApp: *negrito* vira negrito no balão, e as quebras de linha são mantidas.
		descricaoLonga: [
			'🥔 *Sabor, cremosidade e muito recheio!* ❤️',
			'',
			'Batatas recheadas preparadas com ingredientes selecionados, muito capricho e aquele sabor que conquista na primeira garfada!',
			'',
			'E para adoçar seu dia, também temos sobremesas variadas e brigadeiros gourmet. 🍫🍓',
			'',
			'*Qualidade, sabor e carinho em cada pedido. Faça já sua encomenda!* 😋',
		].join('\n'),
		whatsapp: '5571993012737',
		foto: 'prestadores/viviane-santos.jpg',
		tags: ['batatae', 'batata recheada', 'batata no pote', 'brigadeiro', 'brigadeiro gourmet', 'doces', 'lanche', 'sobremesas', 'encomenda', 'viviane santos'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp em 09/12/2026, 22:01 ("Eu Martim dias autorizo..."). Foto de capa enviada por ele.
		slug: 'martim-dias',
		nome: 'Martim Dias · Gesso Designer',
		pessoa: 'Martim Dias',
		categorias: ['gesso', 'eletrica', 'pintura'],
		descricao: 'Gesso liso, sanca e decoração de teto, perfil de LED, automação residencial, elétrica e pintura.',
		whatsapp: '5571993451901',
		foto: 'prestadores/martim-dias.jpg',
		fotoOriginal: 'prestadores/martim-dias-original.jpg',
		tags: ['transformando ambientes', 'gesseiro', 'casa inteligente', 'alexa', 'iluminacao'],
		status: 'ativo',
		consentimento_em: '2026-12-09',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp ("Autorizado 100%"). Foto de capa enviada por ela (10/12), recortada em quadrado.
		// Engenharia: conferir o registro no CREA-BA antes de oferecer perfil completo ou selo.
		slug: 'vistoria-imovel-novo',
		nome: 'Vistoria de Imóvel Novo e Acompanhamento de Reformas',
		categorias: ['vistoria', 'engenharia'],
		descricao: 'Engenharia civil: vistoria antes de receber as chaves, com fotos e relatório técnico, e acompanhamento de pequenas reformas.',
		// Texto completo enviado pelo prestador (aparece no balão "ler mais").
		descricaoLonga:
			'Atuação em Engenharia Civil com foco em vistorias técnicas de imóveis novos e acompanhamento de pequenas reformas residenciais. As vistorias contemplam a inspeção detalhada dos ambientes visando identificar falhas construtivas, vícios aparentes e inconformidades antes do recebimento das chaves. O serviço inclui registro fotográfico das ocorrências e elaboração de relatório técnico. Também realizo acompanhamento de pequenas reformas, com orientação técnica, fiscalização da execução e verificação da qualidade dos serviços.',
		whatsapp: '5571988472724',
		foto: 'prestadores/vistoria-imovel-novo.jpg',
		fotoOriginal: 'prestadores/vistoria-imovel-novo-original.jpg',
		tags: ['vistoria de entrega', 'falhas construtivas', 'vicios aparentes', 'recebimento do imovel'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
];

const servico = z.object({ titulo: z.string().min(1), texto: z.string().min(1) });

const prestadorSchema = z
	.object({
		slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug: minúsculas, números e hífen'),
		nome: z.string().min(2),
		// Nome de quem atende, quando o card usa o nome do serviço/negócio. Vai na saudação do WhatsApp.
		pessoa: z.string().optional(),
		categorias: z.array(z.enum(IDS_CATEGORIAS)).min(1),
		descricao: z.string().min(5).max(140, 'descrição do card: uma linha (até 140 caracteres)'),
		bairro: z.string().optional(),
		whatsapp: z.string().regex(/^55\d{10,11}$/, 'whatsapp: só dígitos, começando com 55'),
		foto: z.string().optional(),
		// Foto inteira, sem o recorte quadrado do card: aparece ao tocar na foto (balão). Sem ela, usa `foto`.
		fotoOriginal: z.string().optional(),
		tags: z.array(z.string()).default([]),
		// 'exemplo' = card fictício de teste: só existe no `astro dev`, nunca no site publicado.
		status: z.enum(['pendente', 'ativo', 'exemplo']),
		consentimento_em: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use AAAA-MM-DD').nullable(),
		plano: z.enum(['gratis', 'pagina']),
		// Só para quem tem página completa (plano 'pagina'):
		instagram: z.string().optional(),
		linkedin: z.url().optional(),
		site: z.url().optional(),
		descricaoLonga: z.string().optional(),
		servicos: z.array(servico).optional(),
		fotos: z.array(z.string()).optional(),
		atendimento: z.string().optional(),
	})
	.refine((p) => p.status !== 'ativo' || p.consentimento_em !== null, {
		message: 'card ativo precisa de consentimento_em (autorização por escrito)',
	})
	.refine((p) => p.plano !== 'pagina' || p.status === 'exemplo' || ((p.servicos?.length ?? 0) > 0 && (p.fotos?.length ?? 0) >= 3 && !!p.atendimento), {
		message: 'página completa precisa de serviços, 3+ fotos e área de atendimento',
	});

export type Prestador = z.infer<typeof prestadorSchema>;

const lista = z
	.array(prestadorSchema)
	.refine((l) => new Set(l.map((p) => p.slug)).size === l.length, { message: 'slug repetido' })
	.parse(dados);

/** Todos, inclusive pendentes. Use `prestadoresVisiveis` nas páginas. */
export const prestadores: Prestador[] = lista;

const listaExemplos = z.array(prestadorSchema).parse(exemplos);

/**
 * Ordem alfabética para todos. Página completa NÃO sobe: posição comprada é anúncio (fase 2, nota 14).
 */
const ordenar = (l: Prestador[]) => [...l].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

/**
 * Site publicado: só os ativos (com autorização).
 * `astro dev`: também pendentes e os cards de exemplo; um exemplo com o mesmo slug substitui o real.
 */
/** `astro dev`: cards reais que um exemplo de mesmo slug substitui (para o modo `?reais`). */
export const reaisSubstituidos = (): Prestador[] => {
	const slugsExemplo = new Set(listaExemplos.map((p) => p.slug));
	return lista.filter((p) => p.status === 'ativo' && slugsExemplo.has(p.slug));
};

export const prestadoresVisiveis = (dev: boolean): Prestador[] => {
	if (!dev) return ordenar(lista.filter((p) => p.status === 'ativo'));
	const slugsExemplo = new Set(listaExemplos.map((p) => p.slug));
	return ordenar([...lista.filter((p) => !slugsExemplo.has(p.slug)), ...listaExemplos]);
};
