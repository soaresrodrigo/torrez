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
];

const servico = z.object({ titulo: z.string().min(1), texto: z.string().min(1) });

const prestadorSchema = z
	.object({
		slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug: minúsculas, números e hífen'),
		nome: z.string().min(2),
		categorias: z.array(z.enum(IDS_CATEGORIAS)).min(1),
		descricao: z.string().min(5).max(140, 'descrição do card: uma linha (até 140 caracteres)'),
		bairro: z.string().optional(),
		whatsapp: z.string().regex(/^55\d{10,11}$/, 'whatsapp: só dígitos, começando com 55'),
		foto: z.string().optional(),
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
export const prestadoresVisiveis = (dev: boolean): Prestador[] => {
	if (!dev) return ordenar(lista.filter((p) => p.status === 'ativo'));
	const slugsExemplo = new Set(listaExemplos.map((p) => p.slug));
	return ordenar([...lista.filter((p) => !slugsExemplo.has(p.slug)), ...listaExemplos]);
};
