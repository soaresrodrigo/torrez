import { arred } from '../calc/medidas.ts';
import {
	comprimentoLado,
	LADOS,
	partesRevestimento,
	perdaDe,
	type Lado,
	type Revestimento,
} from '../calc/revestimentos.ts';
import type { Comodo, Planta } from '../calc/tipos.ts';

// Painel "Revestimentos de parede" que aparece no slide do cômodo quando o serviço está marcado.
// Só HTML: o estado e os eventos ficam em src/scripts/calculadora.ts (atributos data-rv-*).

export const MAX_REVESTIMENTOS = 6;

const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const pct = (f: number) => Math.round(f * 100);

type LadoTela = 'cima' | 'direita' | 'baixo' | 'esquerda';

/** Lado do cômodo como a pessoa vê no desenho (com a planta espelhada, direita e esquerda trocam). */
function ladoNaTela(lado: Lado, espelhada: boolean): LadoTela {
	if (lado === 'n') return 'cima';
	if (lado === 's') return 'baixo';
	const direita = lado === 'l' ? !espelhada : espelhada;
	return direita ? 'direita' : 'esquerda';
}
const SETA: Record<LadoTela, string> = { cima: '↑', direita: '→', baixo: '↓', esquerda: '←' };
const NOME: Record<LadoTela, string> = { cima: 'Cima', direita: 'Direita', baixo: 'Baixo', esquerda: 'Esquerda' };
/** Ordem dos botões na tela: cima, direita, baixo, esquerda. */
const ordemTela = (espelhada: boolean): Lado[] => (espelhada ? ['n', 'o', 's', 'l'] : ['n', 'l', 's', 'o']);

/** Desenho pequeno do cômodo com as paredes cobertas em destaque (faixa em âmbar). */
function miniatura(comodo: Comodo, r: Revestimento, espelhada: boolean): string {
	const max = 56;
	const k = max / Math.max(comodo.largura, comodo.comprimento);
	const w = Math.max(18, comodo.largura * k);
	const h = Math.max(18, comodo.comprimento * k);
	const p = 4;
	const linhas: Record<LadoTela, [number, number, number, number]> = {
		cima: [p, p, p + w, p],
		direita: [p + w, p, p + w, p + h],
		baixo: [p, p + h, p + w, p + h],
		esquerda: [p, p, p, p + h],
	};
	const tracos = LADOS.map((l) => {
		const [x1, y1, x2, y2] = linhas[ladoNaTela(l, espelhada)];
		const ativo = r.lados.includes(l);
		const cor = !ativo ? '#cbd5e1' : r.forma === 'faixa' ? '#d97706' : '#0d9488';
		return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${cor}" stroke-width="${ativo ? 4 : 2}" stroke-linecap="round" />`;
	}).join('');
	return `<svg width="${w + 2 * p}" height="${h + 2 * p}" viewBox="0 0 ${w + 2 * p} ${h + 2 * p}" class="shrink-0" aria-hidden="true">${tracos}</svg>`;
}

const classeCampo =
	'mt-0.5 block min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200';
const classeRotulo = 'block text-xs font-medium text-slate-600';

function htmlUm(comodo: Comodo, r: Revestimento, i: number, total: number, espelhada: boolean, area: number, comprar: number): string {
	const remover =
		total > 1
			? // Mesmo desenho do botão "Editar planta" (borda redonda, ícone cinza), só com o ícone; vermelho no hover.
				`<button type="button" data-rv-acao="remover" data-rv-i="${i}" title="Remover" class="aperta grid size-9 place-items-center rounded-full border border-slate-200 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" aria-label="Remover revestimento ${i + 1}">` +
				'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/></svg></button>'
			: '';
	const botaoForma = (forma: Revestimento['forma'], rotulo: string) =>
		`<button type="button" data-rv-acao="forma" data-rv-i="${i}" data-valor="${forma}" aria-pressed="${r.forma === forma}" ` +
		`class="min-h-9 rounded-md px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 aria-pressed:bg-teal-600 aria-pressed:text-white aria-pressed:hover:bg-teal-600">${rotulo}</button>`;

	const campoPerda =
		`<label class="${classeRotulo}">Perda %<input type="number" inputmode="numeric" min="0" max="50" step="1" value="${pct(perdaDe(r))}" ` +
		`data-rv-campo="perda" data-rv-i="${i}" class="${classeCampo} tabular-nums" /></label>`;

	let onde: string;
	if (r.forma === 'paredes') {
		const botoes = ordemTela(espelhada)
			.map((l) => {
				const t = ladoNaTela(l, espelhada);
				const on = r.lados.includes(l);
				const m = fmt.format(comprimentoLado(comodo, l));
				return (
					`<button type="button" data-rv-acao="lado" data-rv-i="${i}" data-valor="${l}" aria-pressed="${on}" ` +
					`aria-label="Parede de ${NOME[t].toLowerCase()}, ${m} m" ` +
					`class="flex min-h-9 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 text-xs tabular-nums text-slate-500 hover:bg-slate-50 aria-pressed:border-teal-600 aria-pressed:bg-teal-50 aria-pressed:font-semibold aria-pressed:text-teal-800">` +
					`<span aria-hidden="true">${SETA[t]}</span>${m} m</button>`
				);
			})
			.join('');
		onde =
			`<p class="${classeRotulo} mt-3">Quais paredes?</p>` +
			`<div class="mt-1 flex flex-wrap items-center gap-3">${miniatura(comodo, r, espelhada)}` +
			`<div class="grid min-w-0 flex-1 grid-cols-2 gap-1.5">${botoes}</div>` +
			`<div class="w-full sm:w-20 sm:shrink-0">${campoPerda}</div></div>`;
	} else {
		const lado = r.lados[0];
		const opcoesLado = ordemTela(espelhada)
			.map((l) => {
				const t = ladoNaTela(l, espelhada);
				return `<option value="${l}"${l === lado ? ' selected' : ''}>${SETA[t]} ${NOME[t]} (${fmt.format(comprimentoLado(comodo, l))} m)</option>`;
			})
			.join('');
		onde =
			`<div class="mt-3 flex items-end gap-3">${miniatura(comodo, r, espelhada)}` +
			`<div class="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-[minmax(9rem,1.6fr)_1fr_1fr_4.5rem]">` +
			`<label class="${classeRotulo} col-span-2 sm:col-span-1">Parede<select data-rv-campo="lado" data-rv-i="${i}" class="${classeCampo}">${opcoesLado}</select></label>` +
			`<label class="${classeRotulo}">Compr. (m)<input type="number" inputmode="decimal" min="0.1" step="0.05" max="${comprimentoLado(comodo, lado)}" value="${r.comprimento ?? ''}" data-rv-campo="comprimento" data-rv-i="${i}" class="${classeCampo} tabular-nums" /></label>` +
			`<label class="${classeRotulo}">Altura (m)<input type="number" inputmode="decimal" min="0.05" step="0.05" max="5" value="${r.altura ?? ''}" data-rv-campo="altura" data-rv-i="${i}" class="${classeCampo} tabular-nums" /></label>` +
			`${campoPerda.replace(`class="${classeRotulo}"`, `class="${classeRotulo} col-span-2 sm:col-span-1"`)}` +
			`</div></div>`;
	}

	return (
		`<div class="rounded-xl border border-slate-200 bg-white p-3">` +
		`<div class="flex items-center justify-between gap-2"><p class="text-sm font-semibold text-slate-900">Revestimento ${i + 1}</p>${remover}</div>` +
		`<div class="mt-2 inline-flex rounded-lg border border-slate-200 p-0.5" role="group" aria-label="Onde vai o revestimento ${i + 1}">` +
		botaoForma('paredes', 'Paredes inteiras') +
		botaoForma('faixa', 'Faixa (filete)') +
		`</div>${onde}` +
		`<p class="mt-2 text-xs tabular-nums text-slate-600">${fmt.format(area)} m² · <strong class="font-semibold text-slate-800">comprar ${fmt.format(comprar)} m²</strong></p>` +
		`</div>`
	);
}

/** Painel completo de um cômodo. */
export function htmlRevestimentos(comodo: Comodo, planta: Planta, lista: Revestimento[], espelhada: boolean): string {
	const partes = partesRevestimento(comodo, planta, lista);
	const cards = lista.map((r, i) => htmlUm(comodo, r, i, lista.length, espelhada, partes[i].quantidade, partes[i].comPerda)).join('');
	const total = arred(partes.reduce((s, p) => s + p.comPerda, 0));
	const adicionar =
		lista.length < MAX_REVESTIMENTOS
			? `<button type="button" data-rv-acao="adicionar" class="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-teal-300 bg-white/60 text-sm font-medium text-teal-800 hover:bg-teal-50">` +
				'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg>' +
				'Adicionar outro revestimento (ex.: filete sobre a pia)</button>'
			: '';
	return (
		`<div class="mt-3 space-y-2 rounded-2xl border border-teal-100 bg-teal-50/50 p-3">` +
		`<div class="flex items-baseline justify-between gap-2"><p class="text-sm font-semibold text-teal-900">Revestimentos de parede</p>` +
		`<p class="text-xs tabular-nums text-teal-800">comprar ${fmt.format(total)} m² no total</p></div>` +
		cards +
		adicionar +
		`<p class="text-[11px] leading-snug text-slate-500">Peça pequena (tijolinho, pastilha) e paginação diagonal, espinha ou escama perdem mais: ` +
		`aumente a perda. Para peça pequena e porcelanato grande, prefira quem já trabalha com esse tipo. ` +
		`Portas e janelas são descontadas na proporção das paredes marcadas, e a faixa sai da área da parede onde fica.</p>` +
		`</div>`
	);
}
