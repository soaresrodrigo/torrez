// Liga o formulário da calculadora às funções puras de src/lib/calc.
import {
	adicionarComodo,
	aplicarPacote,
	ehPadrao,
	faixaPadrao,
	normalizarRevestimento,
	revestimentoPadrao,
	calcularReforma,
	definirPeDireito,
	layoutPlanta,
	lerEstado,
	medidasComodo,
	moverComodo,
	normalizarSelecao,
	PACOTES,
	plantaMudou,
	redimensionarComodo,
	removerComodo,
	renomearComodo,
	EXTRAS_ID,
	SERVICOS,
	serializarEstado,
	sobreposicoes,
} from '../lib/calc/index.ts';
import type {
	Categoria,
	EstadoCalculadora,
	FaixaPreco,
	ItemQuantidade,
	Pacote,
	PassoObra,
	Planta,
	PrecoReferencia,
	RegraCondominio,
	ResultadoReforma,
	Revestimento,
	Selecao,
} from '../lib/calc/index.ts';
import { marcarLink } from '../lib/origem.ts';
import { htmlRevestimentos, MAX_REVESTIMENTOS } from '../lib/ui/revestimentos.ts';
import { htmlLinhasMedidas, htmlPontos, htmlSlides } from '../lib/ui/paineis.ts';
import { ESCALA, svgPlanta } from '../lib/ui/planta-svg.ts';
import type { Moldura } from '../lib/ui/planta-svg.ts';

const dados = JSON.parse(document.getElementById('dados-reforma')!.textContent!) as {
	planta: Planta;
	precos: PrecoReferencia[];
	regras: RegraCondominio[];
};
const plantaPadrao = dados.planta;
/** Planta em uso (a padrão ou a editada pela pessoa): entra na conta, no desenho e nos slides. */
let planta: Planta = plantaPadrao;
/** Revestimentos de parede por cômodo (fica guardado mesmo se a pessoa desmarcar e marcar de novo). */
let revestimentos: Record<string, Revestimento[]> = {};

const form = document.querySelector<HTMLFormElement>('#calc')!;
const saida = document.querySelector<HTMLOutputElement>('#resultado')!;
const previa = document.querySelector<HTMLElement>('#previa-valor')!;
const sequencia = document.querySelector<HTMLElement>('#sequencia')!;
const condominioQtd = document.querySelector<HTMLElement>('#condominio-qtd')!;
const condominioLista = document.querySelector<HTMLElement>('#condominio-lista')!;

// Janelas de apoio do resultado (condomínio, como calculamos): abrem pelo botão, fecham no "Entendi" ou tocando fora.
document.addEventListener('click', (e) => {
	const botao = (e.target as Element).closest<HTMLElement>('[data-abrir-dialogo]');
	if (botao) document.querySelector<HTMLDialogElement>(`#${botao.dataset.abrirDialogo}`)?.showModal();
});
for (const janela of document.querySelectorAll<HTMLDialogElement>('dialog.janela')) {
	janela.addEventListener('click', (e) => {
		if (e.target === janela) janela.close();
	});
}
const botaoCompartilhar = document.querySelector<HTMLButtonElement>('#compartilhar')!;
const desenho = document.querySelector<HTMLElement>('#planta-desenho')!;
const legenda = document.querySelector<HTMLElement>('#planta-legenda')!;
const legendaPadrao = legenda.textContent!.trim();
const classeSvg = desenho.querySelector('svg')!.getAttribute('class')!.replace('planta-svg', '').trim();
const slides = document.querySelector<HTMLElement>('#slides')!;
const pontosEl = document.querySelector<HTMLElement>('#pontos')!;
const contador = document.querySelector<HTMLElement>('#contador')!;
const MAX_PONTOS = 8;

const num = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

const esc = (s: string) =>
	s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Reinicia uma animação de CSS no elemento (remove a classe, força o reflow, põe de novo). */
function animar(el: Element | undefined, classe: string) {
	if (!el) return;
	el.classList.remove('anima-direita', 'anima-esquerda', 'anima-pulso', classe);
	void (el as HTMLElement).offsetWidth;
	el.classList.add(classe);
}

const faixa = (min: number, max: number) => (min === max ? reais.format(min) : `${reais.format(min)} a ${reais.format(max)}`);
const paineis = () => [...slides.querySelectorAll<HTMLFieldSetElement>('[data-painel]')];
// Um slide por cômodo e o último para os extras do apartamento inteiro.
const slideIds = () => [...planta.comodos.map((c) => c.id), EXTRAS_ID];
const pontos = () => [...pontosEl.querySelectorAll<HTMLButtonElement>('[data-ir]')];

// ---------- form ↔ estado ----------

function lerSelecao(): Selecao {
	const fd = new FormData(form);
	const selecao: Selecao = {};
	for (const id of slideIds()) {
		const ids = fd.getAll(id).map(String);
		if (ids.length) selecao[id] = ids;
	}
	return selecao;
}

function lerForm(): EstadoCalculadora {
	const fd = new FormData(form);
	const pct = Number(fd.get('perda'));
	const estado: EstadoCalculadora = {
		espelhada: fd.get('espelhada') === '1',
		selecao: lerSelecao(),
		perda: Number.isFinite(pct) && pct >= 0 && pct <= 50 ? pct / 100 : 0.1,
	};
	// Só vão para o estado (e o link) os cômodos com o serviço marcado e configuração própria.
	const usados: Record<string, Revestimento[]> = {};
	for (const [id, lista] of Object.entries(revestimentos)) {
		if (estado.selecao[id]?.includes('revestimento-parede') && !ehPadrao(lista)) usados[id] = lista;
	}
	if (Object.keys(usados).length) estado.revestimentos = usados;
	if (plantaMudou(plantaPadrao, planta)) estado.planta = planta;
	return estado;
}

function marcarSelecao(selecao: Selecao) {
	for (const input of slides.querySelectorAll<HTMLInputElement>('input[type=checkbox]')) {
		input.checked = selecao[input.name]?.includes(input.value) ?? false;
	}
}

function escreverForm(estado: EstadoCalculadora) {
	revestimentos = structuredClone(estado.revestimentos ?? {});
	definirPlanta(estado.planta ?? plantaPadrao, { linhas: true, selecao: {} });
	marcarSelecao(estado.selecao);
	form.querySelector<HTMLInputElement>('input[name=espelhada]')!.checked = estado.espelhada;
	form.querySelector<HTMLInputElement>('input[name=perda]')!.value = String(Math.round(estado.perda * 100));
}

/**
 * Troca a planta em uso: refaz os slides (mantendo o que estava marcado) e,
 * se pedido, as linhas do modal. Durante a digitação/arraste as linhas não são
 * refeitas, para não tirar o foco do campo; só as áreas e os valores mudam.
 */
function definirPlanta(nova: Planta, opcoes: { linhas?: boolean; selecao?: Selecao } = {}) {
	const selecao = opcoes.selecao ?? lerSelecao();
	const idAtivo = paineis()[ativo]?.dataset.painel;
	planta = nova;
	const i = idAtivo ? slideIds().indexOf(idAtivo) : -1;
	ativo = i >= 0 ? i : Math.min(ativo, slideIds().length - 1);
	slides.innerHTML = htmlSlides(planta, ativo);
	pontosEl.innerHTML = htmlPontos(planta);
	marcarSelecao(selecao);
	if (opcoes.linhas) linhas.innerHTML = htmlLinhasMedidas(planta);
	else atualizarLinhas();
}

// ---------- planta ----------

let desenhoAtual = '';

/** Redesenha a planta só quando ela ou o espelhamento mudam. */
function desenharPlanta(espelhada: boolean) {
	const chave = JSON.stringify([planta.comodos, espelhada]);
	if (chave === desenhoAtual) return;
	desenhoAtual = chave;
	desenho.innerHTML = svgPlanta(planta, { espelhada, classe: classeSvg });
	const piso = planta.comodos.reduce((t, c) => t + medidasComodo(c, planta).piso, 0);
	legenda.textContent = plantaMudou(plantaPadrao, planta)
		? `Planta editada por você · ${num.format(piso)} m² de piso`
		: legendaPadrao;
}

function marcarPlanta(selecao: Selecao) {
	for (const path of desenho.querySelectorAll<SVGPathElement>('[data-comodo]')) {
		path.dataset.marcado = String(Boolean(selecao[path.dataset.comodo!]?.length));
	}
	pontos().forEach((p, i) => {
		const marcado = Boolean(selecao[slideIds()[i]]?.length);
		p.firstElementChild!.classList.toggle('bg-teal-500', marcado);
	});
}

// ---------- slides (um cômodo por vez) ----------

let ativo = 0;

function irPara(indice: number, foco = false) {
	const total = slideIds().length;
	const anterior = ativo;
	ativo = (indice + total) % total;
	marcarAtivo();
	if (ativo !== anterior) animar(paineis()[ativo], indice > anterior ? 'anima-direita' : 'anima-esquerda');
	if (foco) paineis()[ativo]?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
}

function marcarAtivo() {
	const id = slideIds()[ativo];
	paineis().forEach((p, i) => p.classList.toggle('hidden', i !== ativo));
	for (const path of desenho.querySelectorAll<SVGPathElement>('[data-comodo]')) {
		path.setAttribute('aria-pressed', String(path.dataset.comodo === id));
	}
	const muitos = slideIds().length > MAX_PONTOS;
	pontosEl.classList.toggle('hidden', muitos);
	contador.classList.toggle('hidden', !muitos);
	contador.textContent = `${ativo + 1}/${slideIds().length}`;
	pontos().forEach((p, i) => {
		p.setAttribute('aria-selected', String(i === ativo));
		p.firstElementChild!.classList.toggle('ring-2', i === ativo);
		p.firstElementChild!.classList.toggle('ring-teal-700', i === ativo);
	});
}

// Arrastar o dedo para o lado troca de cômodo.
let inicioX: number | null = null;
slides.addEventListener('pointerdown', (e) => {
	if (e.pointerType !== 'mouse') inicioX = e.clientX;
});
slides.addEventListener('pointerup', (e) => {
	if (inicioX === null) return;
	const dx = e.clientX - inicioX;
	inicioX = null;
	if (Math.abs(dx) > 50) irPara(ativo + (dx < 0 ? 1 : -1));
});
slides.addEventListener('pointercancel', () => (inicioX = null));

for (const b of document.querySelectorAll<HTMLButtonElement>('[data-slide]')) {
	b.addEventListener('click', () => irPara(ativo + Number(b.dataset.slide)));
}
pontosEl.addEventListener('click', (e) => {
	const b = (e.target as Element).closest<HTMLButtonElement>('[data-ir]');
	if (b) irPara(Number(b.dataset.ir));
});

// Clique/teclado na planta (delegado: o SVG é redesenhado).
const indiceDoAlvo = (alvo: EventTarget | null) => {
	const id = (alvo as Element | null)?.closest<SVGPathElement>('[data-comodo]')?.dataset.comodo;
	return id ? planta.comodos.findIndex((c) => c.id === id) : -1;
};
desenho.addEventListener('click', (e) => {
	const i = indiceDoAlvo(e.target);
	if (i >= 0) irPara(i);
});
desenho.addEventListener('keydown', (e) => {
	const i = indiceDoAlvo(e.target);
	if (i >= 0 && (e.key === 'Enter' || e.key === ' ')) {
		e.preventDefault();
		irPara(i, true);
	}
});

// ---------- modal: editar a planta ----------

const dialogo = document.querySelector<HTMLDialogElement>('#medidas')!;
const formMedidas = document.querySelector<HTMLFormElement>('#form-medidas')!;
const previaMedidas = document.querySelector<HTMLElement>('#medidas-previa')!;
const totalMedidas = document.querySelector<HTMLElement>('#medidas-total')!;
const linhas = document.querySelector<HTMLElement>('#linhas-medidas')!;
const avisoSobreposicao = document.querySelector<HTMLElement>('#aviso-sobreposicao')!;
const botaoAdicionar = document.querySelector<HTMLButtonElement>('#adicionar-comodo')!;
const novaCategoria = document.querySelector<HTMLSelectElement>('#nova-categoria')!;

/** Arraste em andamento na prévia: mover o cômodo ou redimensionar pela alça. */
let arraste:
	| { modo: 'mover' | 'tamanho'; id: string; base: Planta; dx: number; dy: number; moldura: Moldura; x0: number; y0: number; andou: boolean }
	| null = null;
/** Cômodo em destaque na prévia (o último tocado). */
let destaque: string | undefined;

function desenharModal() {
	// A prévia fica sempre sem espelhar: é onde se edita.
	previaMedidas.innerHTML = svgPlanta(planta, {
		interativo: false,
		editavel: true,
		destaque: arraste?.id ?? destaque,
		moldura: arraste?.moldura,
		classe: 'h-auto w-full max-h-[45dvh]',
	});
	const piso = planta.comodos.reduce((t, c) => t + medidasComodo(c, planta).piso, 0);
	totalMedidas.textContent = `${num.format(piso)} m²`;
	const pares = sobreposicoes(planta);
	const nome = (id: string) => planta.comodos.find((c) => c.id === id)?.nome ?? id;
	avisoSobreposicao.classList.toggle('hidden', pares.length === 0);
	avisoSobreposicao.textContent = pares.length
		? `Cômodos sobrepostos: ${pares.map(([a, b]) => `${nome(a)} e ${nome(b)}`).join('; ')}. A área de cada um continua sendo somada.`
		: '';
	botaoAdicionar.disabled = planta.comodos.length >= 20;
}

/** Áreas e valores das linhas sem refazer a tabela (o foco fica onde está). */
function atualizarLinhas() {
	for (const c of planta.comodos) {
		const tr = linhas.querySelector<HTMLTableRowElement>(`[data-linha="${c.id}"]`);
		if (!tr) continue;
		tr.cells[4].textContent = `${num.format(medidasComodo(c, planta).piso)} m²`;
		for (const [nome, valor] of [[`l-${c.id}`, c.largura], [`c-${c.id}`, c.comprimento]] as const) {
			const campo = tr.querySelector<HTMLInputElement>(`[name="${nome}"]`)!;
			if (campo !== document.activeElement) campo.value = String(valor);
		}
	}
	for (const tr of linhas.querySelectorAll<HTMLTableRowElement>('[data-linha]')) {
		tr.classList.toggle('bg-teal-50', tr.dataset.linha === (arraste?.id ?? destaque));
	}
}

function aplicarEdicao(nova: Planta, linhasTambem = false) {
	definirPlanta(nova, { linhas: linhasTambem });
	desenharModal();
	atualizar();
}

formMedidas.addEventListener('input', (e) => {
	const campo = e.target as HTMLInputElement;
	const [prefixo, ...resto] = campo.name.split('-');
	const id = resto.join('-');
	const valor = Number(campo.value.replace(',', '.'));
	if (campo.name === 'pd') return aplicarEdicao(definirPeDireito(planta, valor));
	if (prefixo === 'n') return aplicarEdicao(renomearComodo(planta, id, campo.value));
	const c = planta.comodos.find((x) => x.id === id);
	if (!c || !campo.checkValidity()) return;
	destaque = id;
	if (prefixo === 'l') aplicarEdicao(redimensionarComodo(planta, id, valor, c.comprimento));
	if (prefixo === 'c') aplicarEdicao(redimensionarComodo(planta, id, c.largura, valor));
});
// Nome apagado volta ao que estava quando sai do campo.
formMedidas.addEventListener('focusout', (e) => {
	const campo = e.target as HTMLInputElement;
	if (!campo.name?.startsWith('n-')) return;
	const c = planta.comodos.find((x) => x.id === campo.name.slice(2));
	if (c && !campo.value.trim()) campo.value = c.nome;
});

linhas.addEventListener('click', (e) => {
	const id = (e.target as Element).closest<HTMLButtonElement>('[data-remover]')?.dataset.remover;
	if (!id) return;
	if (destaque === id) destaque = undefined;
	aplicarEdicao(removerComodo(planta, id), true);
});

botaoAdicionar.addEventListener('click', () => {
	const { planta: nova, id } = adicionarComodo(planta, novaCategoria.value as Categoria);
	if (!id) return;
	destaque = id;
	aplicarEdicao(nova, true);
	ativo = planta.comodos.findIndex((c) => c.id === id);
	marcarAtivo();
	linhas.querySelector<HTMLInputElement>(`[name="n-${id}"]`)?.focus();
});

document.querySelector('#abrir-medidas')!.addEventListener('click', () => {
	destaque = undefined;
	linhas.innerHTML = htmlLinhasMedidas(planta);
	formMedidas.querySelector<HTMLInputElement>('[name=pd]')!.value = String(planta.peDireito);
	desenharModal();
	dialogo.showModal();
});
document.querySelector('#medidas-padrao')!.addEventListener('click', () => {
	destaque = undefined;
	formMedidas.querySelector<HTMLInputElement>('[name=pd]')!.value = String(plantaPadrao.peDireito);
	aplicarEdicao(plantaPadrao, true);
});
// Clique fora do conteúdo fecha.
dialogo.addEventListener('click', (e) => {
	if (e.target === dialogo) dialogo.close();
});

// Arrastar na prévia: o cômodo muda de lugar; a bolinha do canto muda o tamanho.
function pontoEmMetros(e: PointerEvent, origem: { x: number; y: number }) {
	const svg = previaMedidas.querySelector('svg')!;
	const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
	return { x: p.x / ESCALA - origem.x, y: p.y / ESCALA - origem.y };
}

previaMedidas.addEventListener('pointerdown', (e) => {
	const alvo = e.target as Element;
	const idAlca = alvo.closest<SVGGElement>('[data-alca]')?.dataset.alca;
	const idComodo = alvo.closest<SVGPathElement>('[data-comodo]')?.dataset.comodo;
	const id = idAlca ?? idComodo;
	if (!id) return;
	e.preventDefault();
	const lay = layoutPlanta(planta);
	const moldura: Moldura = { largura: lay.largura, altura: lay.altura, origem: lay.origem };
	const c = planta.comodos.find((x) => x.id === id)!;
	const p = pontoEmMetros(e, lay.origem);
	arraste = {
		modo: idAlca ? 'tamanho' : 'mover',
		id,
		base: planta,
		dx: p.x - c.x,
		dy: p.y - c.y,
		moldura,
		x0: e.clientX,
		y0: e.clientY,
		andou: false,
	};
	destaque = id;
	previaMedidas.setPointerCapture(e.pointerId);
	desenharModal();
	atualizarLinhas();
});

previaMedidas.addEventListener('pointermove', (e) => {
	if (!arraste) return;
	if (!arraste.andou && Math.hypot(e.clientX - arraste.x0, e.clientY - arraste.y0) < 4) return;
	arraste.andou = true;
	const p = pontoEmMetros(e, arraste.moldura.origem);
	const c = arraste.base.comodos.find((x) => x.id === arraste!.id)!;
	const nova =
		arraste.modo === 'mover'
			? moverComodo(arraste.base, arraste.id, p.x - arraste.dx, p.y - arraste.dy)
			: redimensionarComodo(arraste.base, arraste.id, p.x - c.x, p.y - c.y);
	if (JSON.stringify(nova.comodos) === JSON.stringify(planta.comodos)) return;
	aplicarEdicao(nova);
});

const soltar = () => {
	if (!arraste) return;
	const tocou = !arraste.andou;
	const id = arraste.id;
	arraste = null;
	desenharModal();
	atualizarLinhas();
	// Toque sem arrastar: leva até a linha do cômodo na tabela.
	if (tocou) linhas.querySelector(`[data-linha="${id}"]`)?.scrollIntoView({ block: 'nearest' });
};
previaMedidas.addEventListener('pointerup', soltar);
previaMedidas.addEventListener('pointercancel', soltar);

// ---------- resultado ----------

function htmlItem(i: ItemQuantidade, p: FaixaPreco | undefined): string {
	const un = i.unidade === 'un' ? '' : ` ${i.unidade}`;
	const medida =
		i.unidade === 'un'
			? ''
			: `${num.format(i.quantidade)}${un}${i.comPerda !== i.quantidade ? ` · comprar ${num.format(i.comPerda)}${un}` : ''}`;
	const comodos = i.porComodo.map((c) => c.nome).join(', ');
	const preco = p
		? `<span class="font-semibold tabular-nums text-slate-900">${faixa(p.min, p.max)}</span>`
		: '<span class="text-xs text-slate-400">sem preço</span>';
	const detalhe = p
		? `<span class="block text-[11px] text-slate-400">${esc(p.descricao)}${
				p.url ? ` · <a class="underline underline-offset-2" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.fonte)}</a>` : ''
			}</span>`
		: '';
	return `<li class="flex items-start justify-between gap-3 py-2">
		<div class="min-w-0"><p class="text-sm font-medium text-slate-900">${esc(i.nome)}</p>
			<p class="truncate text-xs text-slate-500">${[medida, esc(comodos)].filter(Boolean).join(' · ')}</p>${detalhe}${htmlPartesRevestimento(i)}</div>
		<div class="shrink-0 text-right text-sm">${preco}</div></li>`;
}

/** No revestimento de parede: uma linha por revestimento dos cômodos com configuração própria. */
function htmlPartesRevestimento(i: ItemQuantidade): string {
	const comodos = (i.revestimentos ?? []).filter((d) => d.personalizado);
	if (!comodos.length) return '';
	const linhas = comodos.flatMap((d) =>
		d.partes.map(
			(p) =>
				`<li>${esc(d.nome)} · revestimento ${p.indice + 1} (${esc(p.descricao)}): ${num.format(p.quantidade)} m² · ` +
				`perda ${Math.round(p.perda * 100)}% · <span class="font-medium text-slate-700">comprar ${num.format(p.comPerda)} m²</span></li>`,
		),
	);
	return `<ul class="mt-1 space-y-0.5 border-l-2 border-teal-100 pl-2 text-[11px] leading-snug text-slate-500">${linhas.join('')}</ul>`;
}

/**
 * Passo 4, ordem ideal da obra, como linha do tempo: bolinhas ligadas por uma linha e rótulos por extenso
 * (Primeiro, Segundo...; a página já tem os números dos passos 1 a 4). Só aparece com 2 passos ou mais.
 * - celular: vertical, uma coluna;
 * - computador, até 5 etapas: horizontal, numa linha só;
 * - computador, 6 ou mais: vertical em duas colunas (desce a 1ª, depois a 2ª), para não precisar rolar de lado.
 */
const MAX_HORIZONTAL = 5;
// Rótulo de cada etapa, por extenso (o catálogo tem no máximo 11 etapas).
const ORDINAIS = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto', 'Sexto', 'Sétimo', 'Oitavo', 'Nono', 'Décimo', 'Décimo primeiro'];

function htmlSequencia(passos: PassoObra[]): string {
	if (passos.length < 2) return '<p class="pl-5 text-sm text-slate-500">Marque dois serviços ou mais para ver em que ordem fazer, sem estragar o que já ficou pronto.</p>';
	const n = passos.length;
	const horizontal = n <= MAX_HORIZONTAL;
	const metade = Math.ceil(n / 2);
	// A última etapa é sempre "Último", para deixar claro onde a obra termina.
	const rotulo = (i: number) => (i === n - 1 ? 'Último' : (ORDINAIS[i] ?? `${i + 1}º`));
	const onde = (p: PassoObra) => (p.onde.length >= planta.comodos.length ? 'Todos os cômodos' : p.onde.join(', '));
	const passo = (p: PassoObra, i: number) => {
		// Linha até a próxima bolinha. Sem linha no último; nas duas colunas, também no fim da 1ª coluna (só no computador).
		const fimDaColuna = !horizontal && i === metade - 1;
		const linha =
			i === n - 1
				? ''
				: horizontal
					? '<span class="absolute left-[5px] top-4 -bottom-5 w-0.5 bg-teal-200 lg:-right-8 lg:bottom-auto lg:left-4 lg:top-[5px] lg:h-0.5 lg:w-auto" aria-hidden="true"></span>'
					: `<span class="absolute left-[5px] top-4 -bottom-5 w-0.5 bg-teal-200${fimDaColuna ? ' lg:hidden' : ''}" aria-hidden="true"></span>`;
		const pontoTopo = horizontal ? 'top-1 lg:top-0' : 'top-1';
		const recuo = horizontal ? 'pl-7 lg:pl-0 lg:pt-7' : 'pl-7';
		return `<li class="relative ${recuo}">
			${linha}
			<span class="absolute left-0 ${pontoTopo} size-3 rounded-full bg-teal-600 ring-4 ring-teal-100" aria-hidden="true"></span>
			<p class="text-[11px] font-semibold uppercase tracking-wide text-teal-700">${rotulo(i)}</p>
			<p class="mt-0.5 text-sm font-medium text-slate-900">${esc(p.servicos.map((s) => s.nome).join(' + '))}</p>
			<p class="mt-0.5 text-xs text-slate-500">${esc(onde(p))}</p></li>`;
	};
	const lista = horizontal
		? '<ol class="grid gap-5 pl-5 lg:grid-flow-col lg:auto-cols-fr lg:gap-8">'
		: `<ol class="grid gap-5 pl-5 lg:grid-flow-col lg:grid-cols-2 lg:gap-x-12 lg:[grid-template-rows:repeat(var(--linhas),auto)]" style="--linhas: ${metade}">`;
	return `${lista}${passos.map(passo).join('')}</ol>`;
}

/** Janela do condomínio: os itens ligados ao que foi marcado vêm primeiro e destacados. */
function renderCondominio(r: ResultadoReforma) {
	const n = r.regras.length;
	condominioQtd.textContent = n ? ` (${n > 1 ? `${n} itens ligados` : '1 item ligado'} ao que você marcou)` : '';
	const item = (x: RegraCondominio, ligado: boolean) =>
		ligado
			? `<li class="flex gap-2 rounded-xl bg-amber-50 p-2.5 text-amber-950"><span aria-hidden="true">👉</span><span><strong>${esc(x.texto)}</strong><span class="block text-xs text-amber-800">Ligado ao que você marcou</span></span></li>`
			: `<li class="flex gap-2 px-2.5"><span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true"></span><span>${esc(x.texto)}</span></li>`;
	condominioLista.innerHTML = [...r.regras.map((x) => item(x, true)), ...r.regrasGerais.map((x) => item(x, false))].join('');
}

/** Itens já mostrados no resultado: só os novos entram animados. */
let itensMostrados = new Set<string>();

function render(r: ResultadoReforma) {
	const textoTotal = r.total ? faixa(r.total.min, r.total.max) : 'R$ 0';
	if (previa.textContent !== textoTotal && previa.textContent !== '') animar(previa.parentElement!, 'anima-pulso');
	previa.textContent = textoTotal;
	previa.parentElement!.classList.toggle('opacity-70', !r.total);
	sequencia.innerHTML = htmlSequencia(r.sequencia);
	renderCondominio(r);

	if (!r.itens.length) {
		itensMostrados = new Set();
		saida.innerHTML = '<p class="text-sm text-slate-500">Toque em um cômodo da planta ou escolha um pacote.</p>';
		return;
	}

	let novos = 0;
	const itens = r.itens
		.map((i) => {
			const html = htmlItem(i, r.precos.find((p) => p.servico === i.servico));
			if (itensMostrados.has(i.servico)) return html;
			return html.replace('<li class="', `<li style="--atraso: ${novos++ * 50}ms" class="anima-entrar `);
		})
		.join('');
	itensMostrados = new Set(r.itens.map((i) => i.servico));
	const avisos = r.avisos
		.filter((a) => !a.startsWith('O total não inclui'))
		.map((a) => `<p class="mt-2 text-xs text-amber-800">${esc(a)}</p>`)
		.join('');

	saida.innerHTML = `<ul class="divide-y divide-slate-100">${itens}</ul>${avisos}`;
}

// ---------- revestimentos de parede ----------

/** Lista do cômodo (padrão: 1 revestimento nas 4 paredes). */
function listaDe(id: string): Revestimento[] {
	return revestimentos[id]?.length ? revestimentos[id] : [revestimentoPadrao()];
}

/** Mostra o painel nos cômodos com "Revestimento de parede" marcado; esconde nos outros. */
function renderRevestimentos(estado: EstadoCalculadora) {
	for (const caixa of slides.querySelectorAll<HTMLElement>('[data-revest]')) {
		const id = caixa.dataset.revest!;
		const comodo = planta.comodos.find((c) => c.id === id);
		const marcado = estado.selecao[id]?.includes('revestimento-parede') ?? false;
		caixa.hidden = !marcado || !comodo;
		caixa.innerHTML = marcado && comodo ? htmlRevestimentos(comodo, planta, listaDe(id), estado.espelhada) : '';
	}
}

/** Aplica uma mudança na lista de um cômodo e guarda já normalizada. */
function mudarRevestimento(id: string, muda: (lista: Revestimento[]) => Revestimento[]) {
	const comodo = planta.comodos.find((c) => c.id === id);
	if (!comodo) return;
	const nova = muda(structuredClone(listaDe(id)))
		.map((r) => normalizarRevestimento(r, comodo))
		.filter((r): r is Revestimento => !!r);
	revestimentos[id] = nova.length ? nova : [revestimentoPadrao()];
}

const comodoDoPainel = (el: Element) => el.closest<HTMLElement>('[data-revest]')?.dataset.revest;

slides.addEventListener('click', (e) => {
	const botao = (e.target as Element).closest<HTMLButtonElement>('[data-rv-acao]');
	const id = botao && comodoDoPainel(botao);
	if (!botao || !id) return;
	const i = Number(botao.dataset.rvI);
	const valor = botao.dataset.valor;
	const comodo = planta.comodos.find((c) => c.id === id)!;
	mudarRevestimento(id, (lista) => {
		switch (botao.dataset.rvAcao) {
			case 'adicionar':
				return lista.length < MAX_REVESTIMENTOS ? [...lista, faixaPadrao(comodo)] : lista;
			case 'remover':
				return lista.filter((_, j) => j !== i);
			case 'forma': {
				const atual = lista[i];
				if (!atual || atual.forma === valor) return lista;
				lista[i] = valor === 'faixa' ? { ...faixaPadrao(comodo), perda: atual.perda } : { ...revestimentoPadrao(), perda: atual.perda };
				return lista;
			}
			case 'lado': {
				const r = lista[i];
				if (!r || !valor) return lista;
				const tem = r.lados.includes(valor as Revestimento['lados'][number]);
				// Sempre pelo menos uma parede marcada.
				if (tem && r.lados.length === 1) return lista;
				r.lados = tem ? r.lados.filter((l) => l !== valor) : [...r.lados, valor as Revestimento['lados'][number]];
				return lista;
			}
		}
		return lista;
	});
	atualizar();
	// Depois de remover ou adicionar, o foco vai para o fim do painel.
	if (botao.dataset.rvAcao !== 'lado' && botao.dataset.rvAcao !== 'forma') {
		slides.querySelector<HTMLElement>(`[data-revest="${id}"] [data-rv-acao="adicionar"]`)?.focus();
	}
});

/** Lê um campo do painel (select ou número) para a lista do cômodo. */
function lerCampoRevestimento(el: HTMLInputElement | HTMLSelectElement): boolean {
	const id = comodoDoPainel(el);
	const campo = el.dataset.rvCampo;
	if (!id || !campo) return false;
	const i = Number(el.dataset.rvI);
	mudarRevestimento(id, (lista) => {
		const r = lista[i];
		if (!r) return lista;
		const n = Number(el.value.replace(',', '.'));
		if (campo === 'lado') {
			r.lados = [el.value as Revestimento['lados'][number]];
		} else if (campo === 'perda') {
			if (el.value === '' || !Number.isFinite(n)) delete r.perda;
			else r.perda = n / 100;
		} else if ((campo === 'comprimento' || campo === 'altura') && Number.isFinite(n) && n > 0) {
			r[campo] = n;
		}
		return lista;
	});
	return true;
}

// Selects e números ao sair do campo: atualiza e redesenha o painel.
slides.addEventListener('change', (e) => {
	const el = e.target as HTMLInputElement | HTMLSelectElement;
	if (el.dataset.rvCampo) lerCampoRevestimento(el);
	// O form também ouve 'change' e chama atualizar(), que redesenha o painel.
});
// Números enquanto digita: atualiza o total sem redesenhar (para não perder o foco).
slides.addEventListener('input', (e) => {
	const el = e.target as HTMLInputElement;
	if (el.dataset.rvCampo && el.type === 'number' && lerCampoRevestimento(el)) atualizar({ manterPaineis: true });
});

// ---------- ciclo ----------

function atualizar(opcoes: { manterPaineis?: boolean } = {}) {
	const estado = lerForm();
	if (!opcoes.manterPaineis) renderRevestimentos(estado);
	const r = calcularReforma({ planta, selecao: estado.selecao, perda: estado.perda, revestimentos: estado.revestimentos }, dados);
	render(r);
	desenharPlanta(estado.espelhada);
	marcarPlanta(estado.selecao);
	marcarAtivo();
	const qs = serializarEstado(plantaPadrao, estado);
	history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
	botaoCompartilhar.disabled = r.itens.length === 0;
	marcarPacote(estado.selecao);
}

// ---------- pacotes ----------

const botoesPacote = [...document.querySelectorAll<HTMLButtonElement>('[data-pacote]')];
const statusPacote = document.querySelector<HTMLElement>('#pacote-status')!;
const botaoLimpar = document.querySelector<HTMLButtonElement>('#limpar')!;

/** Pacote cuja seleção é exatamente a atual (ou nenhum, se a pessoa mexeu cômodo a cômodo). */
function pacoteAtual(selecao: Selecao): Pacote | undefined {
	const atual = JSON.stringify(normalizarSelecao(planta, selecao));
	return PACOTES.find((p) => JSON.stringify(aplicarPacote(planta, p.id)) === atual);
}

function marcarPacote(selecao: Selecao) {
	const vazio = Object.keys(normalizarSelecao(planta, selecao)).length === 0;
	const ativo = vazio ? undefined : pacoteAtual(selecao);
	for (const b of botoesPacote) b.setAttribute('aria-pressed', String(b.dataset.pacote === ativo?.id));
	botaoLimpar.disabled = vazio;
	statusPacote.textContent = ativo
		? `Pacote ${ativo.nome} marcado no apartamento todo.`
		: vazio
			? ''
			: 'Seleção personalizada, cômodo a cômodo.';
}

form.addEventListener('change', (e) => {
	// Dois tipos de piso no mesmo cômodo não fazem sentido: marcar um desmarca o outro.
	const alvo = e.target as HTMLInputElement;
	if (alvo.type === 'checkbox' && alvo.checked) {
		for (const id of SERVICOS.find((s) => s.id === alvo.value)?.exclui ?? []) {
			const outro = form.querySelector<HTMLInputElement>(`input[name="${alvo.name}"][value="${id}"]`);
			if (outro) outro.checked = false;
		}
	}
	atualizar();
});
form.addEventListener('input', (e) => {
	if ((e.target as HTMLInputElement).name === 'perda') atualizar();
});

for (const botao of botoesPacote) {
	botao.addEventListener('click', () => {
		// Clicar no pacote que já está marcado desmarca tudo.
		const jaMarcado = botao.getAttribute('aria-pressed') === 'true';
		marcarSelecao(jaMarcado ? {} : aplicarPacote(planta, botao.dataset.pacote as Pacote['id']));
		atualizar();
	});
}

botaoLimpar.addEventListener('click', () => {
	marcarSelecao({});
	atualizar();
});

// Balãozinho abaixo do botão de compartilhar: aparece por 2s e some.
const avisoCopiado = document.querySelector<HTMLElement>('#aviso-copiado')!;
let tempoAviso: ReturnType<typeof setTimeout> | undefined;
function avisar(texto: string, ok: boolean) {
	const icone = ok
		? '<svg class="size-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
		: '';
	avisoCopiado.innerHTML = `${icone}${esc(texto)}`;
	avisoCopiado.classList.remove('opacity-0', 'translate-y-1');
	clearTimeout(tempoAviso);
	tempoAviso = setTimeout(() => avisoCopiado.classList.add('opacity-0', 'translate-y-1'), 2000);
}

botaoCompartilhar.addEventListener('click', async () => {
	// Link marcado para o GoatCounter mostrar quantas visitas vieram de resultados compartilhados.
	const url = marcarLink(location.href, 'calculadora', 'resultado');
	try {
		if (navigator.share) {
			await navigator.share({ title: document.title, text: 'Fiz a conta da reforma do meu apê:', url });
			return;
		}
		await navigator.clipboard.writeText(url);
		avisar('Link copiado!', true);
	} catch (erro) {
		// Usuário cancelou o compartilhamento: nada a fazer.
		if ((erro as DOMException).name === 'AbortError') return;
		console.error(erro);
		avisar('Não deu para copiar. Copie o endereço da página.', false);
	}
});

// Estado inicial vindo do link compartilhado.
escreverForm(lerEstado(plantaPadrao, location.search));
atualizar();
