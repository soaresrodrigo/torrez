// The made-up websites shown in "Trabalhos" on the site owner's page, one HTML page each.
// Every business, price and number here is invented: no real brand, person, phone, e-mail, @ or URL.
// Each page is a 1000×625 screen (30 px browser bar + 595 px of site), shot by ../generate-examples.mjs.
// The card shows it about 330 px wide on a phone: business name from 34 px, main title from 50 px.
// Fonts come from the system (Noto, URW, Ubuntu); look at the images after running on another computer.

export const photo = (name) => `/photos/${name}.jpg`;

const css = `
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1000px; height: 625px; overflow: hidden; }
body { font-family: 'Noto Sans', sans-serif; -webkit-font-smoothing: antialiased; }
.bar { height: 30px; display: flex; align-items: center; gap: 7px; padding: 0 14px; background: #e9ebef; border-bottom: 1px solid #d5d8de; }
.bar i { width: 10px; height: 10px; border-radius: 50%; background: #c3c7cf; }
.bar b { margin: 0 auto; width: 340px; height: 19px; border-radius: 6px; background: #fff; color: #6b7280; font: 400 11px/19px 'Noto Sans'; text-align: center; transform: translateX(-24px); }
.site { position: relative; width: 1000px; height: 595px; overflow: hidden; }
.a { position: absolute; }
.row { display: flex; align-items: center; }
.photo { display: block; width: 100%; height: 100%; object-fit: cover; }
nav { display: flex; gap: 22px; font-size: 13px; }
`;

export const frame = (label, style, body) =>
	`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${label}</title><style>${css}${style}</style></head>` +
	`<body><div class="bar"><i></i><i></i><i></i><b>${label}</b></div><main class="site">${body}</main></body></html>`;

const img = (name, position = '50% 50%') => `<img class="photo" src="${photo(name)}" style="object-position:${position}" alt="">`;

// --- 1. Confectionery: a provider page inside Torre Z ---------------------

const florDeMel = () =>
	frame(
		'Flor de Mel no Torre Z',
		`
		.site { background: #fbf4ec; color: #3b241d; }
		.tz { height: 40px; display: flex; align-items: center; justify-content: space-between; padding: 0 36px; background: #fff; border-bottom: 1px solid #eadfd3; font-size: 12px; color: #475569; }
		.tz img { height: 28px; }
		.brand { display: flex; align-items: center; gap: 6px; font: 700 15px Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; letter-spacing: -0.025em; color: #0f172a; }
		.serif { font-family: 'Noto Serif Display', serif; }
		.name { left: 40px; top: 62px; font: italic 400 42px/1.2 'Noto Serif Display'; color: #9d2a4a; }
		h1 { left: 40px; top: 128px; width: 470px; font: 700 56px/1.08 'Noto Serif Display'; letter-spacing: -0.5px; }
		.lead { left: 40px; top: 264px; width: 420px; font-size: 15px; line-height: 1.6; color: #6d5047; }
		.cta { left: 40px; top: 332px; height: 46px; padding: 0 26px; border-radius: 23px; background: #1f7a4d; color: #fff; font: 700 15px/46px 'Noto Sans'; }
		.price { left: 270px; top: 334px; font-size: 12px; color: #6d5047; }
		.price b { display: block; font: 700 22px/1.3 'Noto Serif Display'; color: #3b241d; }
		.hero { left: 540px; top: 40px; width: 460px; height: 372px; border-bottom-left-radius: 190px; overflow: hidden; }
		.menu { left: 0; right: 0; bottom: 0; height: 183px; background: #fff; padding: 16px 40px; }
		.menu h2 { display: flex; justify-content: space-between; align-items: baseline; font: 700 18px 'Noto Serif Display'; }
		.menu h2 small { font: 400 12px 'Noto Sans'; color: #8a6d63; }
		.items { display: flex; gap: 20px; margin-top: 12px; }
		.item { flex: 1; display: flex; gap: 12px; align-items: center; border: 1px solid #efe3d8; border-radius: 14px; padding: 9px; }
		.item div.t { width: 92px; height: 92px; border-radius: 10px; overflow: hidden; flex: none; }
		.item strong { display: block; font: 700 15px 'Noto Serif Display'; }
		.item span { display: block; font-size: 11.5px; color: #8a6d63; line-height: 1.5; margin: 3px 0 6px; }
		.item em { font-style: normal; font-weight: 700; font-size: 15px; color: #9d2a4a; }
		`,
		`
		<div class="tz"><div class="brand"><img src="/logo.svg" alt="">Torre Z</div><nav><span>Guia de prestadores</span><span>Comida</span><span>Encomendas</span></nav></div>
		<div class="a name">Flor de Mel</div>
		<h1 class="a">Bolos de festa sob encomenda</h1>
		<p class="a lead">Massa fresca, recheio generoso e entrega combinada. Escolha o sabor, o tamanho e a data.</p>
		<div class="a cta">Chamar no WhatsApp</div>
		<div class="a price">Bolo de 1 kg a partir de<b>R$ 90</b></div>
		<div class="a hero">${img('bolo', '40% 55%')}</div>
		<div class="a menu">
			<h2>Cardápio da semana <small>Pedidos com 3 dias de antecedência</small></h2>
			<div class="items">
				<div class="item"><div class="t">${img('fatia', '55% 70%')}</div><div><strong>Ninho com morango</strong><span>Fatia generosa</span><em>R$ 14</em></div></div>
				<div class="item"><div class="t">${img('brigadeiro')}</div><div><strong>Brigadeiros</strong><span>Caixa com 25</span><em>R$ 45</em></div></div>
				<div class="item"><div class="t">${img('bolo', '35% 40%')}</div><div><strong>Bolo naked</strong><span>Serve 10 pessoas</span><em>R$ 120</em></div></div>
			</div>
		</div>`,
	);

// --- 2. Hair salon: landing page for a promotion --------------------------

const belaAurora = () =>
	frame(
		'Bela Aurora',
		`
		.site { background: #2c1929; color: #fbeee8; font-family: 'URW Gothic'; }
		.name { left: 48px; top: 30px; font: 600 36px/1 'URW Gothic'; letter-spacing: 1px; }
		.name span { color: #f0a07c; }
		nav { left: 48px; top: 84px; font: 400 13px 'URW Gothic'; color: #cdb6c3; }
		.tag { left: 48px; top: 134px; font: 600 14px 'URW Gothic'; letter-spacing: 3px; text-transform: uppercase; color: #f0a07c; }
		h1 { left: 46px; top: 160px; width: 540px; font: 600 58px/1.06 'URW Gothic'; letter-spacing: -1px; }
		.price { left: 48px; top: 306px; gap: 14px; }
		.price s { font-size: 20px; color: #a98c9d; }
		.price b { font: 600 62px/1 'URW Gothic'; color: #f0a07c; }
		.cta { left: 330px; top: 312px; height: 50px; padding: 0 30px; border-radius: 4px; background: #f0a07c; color: #2c1929; font: 600 16px/50px 'URW Gothic'; }
		.book { left: 48px; top: 390px; width: 520px; border: 1px solid #5a3b54; border-radius: 6px; padding: 16px 18px; }
		.book p { font-size: 13px; color: #cdb6c3; display: flex; justify-content: space-between; }
		.slots { display: flex; gap: 10px; margin-top: 12px; }
		.slots span { flex: 1; text-align: center; padding: 9px 0; border-radius: 4px; background: #432a3e; font-size: 14px; }
		.slots span.on { background: #fbeee8; color: #2c1929; font-weight: 600; }
		.count { left: 48px; top: 502px; gap: 34px; }
		.count div { font-size: 12px; color: #cdb6c3; }
		.count b { display: block; font: 600 34px/1.2 'URW Gothic'; color: #fbeee8; }
		.arch { left: 640px; top: 40px; width: 320px; height: 555px; border-radius: 160px 160px 0 0; overflow: hidden; background: #eee; }
		.halo { left: 622px; top: 22px; width: 356px; height: 600px; border-radius: 178px 178px 0 0; border: 1px solid #f0a07c; }
		.seal { left: 588px; top: 396px; width: 124px; height: 124px; border-radius: 50%; background: #fbeee8; color: #2c1929; text-align: center; padding-top: 34px; font: 600 13px/1.4 'URW Gothic'; }
		.seal b { display: block; font-size: 24px; }
		`,
		`
		<div class="a name">Bela <span>Aurora</span></div>
		<nav class="a"><span>A promoção</span><span>O que inclui</span><span>Horários</span><span>Como chegar</span></nav>
		<div class="a tag">Só esta semana</div>
		<h1 class="a">Semana do cabelo com brilho</h1>
		<div class="a price row"><b>R$ 79</b><s>R$ 120</s></div>
		<div class="a cta">Marcar horário</div>
		<div class="a book">
			<p><span>Escova + hidratação + finalização</span><span>Terça-feira</span></p>
			<div class="slots"><span>10:00</span><span class="on">14:00</span><span>15:30</span><span>17:00</span></div>
		</div>
		<div class="a count row"><div><b>03</b>dias</div><div><b>14</b>horas</div><div><b>22</b>minutos</div><div><b>8</b>vagas restantes</div></div>
		<div class="a halo"></div>
		<div class="a arch">${img('cabelo', '45% 20%')}</div>
		<div class="a seal">duração<b>1h20</b></div>`,
	);

// --- 3. Physiotherapy clinic: complete site, computer and phone -----------

const passoLeve = () =>
	frame(
		'Passo Leve Fisioterapia',
		`
		.site { background: #fff; color: #0d3b47; font-family: 'Noto Sans Display'; }
		header { height: 78px; display: flex; align-items: center; justify-content: space-between; padding: 0 40px; }
		.name { font: 700 34px 'Noto Sans Display'; letter-spacing: -0.8px; }
		.name::before { content: ''; display: inline-block; width: 26px; height: 26px; margin-right: 10px; border-radius: 50% 50% 4px 50%; background: #2a9d8f; }
		nav { color: #4c6b73; }
		header .cta { height: 40px; padding: 0 20px; border-radius: 8px; background: #0d3b47; color: #fff; font: 700 13px/40px 'Noto Sans'; }
		.band { left: 0; top: 78px; width: 1000px; height: 330px; background: #f3eee6; }
		h1 { left: 40px; top: 120px; width: 430px; font: 700 50px/1.1 'Noto Sans Display'; letter-spacing: -1px; }
		.lead { left: 40px; top: 302px; width: 400px; font-size: 14px; line-height: 1.6; color: #4c6b73; }
		.go { left: 40px; top: 362px; font: 700 13px 'Noto Sans'; color: #c4553c; }
		.hero { left: 500px; top: 78px; width: 500px; height: 330px; }
		.cards { left: 40px; top: 428px; width: 690px; display: flex; gap: 14px; }
		.card { flex: 1; border: 1px solid #dfe7e8; border-radius: 12px; padding: 14px; height: 92px; }
		.card i { display: block; width: 28px; height: 4px; background: #2a9d8f; margin-bottom: 10px; }
		.card strong { display: block; font-size: 14.5px; }
		.card span { font-size: 11.5px; color: #6a858c; }
		.nums { left: 40px; top: 540px; gap: 40px; font-size: 12px; color: #6a858c; }
		.nums b { font-size: 22px; color: #0d3b47; margin-right: 7px; }
		.phone { left: 752px; top: 222px; width: 214px; height: 440px; border-radius: 34px; background: #111c20; padding: 8px; box-shadow: 0 18px 46px rgb(5 30 40 / 0.35); }
		.screen { position: relative; width: 100%; height: 100%; border-radius: 27px; overflow: hidden; background: #fff; }
		.screen .top { display: flex; justify-content: space-between; align-items: center; padding: 16px 14px 10px; font: 700 15px 'Noto Sans Display'; }
		.screen .top i { width: 18px; height: 10px; border-top: 2px solid #0d3b47; border-bottom: 2px solid #0d3b47; }
		.screen .ph { height: 130px; }
		.screen h3 { padding: 12px 14px 0; font: 700 20px/1.15 'Noto Sans Display'; }
		.screen p { padding: 7px 14px 0; font-size: 10.5px; line-height: 1.55; color: #5b767d; }
		.screen .b { margin: 10px 14px 0; height: 34px; border-radius: 8px; background: #2a9d8f; color: #fff; text-align: center; font: 700 12px/34px 'Noto Sans'; }
		`,
		`
		<header><div class="name">Passo Leve</div><nav><span>Tratamentos</span><span>Equipe</span><span>Horários</span><span>Contato</span></nav><div class="cta">Agendar avaliação</div></header>
		<div class="a band"></div>
		<h1 class="a">Fisioterapia para voltar a se mexer bem</h1>
		<p class="a lead">Avaliação individual e um plano de cuidado para coluna, pós-operatório e reabilitação.</p>
		<div class="a go">Conheça os tratamentos →</div>
		<div class="a hero">${img('fisioterapia', '40% 40%')}</div>
		<div class="a cards">
			<div class="card"><i></i><strong>Coluna e postura</strong><span>Dor lombar e cervical</span></div>
			<div class="card"><i></i><strong>Pós-operatório</strong><span>Joelho, ombro e quadril</span></div>
			<div class="card"><i></i><strong>Pilates clínico</strong><span>Turmas de até 4 pessoas</span></div>
		</div>
		<div class="a nums row"><div><b>50</b>minutos por sessão</div><div><b>4</b>salas de atendimento</div><div><b>Seg–sáb</b>7h às 19h</div></div>
		<div class="a phone"><div class="screen">
			<div class="top">Passo Leve<i></i></div>
			<div class="ph">${img('fisioterapia', '30% 50%')}</div>
			<h3>Voltar a se mexer bem</h3>
			<p>Coluna, pós-operatório e reabilitação.</p>
			<div class="b">Agendar avaliação</div>
		</div></div>`,
	);

// --- 4. Snack bar: custom system, menu with cart --------------------------

const item = (name, label, price, position, note) =>
	`<div class="item"><div class="t">${img(name, position)}</div><strong>${label}</strong><span>${note}</span><div class="f"><em>R$ ${price}</em><u>+</u></div></div>`;
const line = (qty, label, value) => `<div class="line"><i>${qty}×</i><span>${label}</span><b>R$ ${value}</b></div>`;

const brasaMansa = () =>
	frame(
		'Brasa Mansa · peça on-line',
		`
		.site { background: #14100e; color: #f7ede2; font-family: 'Ubuntu Sans'; }
		header { position: absolute; left: 0; top: 0; width: 690px; height: 70px; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; }
		.name { font: 800 36px 'Ubuntu Sans'; font-stretch: condensed; text-transform: uppercase; letter-spacing: 1px; color: #ff8a2a; }
		nav span:first-child { color: #ff8a2a; border-bottom: 2px solid #ff8a2a; padding-bottom: 4px; }
		nav { color: #b9aa9c; }
		.hero { left: 28px; top: 70px; width: 634px; height: 250px; border-radius: 16px; overflow: hidden; }
		.shade { left: 28px; top: 70px; width: 634px; height: 250px; border-radius: 16px; background: linear-gradient(90deg, rgb(14 10 8 / 0.95) 30%, transparent 75%); }
		h1 { left: 52px; top: 102px; width: 340px; font: 800 58px/1 'Ubuntu Sans'; font-stretch: condensed; text-transform: uppercase; }
		.lead { left: 52px; top: 244px; font-size: 13px; color: #e5d5c5; }
		.lead b { display: inline-block; margin-right: 10px; padding: 5px 10px; border-radius: 6px; background: #1f8a55; color: #fff; }
		.items { left: 28px; top: 338px; width: 634px; display: flex; gap: 12px; }
		.item { flex: 1; background: #221b17; border-radius: 14px; padding: 8px; height: 236px; }
		.item .t { height: 112px; border-radius: 9px; overflow: hidden; }
		.item strong { display: block; margin-top: 10px; font-size: 14.5px; }
		.item span { display: block; margin-top: 3px; font-size: 11px; line-height: 1.4; color: #a8988a; height: 32px; }
		.item .f { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
		.item em { font-style: normal; font-weight: 800; font-size: 18px; color: #ffb14a; }
		.item u { width: 30px; height: 30px; border-radius: 8px; background: #ff8a2a; color: #14100e; text-decoration: none; font: 700 20px/29px 'Ubuntu Sans'; text-align: center; }
		aside { position: absolute; left: 690px; top: 0; width: 310px; height: 595px; background: #f7ede2; color: #241a14; padding: 24px 24px; }
		aside h2 { display: flex; justify-content: space-between; font: 800 25px 'Ubuntu Sans'; font-stretch: condensed; text-transform: uppercase; }
		aside h2 small { font: 700 12px/26px 'Ubuntu Sans'; background: #241a14; color: #fff; border-radius: 13px; padding: 0 11px; }
		.line { display: flex; gap: 10px; padding: 16px 0; border-bottom: 1px dashed #cbb9a7; font-size: 14px; }
		.line i { font-style: normal; font-weight: 800; color: #c9540a; width: 24px; }
		.line span { flex: 1; }
		.sum { margin-top: 18px; font-size: 13px; color: #6f5d4f; display: flex; justify-content: space-between; }
		.total { display: flex; justify-content: space-between; align-items: baseline; margin-top: 10px; font: 800 20px 'Ubuntu Sans'; }
		.total b { font-size: 40px; }
		.opt { display: flex; gap: 8px; margin-top: 22px; }
		.opt span { flex: 1; text-align: center; padding: 9px 0; border: 1.5px solid #cbb9a7; border-radius: 9px; font-size: 12.5px; }
		.opt span:first-child { border-color: #241a14; background: #fff; font-weight: 700; }
		.send { position: absolute; left: 24px; right: 24px; bottom: 26px; height: 52px; border-radius: 12px; background: #1f8a55; color: #fff; text-align: center; font: 700 15px/52px 'Ubuntu Sans'; }
		`,
		`
		<header><div class="name">Brasa Mansa</div><nav><span>Lanches</span><span>Porções</span><span>Bebidas</span><span>Combos</span></nav></header>
		<div class="a hero">${img('hamburguer', '80% 62%')}</div>
		<div class="a shade"></div>
		<h1 class="a">Peça e retire quentinho</h1>
		<div class="a lead"><b>Aberto agora</b>Preparo médio de 25 minutos</div>
		<div class="a items">
			${item('x-salada', 'X-salada', '18', '50% 60%', 'Carne, queijo e salada')}
			${item('batata', 'Batata frita', '12', '50% 50%', 'Porção individual')}
			${item('suco', 'Suco de laranja', '8', '50% 62%', 'Natural, 400 ml')}
			${item('hamburguer', 'Burger da casa', '26', '50% 60%', 'Anéis de cebola e picles')}
		</div>
		<aside>
			<h2>Seu pedido <small>5 itens</small></h2>
			${line(2, 'X-salada', 36)}${line(1, 'Batata frita', 12)}${line(2, 'Suco de laranja', 16)}
			<div class="sum"><span>Retirada no balcão</span><span>grátis</span></div>
			<div class="total">Total <b>R$ 64</b></div>
			<div class="opt"><span>Retirar</span><span>Entregar</span></div>
			<div class="send">Enviar pedido pelo WhatsApp</div>
		</aside>`,
	);

// --- 5. Car wash: maintenance, price table before and after ---------------

const prices = (values) =>
	['Lavagem simples', 'Lavagem completa', 'Completa com cera'].map((s, i) => `<div class="p"><span>${s}</span><b>R$ ${values[i]}</b></div>`).join('');

const espumaAzul = () =>
	frame(
		'Espuma Azul Lava-jato',
		`
		.site { background: #eef4f7; color: #0a2440; font-family: 'Nimbus Sans'; }
		.hero { left: 0; top: 0; width: 1000px; height: 300px; }
		.shade { left: 0; top: 0; width: 1000px; height: 300px; background: linear-gradient(180deg, rgb(6 28 54 / 0.85), transparent 34%), linear-gradient(90deg, rgb(6 28 54 / 0.97) 32%, rgb(6 28 54 / 0.7) 48%, rgb(6 28 54 / 0.08) 72%); }
		.name { left: 40px; top: 24px; font: 700 36px 'Nimbus Sans'; color: #fff; letter-spacing: -0.5px; }
		.name span { color: #35d0c9; }
		nav { left: 610px; top: 34px; color: #fff; font-size: 14px; }
		h1 { left: 38px; top: 100px; width: 600px; font: 700 62px/1.02 'Nimbus Sans'; letter-spacing: -2px; color: #fff; }
		.lead { left: 40px; top: 244px; font-size: 15px; color: #c5ddea; }
		.box { top: 324px; height: 250px; background: #fff; border-radius: 14px; padding: 18px 20px; box-shadow: 0 1px 3px rgb(10 36 64 / 0.1); }
		.box h2 { font: 700 13px 'Nimbus Sans'; letter-spacing: 2px; text-transform: uppercase; color: #6b8299; display: flex; justify-content: space-between; }
		.p { display: flex; justify-content: space-between; align-items: baseline; padding: 17px 0; border-bottom: 1px solid #e6edf2; font-size: 15px; }
		.p b { font-size: 22px; }
		.old { left: 40px; width: 270px; }
		.old .p { color: #8b9cad; }
		.old .p b { text-decoration: line-through; font-weight: 400; }
		.new { left: 326px; width: 310px; border: 2px solid #12b3ac; }
		.new h2 { color: #0b7f7a; }
		.new h2 small { font: 700 11px 'Nimbus Sans'; letter-spacing: 0; background: #12b3ac; color: #fff; border-radius: 10px; padding: 3px 9px; margin-top: -3px; }
		.log { left: 652px; width: 308px; }
		.log li { list-style: none; position: relative; padding: 13px 0 0 22px; font-size: 14px; }
		.log li::before { content: ''; position: absolute; left: 0; top: 17px; width: 9px; height: 9px; border-radius: 50%; background: #12b3ac; }
		.log small { display: block; font-size: 11.5px; color: #8b9cad; margin-top: 2px; }
		.log .b { margin-top: 18px; height: 38px; border-radius: 9px; background: #0a2440; color: #fff; text-align: center; font: 700 13px/38px 'Nimbus Sans'; }
		`,
		`
		<div class="a hero">${img('lavagem', '70% 40%')}</div>
		<div class="a shade"></div>
		<div class="a name">Espuma <span>Azul</span></div>
		<nav class="a"><span>Serviços</span><span>Preços</span><span>Horários</span><span>Onde estamos</span></nav>
		<h1 class="a">Carro limpo sem pegar fila</h1>
		<p class="a lead">Marque o horário e acompanhe os preços sempre em dia.</p>
		<div class="a box old"><h2>Antes</h2>${prices([35, 60, 80])}</div>
		<div class="a box new"><h2>Depois <small>atualizado hoje</small></h2>${prices([40, 70, 90])}</div>
		<div class="a box log"><h2>Últimas mudanças</h2><ul>
			<li>Preços trocados<small>hoje, 09:12</small></li>
			<li>3 fotos novas na galeria<small>há 6 dias</small></li>
			<li>Horário de sábado ajustado<small>há 2 semanas</small></li>
		</ul><div class="b">Pedir uma mudança</div></div>`,
	);

// --- 6. Barbershop: landing page with booking -----------------------------

const service = (name, note, price) => `<div class="s"><div><strong>${name}</strong><small>${note}</small></div><i></i><b>R$ ${price}</b></div>`;

const doisPentes = () =>
	frame(
		'Dois Pentes Barbearia',
		`
		.site { background: #17221d; color: #efe5d3; font-family: 'P052'; }
		.hero { left: 0; top: 0; width: 400px; height: 595px; }
		.name { left: 452px; top: 30px; width: 500px; text-align: center; font: 700 40px 'C059'; letter-spacing: 3px; text-transform: uppercase; color: #d0ac68; }
		.rule { left: 452px; top: 88px; width: 500px; text-align: center; font: italic 400 15px 'P052'; color: #a9b3a5; border-top: 1px solid #47584d; border-bottom: 1px solid #47584d; padding: 6px 0; }
		h1 { left: 452px; top: 142px; width: 500px; text-align: center; font: 400 52px/1.1 'C059'; }
		.list { left: 468px; top: 284px; width: 468px; }
		.s { display: flex; align-items: flex-end; gap: 12px; padding: 8px 0; }
		.s strong { display: block; font: 700 18px 'P052'; }
		.s small { font: italic 400 12px 'P052'; color: #a9b3a5; }
		.s i { flex: 1; border-bottom: 2px dotted #5b6e61; margin-bottom: 6px; }
		.s b { font: 400 22px 'C059'; color: #d0ac68; }
		.slots { left: 468px; top: 474px; width: 468px; display: flex; gap: 10px; align-items: center; font-size: 14px; }
		.slots em { margin-right: auto; color: #a9b3a5; }
		.slots span { border: 1px solid #5b6e61; padding: 7px 12px; }
		.slots span.on { background: #efe5d3; color: #17221d; border-color: #efe5d3; font-weight: 700; }
		.cta { left: 468px; top: 526px; width: 468px; height: 46px; background: #d0ac68; color: #17221d; text-align: center; font: 700 16px/46px 'C059'; letter-spacing: 2px; text-transform: uppercase; }
		`,
		`
		<div class="a hero">${img('barbearia', '50% 70%')}</div>
		<div class="a name">Dois Pentes</div>
		<div class="a rule">Barbearia de bairro · terça a sábado</div>
		<h1 class="a">Corte e barba com hora marcada</h1>
		<div class="a list">
			${service('Corte', 'Tesoura ou máquina', 40)}
			${service('Barba', 'Toalha quente e navalha', 30)}
			${service('Corte e barba', '1 hora de cadeira', 65)}
		</div>
		<div class="a slots"><em>Hoje:</em><span>14:00</span><span class="on">15:00</span><span>16:30</span><span>18:00</span></div>
		<div class="a cta">Agendar meu horário</div>`,
	);

// --- 7. Pet shop: complete site with shop ---------------------------------

const tile = (color, name, note) => `<div class="tile"><i style="background:${color}"></i><div><strong>${name}</strong><span>${note}</span></div></div>`;

const quintal = () =>
	frame(
		'Quintal do Bicho',
		`
		.site { background: #fff7e6; color: #173f31; font-family: 'URW Bookman'; }
		header { position: absolute; left: 0; top: 0; width: 1000px; height: 82px; display: flex; align-items: center; justify-content: space-between; padding: 0 40px; z-index: 2; }
		.name { font: 600 34px 'URW Bookman'; }
		nav { font: 400 14px 'Noto Sans'; color: #4d6a5f; margin-left: -10px; }
		.cart { font: 700 13px/38px 'Noto Sans'; padding: 0 18px; border-radius: 19px; background: #173f31; color: #fff7e6; }
		.blob { left: 560px; top: 82px; width: 404px; height: 380px; border-radius: 46% 54% 24px 24px / 40% 44% 24px 24px; overflow: hidden; }
		.sun { left: 530px; top: 120px; width: 470px; height: 342px; border-radius: 240px 240px 30px 30px; background: #ffd154; }
		h1 { left: 40px; top: 108px; width: 500px; font: 600 58px/1.12 'URW Bookman'; letter-spacing: -0.5px; }
		.lead { left: 40px; top: 258px; width: 440px; font: 400 15px/1.6 'Noto Sans'; color: #4d6a5f; }
		.cta { left: 40px; top: 332px; height: 50px; padding: 0 28px; border-radius: 25px; background: #ef6a4c; color: #fff; font: 700 15px/50px 'Noto Sans'; }
		.alt { left: 268px; top: 332px; height: 50px; padding: 0 24px; border-radius: 25px; border: 2px solid #173f31; font: 700 15px/46px 'Noto Sans'; }
		.hours { left: 40px; top: 408px; gap: 26px; font: 400 12.5px 'Noto Sans'; color: #4d6a5f; }
		.hours b { display: block; font: 600 21px 'URW Bookman'; color: #173f31; }
		.badge { left: 830px; top: 100px; width: 150px; background: #fff; border-radius: 18px; padding: 14px 16px; box-shadow: 0 10px 28px rgb(23 63 49 / 0.18); font: 400 12px 'Noto Sans'; transform: rotate(4deg); z-index: 3; }
		.badge b { display: block; font: 600 28px 'URW Bookman'; color: #ef6a4c; }
		.tiles { left: 40px; top: 488px; width: 920px; display: flex; gap: 14px; }
		.tile { flex: 1; display: flex; gap: 12px; align-items: center; background: #fff; border-radius: 18px; height: 82px; padding: 0 16px; }
		.tile i { width: 42px; height: 42px; border-radius: 50%; flex: none; }
		.tile strong { display: block; font: 600 16px 'URW Bookman'; }
		.tile span { font: 400 11.5px 'Noto Sans'; color: #6c857b; }
		`,
		`
		<header><div class="name">Quintal do Bicho</div><nav><span>Banho e tosa</span><span>Loja</span><span>Agenda</span><span>Contato</span></nav><div class="cart">Sacola · 2</div></header>
		<div class="a sun"></div>
		<div class="a blob">${img('cachorro', '45% 45%')}</div>
		<h1 class="a">Banho e tosa sem estresse</h1>
		<p class="a lead">Água morna, secagem com calma e aviso quando o seu bicho estiver pronto.</p>
		<div class="a cta">Agendar banho</div>
		<div class="a alt">Ver a loja</div>
		<div class="a hours row"><div><b>Seg a sáb</b>8h às 18h</div><div><b>Leva e traz</b>no bairro, com hora marcada</div></div>
		<div class="a badge">Banho a partir de<b>R$ 45</b>porte pequeno</div>
		<div class="a tiles">
			${tile('#ffd154', 'Banho', 'a partir de R$ 45')}
			${tile('#ef6a4c', 'Tosa', 'a partir de R$ 60')}
			${tile('#7fb8a2', 'Rações', 'cães e gatos')}
			${tile('#173f31', 'Acessórios', 'camas e brinquedos')}
		</div>`,
	);

// --- 8. Gym: custom system, class booking panel ---------------------------

// Share of the room in use by hour (6h to 21h), invented.
const load = [52, 78, 66, 40, 28, 24, 36, 30, 26, 34, 48, 72, 92, 84, 60, 38];
const chart = load
	.map((v, i) => `<div class="col"><i style="height:${v}px" class="${i === 11 ? 'now' : ''}"></i><span>${i + 6}h</span></div>`)
	.join('');
const lesson = (time, name, spots, full) => `<div class="l"><b>${time}</b><span>${name}</span><em class="${full ? 'full' : ''}">${spots}</em></div>`;

const ritmoNorte = () =>
	frame(
		'Ritmo Norte · área do aluno',
		`
		.site { background: #0c100f; color: #eef3ef; font-family: 'Ubuntu Sans'; }
		aside { position: absolute; left: 0; top: 0; width: 168px; height: 595px; background: #131917; border-right: 1px solid #232c29; padding: 26px 16px; }
		aside p { display: flex; gap: 10px; align-items: center; padding: 11px 12px; margin-bottom: 4px; border-radius: 9px; font-size: 14px; color: #93a39d; }
		aside p i { width: 12px; height: 12px; border-radius: 3px; border: 2px solid currentColor; }
		aside p.on { background: #c8f23c; color: #0c100f; font-weight: 700; }
		.name { left: 192px; top: 18px; font: 800 38px 'Ubuntu Sans'; font-stretch: condensed; text-transform: uppercase; font-style: italic; }
		.name span { color: #c8f23c; }
		.cta { left: 822px; top: 24px; width: 154px; height: 38px; border-radius: 8px; background: #c8f23c; color: #0c100f; text-align: center; font: 800 13px/38px 'Ubuntu Sans'; }
		.hero { left: 192px; top: 80px; width: 784px; height: 190px; border-radius: 14px; overflow: hidden; }
		.hero img { filter: brightness(1.9); }
		.shade { left: 192px; top: 80px; width: 784px; height: 190px; border-radius: 14px; background: linear-gradient(90deg, rgb(8 14 14 / 0.96) 38%, rgb(8 14 14 / 0.1) 75%); }
		h1 { left: 216px; top: 108px; width: 460px; font: 800 56px/0.98 'Ubuntu Sans'; font-stretch: condensed; text-transform: uppercase; }
		.lead { left: 216px; top: 230px; font-size: 13.5px; color: #c4d2cc; }
		.box { background: #151c1a; border: 1px solid #232c29; border-radius: 14px; }
		.stat { top: 286px; width: 150px; height: 88px; padding: 13px 16px; font-size: 11.5px; color: #93a39d; }
		.stat b { display: block; font: 800 32px 'Ubuntu Sans'; color: #eef3ef; }
		.graph { left: 192px; top: 390px; width: 482px; height: 185px; padding: 13px 16px; }
		h2 { font: 700 13px 'Ubuntu Sans'; display: flex; justify-content: space-between; }
		h2 small { font-weight: 400; color: #93a39d; }
		.cols { display: flex; gap: 7px; align-items: flex-end; height: 128px; margin-top: 10px; }
		.col { flex: 1; text-align: center; font-size: 9.5px; color: #7f908a; }
		.col i { display: block; border-radius: 4px 4px 0 0; background: #2f4a44; margin-bottom: 6px; }
		.col i.now { background: #c8f23c; }
		.table { left: 690px; top: 286px; width: 286px; height: 289px; padding: 15px 16px; }
		.l { display: flex; gap: 12px; align-items: center; padding: 14px 0; border-bottom: 1px solid #232c29; font-size: 13px; }
		.l b { width: 42px; color: #c8f23c; }
		.l span { flex: 1; }
		.l em { font-style: normal; font-size: 11px; padding: 3px 8px; border-radius: 8px; background: #23332f; }
		.l em.full { background: #3a2320; color: #ff9b85; }
		`,
		`
		<aside><p class="on"><i></i>Início</p><p><i></i>Aulas</p><p><i></i>Minhas reservas</p><p><i></i>Treinos</p><p><i></i>Planos</p><p><i></i>Avisos</p></aside>
		<div class="a name">Ritmo <span>Norte</span></div>
		<div class="a cta">Reservar aula</div>
		<div class="a hero">${img('halteres', '50% 55%')}</div>
		<div class="a shade"></div>
		<h1 class="a">Treine no seu horário</h1>
		<div class="a lead">Veja a lotação antes de sair de casa e reserve a sua aula.</div>
		<div class="a box stat" style="left:192px">Aulas hoje<b>12</b></div>
		<div class="a box stat" style="left:358px">Lotação agora<b>72%</b></div>
		<div class="a box stat" style="left:524px">Vagas às 18h<b>3</b></div>
		<div class="a box graph"><h2>Lotação por hora <small>hoje</small></h2><div class="cols">${chart}</div></div>
		<div class="a box table"><h2>Próximas aulas <small>sala 1 e 2</small></h2>
			${lesson('17:00', 'Funcional', '6 vagas')}
			${lesson('18:00', 'Força', '3 vagas')}
			${lesson('19:00', 'Ritmos', 'lotada', true)}
			${lesson('20:00', 'Mobilidade', '9 vagas')}
		</div>`,
	);

// --- Torre Z: a real screenshot of the site, in the same browser bar ------

export const torreZ = () => frame('Torre Z', '.site img { width: 1000px; height: 595px; }', '<img src="/torre-z.png" alt="">');

/** File name (in public/prestadores/) → page. */
export const sites = {
	'exemplo-flor-de-mel': florDeMel,
	'exemplo-bela-aurora': belaAurora,
	'exemplo-passo-leve': passoLeve,
	'exemplo-brasa-mansa': brasaMansa,
	'exemplo-espuma-azul': espumaAzul,
	'exemplo-dois-pentes': doisPentes,
	'exemplo-quintal-do-bicho': quintal,
	'exemplo-ritmo-norte': ritmoNorte,
};
