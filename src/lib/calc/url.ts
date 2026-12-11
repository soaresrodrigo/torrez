import { CATEGORIAS, categoriaPorId } from './categorias.ts';
import { LIMITES } from './edicao.ts';
import { normalizarSelecao, PERDA_PADRAO } from './reforma.ts';
import { ehPadrao, LADOS, normalizarRevestimento } from './revestimentos.ts';
import type { Lado, Revestimento } from './revestimentos.ts';
import { EXTRAS_ID } from './servicos.ts';
import type { Categoria, Comodo, Planta, Selecao } from './tipos.ts';

export interface EstadoCalculadora {
	/** planta invertida (imagem no espelho), comum em apartamentos vizinhos de porta */
	espelhada: boolean;
	selecao: Selecao;
	perda: number;
	/** planta editada pela pessoa; ausente = planta padrão */
	planta?: Planta;
	/** revestimentos de parede por cômodo; ausente = 1 revestimento nas 4 paredes */
	revestimentos?: Record<string, Revestimento[]>;
}

// ---------- revestimentos no link ----------
// Um parâmetro `r-<cômodo>` por cômodo com configuração própria; revestimentos separados por vírgula,
// campos por til: forma~lados~perda%~comprimento~altura. Ex.: `r-coz=p~nso,f~l~15~1.8~0.45`.
// Os ids de cômodo não têm hífen, então `r-…` nunca colide com um cômodo.

function codificarRevestimentos(lista: Revestimento[]): string {
	return lista
		.map((r) =>
			[
				r.forma === 'faixa' ? 'f' : 'p',
				r.lados.join(''),
				r.perda === undefined ? '' : String(Math.round(r.perda * 100)),
				r.forma === 'faixa' ? String(r.comprimento ?? '') : '',
				r.forma === 'faixa' ? String(r.altura ?? '') : '',
			]
				.join('~')
				.replace(/~+$/, ''),
		)
		.join(',');
}

function decodificarRevestimentos(texto: string, comodo: Comodo): Revestimento[] {
	const lista: Revestimento[] = [];
	for (const parte of texto.split(',').slice(0, 6)) {
		const [f, lados, perda, comp, alt] = parte.split('~');
		const r = normalizarRevestimento(
			{
				forma: f === 'f' ? 'faixa' : f === 'p' ? 'paredes' : undefined,
				lados: [...(lados ?? '')].filter((l): l is Lado => (LADOS as string[]).includes(l)),
				perda: perda ? Number(perda) / 100 : undefined,
				comprimento: comp ? Number(comp) : undefined,
				altura: alt ? Number(alt) : undefined,
			},
			comodo,
		);
		if (r) lista.push(r);
	}
	return lista;
}

const r2 = (v: number) => Math.round(v * 100) / 100;
const ID_VALIDO = /^[a-z0-9]{1,8}$/;
const RESERVADOS = new Set(['p', 'pd', 'perda', 'espelhada', EXTRAS_ID]);

/** Campos que definem a forma da planta (o que vai no link). */
const assinatura = (c: Comodo) => [c.id, c.categoria, r2(c.x), r2(c.y), r2(c.largura), r2(c.comprimento), c.nome];

/** A planta editada difere da padrão em algo que vai no link? */
export function plantaMudou(padrao: Planta, planta: Planta): boolean {
	if (r2(padrao.peDireito) !== r2(planta.peDireito)) return true;
	return JSON.stringify(padrao.comodos.map(assinatura)) !== JSON.stringify(planta.comodos.map(assinatura));
}

/** `id~categoria~x~y~largura~comprimento~nome` por cômodo, separados por `;`. */
function codificarComodos(planta: Planta): string {
	return planta.comodos.map((c) => assinatura(c).join('~')).join(';');
}

function decodificarComodos(padrao: Planta, texto: string): Comodo[] | undefined {
	const comodos: Comodo[] = [];
	const ids = new Set<string>();
	for (const parte of texto.split(';')) {
		const [id, cat, xs, ys, ls, cs, ...resto] = parte.split('~');
		const nome = resto.join('~').replace(/\s+/g, ' ').trim().slice(0, LIMITES.nome.max);
		const [x, y, largura, comprimento] = [xs, ys, ls, cs].map(Number);
		const lado = (v: number) => Number.isFinite(v) && v >= LIMITES.lado.min && v <= LIMITES.lado.max;
		if (
			!id || !ID_VALIDO.test(id) || RESERVADOS.has(id) || ids.has(id) ||
			!CATEGORIAS.some((c) => c.id === cat) ||
			!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 100 || Math.abs(y) > 100 ||
			!lado(largura) || !lado(comprimento) || !nome
		) {
			continue;
		}
		ids.add(id);
		const categoria = cat as Categoria;
		// Cômodo da planta padrão com a mesma categoria mantém portas e janelas dela.
		const original = padrao.comodos.find((c) => c.id === id && c.categoria === categoria);
		const def = categoriaPorId(categoria);
		comodos.push({
			id,
			nome,
			categoria,
			x: r2(x),
			y: r2(y),
			largura: r2(largura),
			comprimento: r2(comprimento),
			tipo: def.tipo,
			portas: original?.portas ?? def.portas,
			janelas: original?.janelas ?? def.janelas,
			ladoAberto: original?.ladoAberto ?? 0,
		});
		if (comodos.length >= LIMITES.comodos.max) break;
	}
	return comodos.length ? comodos : undefined;
}

/**
 * Estado → query string. Um parâmetro por cômodo com os serviços separados por vírgula:
 * `?espelhada=1&sala=piso,pintura-parede&q1=piso&perda=15&p=…&pd=2.8`.
 * Planta normal, perda padrão e planta padrão ficam de fora para o link sair curto.
 */
export function serializarEstado(padrao: Planta, estado: EstadoCalculadora): string {
	const planta = estado.planta ?? padrao;
	const params = new URLSearchParams();
	if (estado.espelhada) params.set('espelhada', '1');
	const selecao = normalizarSelecao(planta, estado.selecao);
	for (const chave of [...planta.comodos.map((c) => c.id), EXTRAS_ID]) {
		const ids = selecao[chave];
		if (ids?.length) params.set(chave, ids.join(','));
	}
	for (const c of planta.comodos) {
		const lista = estado.revestimentos?.[c.id];
		if (selecao[c.id]?.includes('revestimento-parede') && lista?.length && !ehPadrao(lista)) {
			params.set(`r-${c.id}`, codificarRevestimentos(lista));
		}
	}
	const pct = Math.round(estado.perda * 100);
	if (pct !== Math.round(PERDA_PADRAO * 100)) params.set('perda', String(pct));
	if (estado.planta && plantaMudou(padrao, planta)) {
		const formaMudou = JSON.stringify(padrao.comodos.map(assinatura)) !== JSON.stringify(planta.comodos.map(assinatura));
		if (formaMudou) params.set('p', codificarComodos(planta));
		if (r2(planta.peDireito) !== r2(padrao.peDireito)) params.set('pd', String(r2(planta.peDireito)));
	}
	// Vírgula, ponto e vírgula, til e dois-pontos são seguros na query e ficam mais legíveis.
	return params.toString().replaceAll('%2C', ',').replaceAll('%3B', ';').replaceAll('%7E', '~');
}

export function lerEstado(padrao: Planta, query: string): EstadoCalculadora {
	const params = new URLSearchParams(query);

	let planta: Planta = padrao;
	const comodos = params.has('p') ? decodificarComodos(padrao, params.get('p')!) : undefined;
	if (comodos) planta = { ...planta, comodos };
	const pd = Number(params.get('pd'));
	if (params.has('pd') && Number.isFinite(pd) && pd >= LIMITES.peDireito.min && pd <= LIMITES.peDireito.max) {
		planta = { ...planta, peDireito: r2(pd) };
	}

	const selecao: Selecao = {};
	for (const chave of [...planta.comodos.map((c) => c.id), EXTRAS_ID]) {
		const valor = params.get(chave);
		if (valor) selecao[chave] = valor.split(',').filter(Boolean);
	}
	const pct = Number(params.get('perda'));
	const perda = Number.isFinite(pct) && pct >= 0 && pct <= 50 && params.has('perda') ? pct / 100 : PERDA_PADRAO;

	const estado: EstadoCalculadora = {
		espelhada: params.get('espelhada') === '1',
		selecao: normalizarSelecao(planta, selecao),
		perda,
	};
	const revestimentos: Record<string, Revestimento[]> = {};
	for (const c of planta.comodos) {
		const texto = params.get(`r-${c.id}`);
		if (!texto || !estado.selecao[c.id]?.includes('revestimento-parede')) continue;
		const lista = decodificarRevestimentos(texto, c);
		if (lista.length) revestimentos[c.id] = lista;
	}
	if (Object.keys(revestimentos).length) estado.revestimentos = revestimentos;
	if (plantaMudou(padrao, planta)) estado.planta = planta;
	return estado;
}
