import { z } from 'astro/zod';
import { CATEGORY_IDS } from './categories.ts';
import { CITIES_WHEN_UNKNOWN, CITY_IDS } from './cities.ts';

// Provider showcase. Only providers who AUTHORIZED in writing get on the site (WhatsApp counts):
// keep the screenshot and put the date in `consentedAt`. Without a date the card cannot be 'ativo'
// and the build breaks. 'pendente' cards only show in `astro dev`, marked as drafts.
// Photos in public/prestadores/<slug>/ (webp ~800 px), sent by the provider.
// Never write here where the contact came from.

const data = [
	{
		// Signed up through the Tally form on 18/12/2026, 15:23, ticking the authorization ("Sim, autorizo").
		// Form name: "Comunicação visual Ltda"; the flyers show the brand "Ideia Comunicação Visual" (used on the card; confirm).
		// WhatsApp: the flyers' 71 99699-7645 (Rodrigo: the 71 98631-1698 in the form was a mistake). Services: form + flyers.
		slug: 'ideia-comunicacao-visual',
		name: 'Ideia Comunicação Visual',
		categories: ['comunicacao-visual'],
		description: 'Decoração de eletrodomésticos, película solar, adesivos em portas e janelas, envelopamento, banners e fachadas.',
		whatsapp: '5571996997645',
		photo: 'prestadores/ideia-comunicacao-visual.webp',
		fullPhoto: 'prestadores/ideia-comunicacao-visual-original.webp',
		longDescription: [
			'Fazemos *decoração de eletrodomésticos*, *películas solares* e *adesivos em portas e janelas*.',
			'',
			'*Comunicação visual*',
			'• Envelopamento veicular (carro, moto)',
			'• Eletrodomésticos (fogão, armário, geladeira, freezer)',
			'• Banners',
			'• Adesivo vinil, adesivo impresso com corte e sem corte',
			'• Fachadas em ACM',
			'',
			'*Gráfica e personalizados*',
			'• Copos e canecas personalizadas (porcelana)',
			'• Impressões A4 e A3',
			'• Cartão de visita',
			'• Camisas sublimadas, com impressão A3 e com DTF',
			'• Sublimação total (camisas, uniformes e muito mais) e DTF têxtil',
			'',
			'Serviços para terceirizados e venda normal também.',
			'',
			'Instagram: @visualideia84',
		].join('\n'),
		tags: ['ideia', 'comunicacao visual', 'adesivo de geladeira', 'adesivar geladeira', 'envelopar geladeira', 'pelicula de janela', 'insulfilm', 'adesivo de porta', 'adesivo de vidro', 'caneca', 'copo personalizado', 'camisa personalizada', 'uniforme', 'cartao de visita', 'banner', 'fachada'],
		status: 'ativo',
		consentedAt: '2026-12-18',
		tier: 'gratis',
	},
	{
		// Sent the title, text and WhatsApp on 15/12/2026; authorized in writing on WhatsApp on 18/12/2026, 15:22
		// ("Sim", Torre Z channels including the site). Photo: vinyl floor and baseboards he installed. No. 26 on the note 15b list.
		slug: 'pisos-bahia',
		name: 'Pisos Bahia',
		categories: ['piso'],
		description: 'Piso vinílico e rodapés para apartamentos, do revestimento ao acabamento final.',
		whatsapp: '5571997200168',
		photo: 'prestadores/pisos-bahia.webp',
		fullPhoto: 'prestadores/pisos-bahia-original.webp',
		longDescription: [
			'A *Pisos Bahia* é especializada em transformar ambientes, oferecendo soluções completas para apartamentos, desde a escolha dos revestimentos até os acabamentos finais.',
			'',
			'Trabalhamos com *pisos vinílicos, rodapés, grama sintética, painéis ripados, tapetes* e muito mais, sempre buscando unir qualidade, sofisticação e praticidade.',
			'',
			'Atendemos projetos residenciais, oferecendo produtos e soluções que valorizam cada espaço e deixam os apartamentos mais aconchegantes, modernos e elegantes.',
		].join('\n'),
		tags: ['pisos bahia', 'piso vinilico', 'vinilico', 'rodape', 'grama sintetica', 'painel ripado', 'ripado', 'tapete', 'piso laminado'],
		status: 'ativo',
		consentedAt: '2026-12-18',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 16/12/2026, 15:04 ("Autorizo sim", site and Instagram). Chat number 71 8887-4418;
		// contact WhatsApp he gave: 71 99292-8085. Photo: his studio's flyer (if studio architecture). Architecture: check the CAU before a full profile.
		slug: 'italo-fonseca-arquitetura',
		name: 'Ítalo Fonseca · Arquitetura e Interiores',
		categories: ['arquitetura'],
		cities: ['salvador', 'lauro-de-freitas'], // confirmed by him on 18/12/2026
		description: 'Projeto de interiores, decoração, modelagem e render 3D.',
		whatsapp: '5571992928085',
		photo: 'prestadores/italo-fonseca-arquitetura.webp',
		fullPhoto: 'prestadores/italo-fonseca-arquitetura-original.webp',
		longDescription: [
			'*Arquitetura com identidade e sensibilidade.*',
			'',
			'• Projeto de interiores',
			'• Decoração',
			'• Modelagem e render 3D',
			'',
			'if studio architecture · Arquitetura, interiores e design.',
		].join('\n'),
		tags: ['italo', 'fonseca', 'if studio', 'arquiteto', 'design de interiores', 'decoracao', 'decorador', 'render', 'modelagem 3d', 'projeto 3d', 'maquete eletronica'],
		status: 'ativo',
		consentedAt: '2026-12-16',
		tier: 'gratis',
	},
	{
		// Signed up through the Tally form on 18/12/2026, 13:55, ticking the authorization ("Sim, autorizo").
		// Name, services, cities, text and photo from the form. Architect (CAU) and engineer (CREA): check the registrations before a full profile.
		slug: 'eunice-lopes-arquitetura',
		name: 'Eunice Lopes Arquitetura & Engenharia',
		person: 'Eunice',
		categories: ['arquitetura', 'engenharia', 'vistoria'],
		cities: ['salvador', 'lauro-de-freitas'],
		description: 'Arquiteta e engenheira: projeto, reforma e gestão de obra residencial e comercial, do planejamento à entrega.',
		whatsapp: '5571988538901',
		photo: 'prestadores/eunice-lopes-arquitetura.webp',
		fullPhoto: 'prestadores/eunice-lopes-arquitetura-original.webp',
		longDescription: [
			'Sou *Eunice Lopes*, arquiteta e engenheira em Salvador.',
			'',
			'Faço *projeto, reforma e gestão de obra* para espaços residenciais e comerciais, do planejamento à entrega, com orçamento e etapas claros.',
			'',
			'Atendo quem comprou na planta, vai receber as chaves ou quer transformar um imóvel.',
		].join('\n'),
		tags: ['eunice', 'lopes', 'arquiteta', 'engenheira', 'projeto de reforma', 'gestao de obra', 'planta', 'imovel na planta', 'entrega das chaves', 'residencial', 'comercial'],
		status: 'ativo',
		consentedAt: '2026-12-18',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 15/12/2026, 22:42 ("Sim", site and Instagram). His text + business card.
		slug: 'geovane-carga-entulho',
		name: 'Geovane · Carga, Descarga e Entulho',
		categories: ['frete'],
		description: 'Carrega e descarrega materiais até o seu apartamento e faz o descarte de entulho.',
		whatsapp: '5571991738762',
		photo: 'prestadores/geovane-carga-entulho.webp',
		fullPhoto: 'prestadores/geovane-carga-entulho-original.webp',
		longDescription: [
			'• Carga e descarga de materiais (leva o material até o apartamento)',
			'• Descarte de entulho',
		].join('\n'),
		tags: ['geovane', 'carregador', 'ajudante', 'subir material', 'levar material', 'retirar entulho', 'jogar entulho', 'obra'],
		status: 'ativo',
		consentedAt: '2026-12-15',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 15/12/2026, 17:41 ("Sim", site and Instagram). Sent no name: title and text
		// taken from the flyer. Flyer WhatsApp (74 99924-3444); the chat shows 74 9924-3444. Area code 74: confirm they work in Salvador.
		slug: 'revestimento-banheiros',
		name: 'Revestimento e Acabamento de Banheiros',
		categories: ['piso', 'pedreiro'],
		description: 'Revestimento com acabamento caprichado para deixar seu banheiro mais bonito, seguro e moderno.',
		whatsapp: '5574999243444',
		photo: 'prestadores/revestimento-banheiros.webp',
		fullPhoto: 'prestadores/revestimento-banheiros-original.webp',
		longDescription: [
			'*Trabalho de qualidade em cada detalhe!*',
			'',
			'Seu banheiro mais bonito, seguro e moderno.',
			'',
			'• Revestimento com acabamento perfeito',
			'• Serviço rápido e eficiente',
			'• Limpeza e organização',
			'• Compromisso com o cliente',
			'',
			'Faça já seu orçamento!',
		].join('\n'),
		tags: ['banheiro', 'reforma de banheiro', 'revestimento', 'porcelanato', 'ceramica', 'azulejo', 'box', 'ralo', 'soleira', 'acabamento'],
		status: 'ativo',
		consentedAt: '2026-12-15',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 15/12/2026 ("Ok chefe", publish on the site and Instagram). His name and text.
		slug: 'barreto-pintura',
		name: 'Barreto Pintura',
		categories: ['pintura'],
		description: 'Pintura e acabamento em geral, qualquer tipo de textura.',
		whatsapp: '5571991016219',
		photo: 'prestadores/barreto-pintura.webp',
		fullPhoto: 'prestadores/barreto-pintura-original.webp',
		tags: ['barreto', 'pintor', 'textura', 'grafiato', 'massa corrida', 'acabamento', 'pintura residencial', 'pintura comercial'],
		status: 'ativo',
		consentedAt: '2026-12-15',
		tier: 'gratis',
	},
	{
		// Store. Authorized in writing on WhatsApp on 15/12/2026 ("Sim", publish on the site and Instagram). His text.
		// Photo: storefront cropped without the car parked in front (he asked to remove the car).
		slug: 'dichao-materiais',
		name: 'Dichão Materiais de Construção',
		person: 'Rafael',
		categories: ['materiais'],
		description: 'Loja de materiais de construção: minérios, materiais elétricos e hidráulicos. Da fundação ao acabamento.',
		whatsapp: '557140404834',
		photo: 'prestadores/dichao-materiais.webp',
		fullPhoto: 'prestadores/dichao-materiais-original.webp',
		longDescription: [
			'Trabalhamos com *minérios, materiais elétricos e hidráulicos*.',
			'',
			'Te ajudamos da fundação ao acabamento.',
			'',
			'Instagram: @dichaomateriais',
		].join('\n'),
		tags: ['dichao', 'rafael', 'loja', 'minerio', 'minerios', 'areia', 'brita', 'po de pedra', 'bloco', 'material eletrico', 'material hidraulico', 'fundacao', 'acabamento', 'caixa dagua', 'fortlev'],
		status: 'ativo',
		consentedAt: '2026-12-15',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 15/12/2026 (as reported by Rodrigo; keep the screenshot). Text taken from the flyer.
		slug: 'asa-servicos-construcoes',
		name: 'ASA Serviços e Construções',
		person: 'Anderson',
		categories: ['pedreiro', 'piso', 'pintura', 'gesso', 'eletrica', 'hidraulica'],
		description: 'Obra completa: porcelanato, revestimento, gesso, pintura, elétrica, hidráulica, esgoto, levante de parede e reboco.',
		whatsapp: '5571983390009',
		photo: 'prestadores/asa-servicos-construcoes.webp',
		fullPhoto: 'prestadores/asa-servicos-construcoes-original.webp',
		longDescription: [
			'*Obra completa, do começo ao acabamento.*',
			'',
			'• Porcelanato',
			'• Revestimento',
			'• Gesso',
			'• Pintura',
			'• Elétrica',
			'• Hidráulica',
			'• Esgoto',
			'• Levante (paredes)',
			'• Reboco',
			'',
			'Qualidade, agilidade e garantia.',
			'',
			'*Contato:* Anderson',
		].join('\n'),
		tags: ['asa', 'anderson', 'construcao', 'obra completa', 'porcelanato', 'revestimento', 'esgoto', 'levante', 'levantar parede', 'alvenaria', 'reboco', 'encanador'],
		status: 'ativo',
		consentedAt: '2026-12-15',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 14/12/2026, 19:00 ("Sim, autorizo"). Her text + services from the flyer.
		slug: 'anne-caroline-contabil',
		name: 'Anne Caroline Teles · Serviços Contábeis',
		categories: ['contabilidade'],
		description: 'Imposto de renda (IRPF e MEI), regularização de MEI e ME, guia DAS, parcelamento, dívida ativa e regularização de CPF.',
		whatsapp: '5571988251181',
		photo: 'prestadores/anne-caroline-contabil.webp',
		fullPhoto: 'prestadores/anne-caroline-contabil-original.webp',
		longDescription: [
			'*Serviços contábeis para você e para o seu negócio.*',
			'',
			'*Declaração de Imposto de Renda*',
			'• Pessoa física (IRPF)',
			'• Pessoa jurídica: declaração anual do MEI',
			'• Ajuste de pendências no CPF',
			'',
			'*Assessoria ao MEI*',
			'• Emissão de notas fiscais',
			'• Emissão da guia de impostos do MEI (DAS)',
			'• Controle financeiro',
			'• Precificação de serviços e produtos',
			'',
			'*Regularização*',
			'• Regularização de empresas MEI e ME',
			'• Parcelamento e dívida ativa',
			'• Regularização de CPF',
			'',
			'*Cálculos rescisórios e folha de pagamento*',
			'• Cálculos de rescisão',
			'• Gestão de folha de pagamento',
			'',
			'Instagram: @annecarolineteles',
		].join('\n'),
		tags: ['anne', 'caroline', 'teles', 'contabilidade', 'imposto de renda', 'irpf', 'declaracao do mei', 'das', 'nota fiscal', 'rescisao', 'folha de pagamento', 'divida ativa', 'parcelamento', 'cpf irregular', 'regularizar cpf', 'me', 'microempresa'],
		status: 'ativo',
		consentedAt: '2026-12-14',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 14/12/2026, 08:32 ("sim"). Text taken from her flyer.
		slug: 'cl-vidros',
		name: 'CL Vidros',
		categories: ['vidracaria'],
		description: 'Vidros temperados, esquadrias de alumínio, box para banheiro, guarda-corpo, escadas, portas e prateleiras de vidro.',
		whatsapp: '5571993498563',
		photo: 'prestadores/cl-vidros.webp',
		fullPhoto: 'prestadores/cl-vidros-original.webp',
		longDescription: [
			'*Soluções em vidros e esquadrias de alumínio*, do projeto à instalação.',
			'',
			'• Vidros temperados',
			'• Esquadrias de alumínio',
			'• Box para banheiro',
			'• Guarda-corpo',
			'• Escadas de vidro',
			'• Portas e fechamentos',
			'• Prateleiras de vidro',
			'',
			'Materiais de alta qualidade, medição exata, serviço com garantia e equipe especializada.',
		].join('\n'),
		tags: ['cl vidros', 'vidracaria', 'janela', 'porta de vidro', 'fechamento de varanda', 'sacada', 'prateleira de vidro', 'escada de vidro'],
		status: 'ativo',
		consentedAt: '2026-12-14',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 14/12/2026, 07:53 ("Sim"). Confirmed the WhatsApp is the chat number (area code 75).
		slug: 'dg-decorr',
		name: 'DG Decorr',
		categories: ['pintura'],
		description: 'Pintura residencial, acabamento fino, efeitos decorativos e todo tipo de textura.',
		whatsapp: '5575988340543',
		photo: 'prestadores/dg-decorr.webp',
		fullPhoto: 'prestadores/dg-decorr-original.webp',
		tags: ['dg decor', 'pintor', 'textura', 'grafiato', 'efeito decorativo', 'cimento queimado', 'massa corrida', 'lixamento', 'acabamento'],
		status: 'ativo',
		consentedAt: '2026-12-14',
		tier: 'gratis',
	},
	{
		// Adenilton authorized in writing on WhatsApp on 13/12/2026, 19:20 ("Sim"). Instagram on the flyer: image only.
		slug: 'adenilton-montador',
		name: 'Adenilton Cerqueira · Montador de Móveis',
		person: 'Adenilton',
		categories: ['montagem'],
		description: 'Montagem, desmontagem e instalação de móveis, TVs, varal e mais. Também faz reparos e trocas.',
		whatsapp: '5571988677613',
		photo: 'prestadores/adenilton-montador.webp',
		fullPhoto: 'prestadores/adenilton-montador-original.webp',
		tags: ['montador de moveis', 'desmontagem', 'guarda-roupa', 'painel de tv', 'suporte de tv', 'instalar tv', 'varal', 'armario', 'reparo de movel'],
		status: 'ativo',
		consentedAt: '2026-12-13',
		tier: 'gratis',
	},
	{
		// Authorized on 14/12/2026 (as reported by Rodrigo). Title, text and both WhatsApp numbers sent by him.
		// The card has a single button: the first number; the second one is written in the full text.
		slug: 'sena-faz-tudo',
		name: 'Sena Faz Tudo · Reparos e Instalações',
		categories: ['reparos', 'hidraulica', 'eletrica'],
		cities: ['salvador', 'lauro-de-freitas'],
		description: 'Pequenos reparos e instalações: suporte de TV, cortinas, chuveiros, torneiras, vasos, máquinas de lavar e tomadas.',
		whatsapp: '5571988653571',
		photo: 'prestadores/sena-faz-tudo.webp',
		fullPhoto: 'prestadores/sena-faz-tudo-original.webp',
		longDescription: [
			'A Sena Faz Tudo trabalha com pequenos reparos, manutenção e instalações residenciais em geral, oferecendo serviços de elétrica, hidráulica e serviços diversos.',
			'',
			'Realizamos instalação de suportes para TV, cortinas, varões, trilhos suíços, persianas, torneiras, duchas, chuveiros, vasos sanitários convencionais e monobloco, kits de banheiro, máquinas de lavar, lava e seca, lava-louças, depuradores (sugar), tomadas simples e inteligentes, além de adequações de tubulações e pontos de instalação.',
			'',
			'Nosso compromisso é oferecer serviços com qualidade, responsabilidade, organização e capricho em cada detalhe, buscando sempre a satisfação dos clientes.',
			'',
			'*WhatsApp:* (71) 98865-3571 / (71) 99148-0632',
			'*Área de atendimento:* Salvador, Lauro de Freitas e demais cidades da Região Metropolitana de Salvador.',
		].join('\n'),
		tags: ['sena', 'faz tudo', 'marido de aluguel', 'suporte de tv', 'instalar tv', 'cortina', 'varao', 'trilho suico', 'persiana', 'torneira', 'ducha', 'chuveiro', 'vaso sanitario', 'kit de banheiro', 'maquina de lavar', 'lava e seca', 'lava-loucas', 'depurador', 'tomada inteligente'],
		status: 'ativo',
		consentedAt: '2026-12-14',
		tier: 'gratis',
	},
	{
		// Charles (Rodrigo's church brother) authorized on 14/12/2026, according to Rodrigo. Ask for the "autorizo" in writing on WhatsApp.
		// Text written by Rodrigo/Claude from his flyer (he did not prepare one).
		slug: 'marido-de-aluguel',
		name: 'Marido de Aluguel · Pequenos Serviços',
		// His name only in the WhatsApp greeting (not shown on the card, at Rodrigo's request).
		person: 'Charles',
		categories: ['reparos', 'hidraulica', 'eletrica'],
		description: 'Marido de aluguel: troca de chuveiro, desentupimento, vazamentos, elétrica, fechaduras, varal e cortinas e outros pequenos reparos.',
		whatsapp: '5571987951989',
		photo: 'prestadores/charles-marido-de-aluguel.webp',
		fullPhoto: 'prestadores/charles-marido-de-aluguel-original.webp',
		longDescription: [
			'*Pequenos serviços para o dia a dia da sua casa*, com rapidez, segurança e capricho.',
			'',
			'• Troca de chuveiro e resistência',
			'• Desentupimento de pia, caixa de gordura e vaso sanitário',
			'• Vazamentos de água, internos e externos',
			'• Instalação elétrica',
			'• Instalação de ar-condicionado',
			'• Troca de fechadura de porta',
			'• Limpeza de tanques e caixas de água',
			'• Troca de borracha de geladeira',
			'• Fixação de varal de roupas e cortinas',
			'• Conserto de transmissão com defeito',
			'',
			'Atendimento residencial e personalizado. Chame no WhatsApp e conte o que precisa.',
		].join('\n'),
		tags: ['chuveiro', 'resistencia', 'desentupimento', 'desentupir', 'vaso sanitario', 'caixa de gordura', 'vazamento', 'fechadura', 'caixa d agua', 'limpeza de caixa d agua', 'borracha de geladeira', 'varal', 'cortina', 'instalacao de ar', 'ar condicionado'],
		status: 'ativo',
		consentedAt: '2026-12-14',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp ("Sim", at 16:06). The chat does not show the day: recorded 14/12/2026, when it arrived.
		slug: 'dias-planejados',
		name: 'Dias Planejados',
		categories: ['marcenaria'],
		description: 'Móveis planejados e sob medida.',
		whatsapp: '5571992276030',
		photo: 'prestadores/dias-planejados.webp',
		tags: ['dias moveis planejados', 'moveis sob medida', 'armario', 'cozinha planejada', 'guarda-roupa planejado', 'marceneiro'],
		status: 'ativo',
		consentedAt: '2026-12-14',
		tier: 'gratis',
	},
	{
		// Maria Clara (cousin of Rodrigo's wife) authorized in writing on 09/12/2026, 14:35 ("Sim, autorizo.").
		// Data taken from the business Instagram (@lucydecoracoesdefestas), at her request. WhatsApp: the one in the bio.
		// Photo: 1st-birthday decoration; the child's name on the stand was blurred.
		slug: 'lucy-decoracoes-de-festas',
		name: 'Lucy Decorações de Festas',
		categories: ['festas'],
		description: 'Decoração de festas e balões orgânicos, kits pegue e monte. Mais de 25 anos decorando sonhos.',
		whatsapp: '5571988209494',
		photo: 'prestadores/lucy-decoracoes-de-festas.webp',
		fullPhoto: 'prestadores/lucy-decoracoes-de-festas-original.webp',
		longDescription: [
			'*Decoração de Festas*',
			'',
			'🧡 Mais de 25 anos decorando sonhos',
			'🧡 Decorações e balões orgânicos',
			'🧡 Kits pegue e monte',
			'',
			'Vamos planejar seu evento? Decoração infantil, adulto, chá de bebê e mais.',
		].join('\n'),
		tags: ['lucy', 'decoracao', 'decoracao de festa', 'baloes', 'balao organico', 'arco de baloes', 'pegue e monte', 'aniversario', 'festa infantil', 'cha de bebe'],
		status: 'ativo',
		consentedAt: '2026-12-09',
		tier: 'gratis',
	},
	{
		// Mr. Mário authorized in writing on WhatsApp on 10/12/2026, 19:48 ("Pode colocar"). No. 11 on the note 15 list (8x).
		// Photo sent by him (with 2 colleagues): cropped to him only, without the others' faces. Instagram mentioned only as text in the popover.
		slug: 'j-mario-construcao',
		name: 'J Mário Construção',
		person: 'Mário',
		categories: ['pedreiro', 'pintura'],
		description: 'Serviços de pedreiro, pintura e drywall.',
		// Text from his Instagram (bio), with the @ only as text, no link.
		longDescription: [
			'*Mario Carvalho · J Mario Construção*',
			'Salvador, Bahia',
			'',
			'Serviços 👷',
			'• Pedreiro',
			'• Pintor',
			'• Drywall',
			'',
			'📲 Contato: (71) 99283-0201',
			'Instagram: @mariocarvalho216',
		].join('\n'),
		whatsapp: '5571992830201',
		photo: 'prestadores/j-mario-construcao.webp',
		fullPhoto: 'prestadores/j-mario-construcao-original.webp',
		tags: ['sr mario', 'mario', 'mario carvalho', 'pedreiro', 'drywall', 'parede de drywall', 'reforma', 'pintor'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Wesley authorized in writing on WhatsApp on 10/12/2026, 19:22 ("Sim"). No. 4 on the note 15 list (14x in the group).
		slug: 'ws-eletrica',
		name: 'WS Elétrica',
		person: 'Wesley',
		categories: ['eletrica'],
		description: 'Elétrica predial e residencial.',
		whatsapp: '5571992025833',
		photo: 'prestadores/ws-eletrica.webp',
		tags: ['eletricista', 'wesley servicos eletricos', 'instalacao eletrica', 'predial', 'residencial', 'tomada', 'disjuntor', 'quadro de luz'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Maicon authorized in writing on WhatsApp on 10/12/2026. No. 7 on the note 15 list (10x in the group).
		// Instagram: do not add (Rodrigo's request). Phone from the note 15 list: confirm.
		slug: 'maicon-matos-gesso',
		name: 'Maicon Matos Gesso',
		person: 'Maicon Matos',
		categories: ['gesso'],
		description: 'Gesso liso, sancas, barrados e rebaixamento decorado.',
		whatsapp: '5571991286779',
		photo: 'prestadores/maicon-matos-gesso.webp',
		tags: ['gesseiro', 'sanca', 'barrado', 'rebaixamento', 'gesso liso', 'forro'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Tribo Gelada: mesma empresa, dois cards a pedido dela (contatos e faturamento separados).
		// Authorized in writing on WhatsApp on 10/12/2026 ("Sim, autorizo!"). Instagram @tribogelada: full profile only.
		slug: 'tribo-gelada-delivery',
		name: 'Tribo Gelada · Açaí e tapioca',
		categories: ['comida'],
		description: 'Açaí cremoso e tapioca em Salvador, com delivery. Monte o seu do seu jeito: aqui o cacique é você!',
		whatsapp: '5571993155091',
		photo: 'prestadores/tribo-gelada-delivery.webp',
		fullPhoto: 'prestadores/tribo-gelada-delivery-original.webp',
		tags: ['acai', 'tapioca', 'delivery', 'geladinho', 'sobremesa', 'tribo gelada'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Tribo Gelada, events card (contact: Fernanda). Same authorization of 10/12/2026.
		slug: 'tribo-gelada-eventos',
		name: 'Tribo Gelada · Açaí para eventos',
		person: 'Fernanda',
		categories: ['festas', 'comida'],
		description: 'Carrinho de açaí para aniversários, casamentos, noivados, chá de casa nova, chá de bebê e festas, com equipe uniformizada.',
		whatsapp: '5571984242591',
		photo: 'prestadores/tribo-gelada-eventos.webp',
		fullPhoto: 'prestadores/tribo-gelada-eventos-original.webp',
		longDescription:
			'Levamos o melhor açaí da tribo para o seu evento: um carrinho completo para surpreender seus convidados.\n\nTambém realizamos eventos como casamentos, chá de casa nova, aniversários, noivados e festas em geral.\n\nEquipe uniformizada e treinada, copos de açaí personalizados na hora e produtos de qualidade. Consulte a disponibilidade para a sua data!',
		tags: ['acai', 'carrinho de acai', 'casamento', 'aniversario', 'noivado', 'cha de bebe', 'cha de casa nova', 'evento', 'tribo gelada'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Thamirez authorized in writing on WhatsApp on 10/12/2026. Text and photo sent by her.
		// Veterinary: check the CRMV advertising rules (registration number in the ad?) before activating.
		slug: 'thamirez-amorim',
		name: 'Thamirez Amorim · Veterinária a domicílio',
		person: 'Thamirez Amorim',
		categories: ['veterinaria'],
		description: 'Veterinária a domicílio para cães e gatos: consultas, vacinas, testes rápidos, microchip, atestados de saúde e viagem e coleta de exames.',
		whatsapp: '5571997297251',
		photo: 'prestadores/thamirez-amorim.webp',
		fullPhoto: 'prestadores/thamirez-amorim-original.webp',
		longDescription:
			[
				'*Thamirez Amorim | Médica Veterinária a Domicílio*',
				'',
				'Ofereço atendimento veterinário domiciliar para cães e gatos, proporcionando cuidado, conforto e praticidade aos tutores e seus animais. Realizo consultas clínicas, vacinação, testes rápidos, microchipagem, emissão de atestados de saúde e viagem, curativos e coleta de exames laboratoriais. Meu objetivo é oferecer um atendimento individualizado, com atenção às necessidades de cada paciente, promovendo saúde, prevenção e bem-estar em todas as fases da vida.',
				'',
				'*Agendamentos e informações:*',
				'📲 WhatsApp: (71) 99729-7251',
				'🌐 Instagram: @vet.thamirez',
			].join('\n'),
		tags: ['medica veterinaria', 'atendimento domiciliar', 'consulta em casa', 'curativo', 'exames', 'atestado de viagem'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Wesley replied "MANDA BALA" to the authorization request on WhatsApp on 10/12/2026.
		// Text and photo sent by him on 10/12/2026 (AI-generated photo, chosen by him).
		slug: 'ibw-tecnologia',
		name: 'IBW Tecnologia',
		person: 'Wesley',
		categories: ['informatica'],
		cities: ['salvador', 'lauro-de-freitas'],
		description: 'Assistência técnica e loja de informática: conserto de notebook e PC, placa-mãe, upgrade de SSD e memória, e notebooks com garantia.',
		whatsapp: '5571987465932',
		photo: 'prestadores/ibw-tecnologia.webp',
		fullPhoto: 'prestadores/ibw-tecnologia-original.webp',
		longDescription:
			'Somos uma assistência técnica e loja de informática especializada em computadores e notebooks em Lauro de Freitas – BA. Realizamos venda de notebooks novos e seminovos revisados com garantia, além de consultoria de compra, manutenção, diagnóstico e reparo avançado de placa-mãe, placa de vídeo e carcaça. Também oferecemos upgrades de SSD e memória RAM, formatação e recuperação de arquivos. Cada máquina passa por análise técnica rigorosa em bancada e testes de estabilidade antes da entrega. Contamos com laboratório completo para garantir soluções seguras e eficientes.\n\n📍 Atendimento em Lauro de Freitas e região metropolitana de Salvador.\n📞 Solicite seu orçamento ou cotação.',
		tags: ['ibw', 'loja de informatica', 'notebook novo', 'consultoria de compra', 'carcaca'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Own page (model B, services), the paid-tier demo. Service, stage and question copy:
		// Rodrigo's draft, adjust whenever he wants (price and timing only in the quote, nothing promised here).
		slug: 'rodrigo-soares',
		name: 'Rodrigo Soares · Desenvolvedor',
		person: 'Rodrigo Soares',
		categories: ['sites'],
		cities: ['salvador', 'lauro-de-freitas'],
		description: 'Fiz este site. Faço sites, landing pages e sistemas para o seu negócio.',
		whatsapp: '5571987784959',
		// Same file as the /sobre/ page: square crop approved by him. Top alignment keeps the face visible in the 4:3 frames.
		photo: 'sobre-rodrigo-quadrada.webp',
		photoPosition: 'top',
		tags: ['fez este site', 'site', 'landing page', 'sistema', 'loja virtual', 'desenvolvedor', 'programador'],
		status: 'ativo',
		consentedAt: '2026-12-09',
		tier: 'pagina',
		instagram: '@rodrigosoares.dev',
		// Carousel: his photo first, then Unsplash photos (Unsplash License; replace with own photos when available).
		photos: [
			'sobre-rodrigo-quadrada.webp',
			'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=900&h=675&q=75',
			'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=900&h=675&q=75',
		],
		neighborhood: 'Salvador e Lauro de Freitas',
		serviceArea: 'Salvador e Lauro de Freitas, presencial ou online. Atendo também clientes de outras cidades por videochamada e WhatsApp.',
		longDescription:
			'Sou desenvolvedor em Salvador. Criei o Torre Z, este guia de prestadores com a calculadora de reforma, e faço o mesmo para o seu negócio: um lugar na internet onde o cliente entende o que você faz e chama direto no WhatsApp.\n\nPrefiro conversar antes de propor qualquer coisa. Cada negócio é diferente, então o orçamento sai depois de saber o que você precisa.',
		services: [
			{ photo: 'prestadores/servico-pagina-torre-z.webp', title: 'Página no Torre Z', text: 'Uma página só sua dentro do guia, com seus serviços, fotos, Instagram e botão de WhatsApp. É o jeito mais rápido de começar.' },
			{ photo: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=900&h=675&q=75', title: 'Landing page', text: 'Uma página única e objetiva para divulgar um serviço, um produto ou uma promoção, pensada para o cliente chamar no WhatsApp.' },
			{ photo: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=900&h=675&q=75', title: 'Site completo com domínio próprio', text: 'Site com várias páginas, o seu endereço na internet (.com.br) e boa aparência no celular, para o Google encontrar o seu negócio.' },
			{ photo: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&h=675&q=75', title: 'Sistema sob medida', text: 'Cardápio com carrinho que manda o pedido pelo WhatsApp, formulários, cálculos, painéis e outras ferramentas feitas para a sua rotina.' },
			{ photo: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&h=675&q=75', title: 'Manutenção e atualizações', text: 'Troca de preços, fotos e textos, e ajustes depois que o site está no ar, para você não depender de ninguém para mudar uma informação.' },
		],
		stages: [
			{ title: 'Conversa', text: 'Você me conta o que faz, para quem e o que quer que o cliente faça ao chegar na página.' },
			{ title: 'Proposta', text: 'Mando o que será feito, o valor e o prazo, por escrito, antes de começar.' },
			{ title: 'Desenvolvimento', text: 'Monto a página com os seus textos e fotos e mostro o andamento pelo WhatsApp.' },
			{ title: 'Revisão', text: 'Você confere, pede os ajustes e só publico quando estiver do seu jeito.' },
			{ title: 'No ar', text: 'Publico e explico como pedir mudanças depois.' },
		],
		projects: [
			{
				title: 'Torre Z',
				text: 'Este site: guia de prestadores de Salvador e Lauro de Freitas e calculadora de reforma para casa e apartamento. Feito do zero, grátis para quem usa.',
				link: 'https://torrez.com.br/',
				photo: 'og/torre-z.png',
			},
		],
		questions: [
			{ question: 'Quanto custa?', answer: 'Depende do que você precisa. Depois da conversa eu mando o valor por escrito, sem compromisso.' },
			{ question: 'Em quanto tempo fica pronto?', answer: 'O prazo vai na proposta, porque muda com o tamanho do projeto. Uma página simples é mais rápida do que um sistema.' },
			{ question: 'Preciso ter domínio e hospedagem?', answer: 'Não precisa chegar com nada. Eu oriento o registro do endereço e a publicação, e explico o que tem custo e o que não tem.' },
			{ question: 'Depois de pronto, consigo mudar preços e fotos?', answer: 'Sim. Você me pede pelo WhatsApp e eu atualizo, ou combinamos uma forma de você mesmo editar.' },
			{ question: 'Os pedidos passam por você?', answer: 'Não. O cliente chama você direto no WhatsApp, e o pagamento é entre vocês dois.' },
		],
	},
	{
		// Viviane authorized in writing on 10/12/2026, 08:42 ("Autorizo sim"), from number 71 99301-2737.
		// Contact started with her fiancé (71 98875-3159). Card WhatsApp: hers, for sales (confirmed on 10/12). Title and text sent by her.
		slug: 'batatae', // card address: torrez.com.br/guia-prestadores/#batatae
		name: 'Batataê!',
		person: 'Viviane Santos',
		categories: ['comida'],
		description: 'Batatas recheadas cremosas e caprichadas, sobremesas variadas e brigadeiros gourmet. Faça sua encomenda!',
		// As she wrote it on WhatsApp: *bold* becomes bold in the popover, and line breaks are kept.
		longDescription: [
			'🥔 *Sabor, cremosidade e muito recheio!* ❤️',
			'',
			'Batatas recheadas preparadas com ingredientes selecionados, muito capricho e aquele sabor que conquista na primeira garfada!',
			'',
			'E para adoçar seu dia, também temos sobremesas variadas e brigadeiros gourmet. 🍫🍓',
			'',
			'*Qualidade, sabor e carinho em cada pedido. Faça já sua encomenda!* 😋',
		].join('\n'),
		whatsapp: '5571993012737',
		photo: 'prestadores/viviane-santos.webp',
		tags: ['batatae', 'batata recheada', 'batata no pote', 'brigadeiro', 'brigadeiro gourmet', 'doces', 'lanche', 'sobremesas', 'encomenda', 'viviane santos'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp on 09/12/2026, 22:01 ("Eu Martim dias autorizo..."). Cover photo sent by him.
		slug: 'martim-dias',
		name: 'Martim Dias · Gesso Designer',
		person: 'Martim Dias',
		categories: ['gesso', 'eletrica', 'pintura'],
		description: 'Gesso liso, sanca e decoração de teto, perfil de LED, automação residencial, elétrica e pintura.',
		whatsapp: '5571993451901',
		photo: 'prestadores/martim-dias.webp',
		fullPhoto: 'prestadores/martim-dias-original.webp',
		tags: ['transformando ambientes', 'gesseiro', 'casa inteligente', 'alexa', 'iluminacao'],
		status: 'ativo',
		consentedAt: '2026-12-09',
		tier: 'gratis',
	},
	{
		// Authorized in writing on WhatsApp ("Autorizado 100%"). Cover photo sent by her (10/12), cropped square.
		// Engineering: check the CREA-BA registration before offering a full profile or badge.
		slug: 'vistoria-imovel-novo',
		name: 'Vistoria de Imóvel Novo e Acompanhamento de Reformas',
		categories: ['vistoria', 'engenharia'],
		description: 'Engenharia civil: vistoria antes de receber as chaves, com fotos e relatório técnico, e acompanhamento de pequenas reformas.',
		// Full text sent by the provider (shows in the "ler mais" popover).
		longDescription:
			'Atuação em Engenharia Civil com foco em vistorias técnicas de imóveis novos e acompanhamento de pequenas reformas residenciais. As vistorias contemplam a inspeção detalhada dos ambientes visando identificar falhas construtivas, vícios aparentes e inconformidades antes do recebimento das chaves. O serviço inclui registro fotográfico das ocorrências e elaboração de relatório técnico. Também realizo acompanhamento de pequenas reformas, com orientação técnica, fiscalização da execução e verificação da qualidade dos serviços.',
		whatsapp: '5571988472724',
		photo: 'prestadores/vistoria-imovel-novo.webp',
		fullPhoto: 'prestadores/vistoria-imovel-novo-original.webp',
		tags: ['vistoria de entrega', 'falhas construtivas', 'vicios aparentes', 'recebimento do imovel'],
		status: 'ativo',
		consentedAt: '2026-12-10',
		tier: 'gratis',
	},
	{
		// Signed up through the Tally form on 20/12/2026, ticking "Sim, autorizo". Services and cities from the form.
		slug: 'marival-pedreiro',
		name: 'Marival · Pedreiro',
		categories: ['piso', 'pedreiro'],
		cities: ['salvador', 'lauro-de-freitas'],
		description: 'Assentamento de piso, porcelanato e serviço de pedreiro em geral.',
		whatsapp: '5571986111305',
		photo: 'prestadores/marival-pedreiro.webp',
		longDescription: [
			'*Assentamento de piso e porcelanato*',
			'',
			'Serviço de pedreiro em geral para o seu apartamento ou casa.',
			'',
			'Faça já seu orçamento!',
		].join('\n'),
		tags: ['marival', 'pedreiro', 'assentamento de piso', 'porcelanato', 'piso', 'pedreiro em geral', 'obra', 'reforma'],
		status: 'ativo',
		consentedAt: '2026-12-20',
		tier: 'gratis',
	},
	{
		// Signed up through the Tally form on 22/12/2026, ticking "Sim, autorizo". Services and cities from the latest submission.
		// Engineering: check the CREA registration before offering a full profile or badge.
		slug: 'graziele-souza-engenharia',
		name: 'Graziele Souza · Engenharia',
		person: 'Graziele',
		categories: ['vistoria', 'engenharia'],
		cities: ['salvador', 'lauro-de-freitas', 'simoes-filho'],
		description: 'Engenharia: vistoria de imóveis novos, reforma e construção de casas e apartamentos e regularização de imóveis.',
		whatsapp: '5571982621320',
		photo: 'prestadores/graziele-souza-engenharia.webp',
		fullPhoto: 'prestadores/graziele-souza-engenharia-original.webp',
		photoPosition: 'top',
		longDescription: [
			'*Engenharia*',
			'• Vistoria de imóveis novos',
			'• Reforma e construção de casa e apartamento',
			'• Regularização de imóveis',
		].join('\n'),
		tags: ['graziele', 'engenheira', 'vistoria de imovel novo', 'reforma', 'construcao', 'casa', 'apartamento', 'regularizacao de imoveis'],
		status: 'ativo',
		consentedAt: '2026-12-22',
		tier: 'gratis',
	},
];

const service = z.object({ title: z.string().min(1), text: z.string().min(1), photo: z.string().optional() });
// Extra links at the top of the own page (GitHub, LinkedIn, site, YouTube...). The icon comes from the address.
const link = z.object({ label: z.string().min(1), url: z.url() });
// Model B (services): service stages, portfolio projects and FAQ of the own page.
const stage = z.object({ title: z.string().min(1), text: z.string().min(1) });
const project = z.object({ title: z.string().min(1), text: z.string().min(1), link: z.url().optional(), photo: z.string().optional() });
const question = z.object({ question: z.string().min(1), answer: z.string().min(1) });

const providerSchema = z
	.object({
		slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug: lowercase letters, digits and hyphens'),
		name: z.string().min(2),
		// Name of whoever answers, when the card uses the service/business name. Goes into the WhatsApp greeting.
		person: z.string().optional(),
		categories: z.array(z.enum(CATEGORY_IDS)).min(1),
		description: z.string().min(5).max(140, 'card description: one line (up to 140 characters)'),
		neighborhood: z.string().optional(),
		// Cities served (showcase filter). Unspecified: Salvador only. Lauro only for those who confirmed.
		cities: z.array(z.enum(CITY_IDS)).min(1).default(CITIES_WHEN_UNKNOWN),
		whatsapp: z.string().regex(/^55\d{10,11}$/, 'whatsapp: digits only, starting with 55'),
		photo: z.string().optional(),
		// Full photo, without the card's square crop: shows when tapping the photo (popover). Without it, `photo` is used.
		fullPhoto: z.string().optional(),
		// Portrait photo or art (flyer): the card photo fills the frame and is aligned to the top, so the face or title stays visible. Without it, the default crop.
		photoPosition: z.enum(['top']).optional(),
		tags: z.array(z.string()).default([]),
		// 'pendente' = draft (no authorization yet): only shows in `astro dev`, never on the production site.
		status: z.enum(['pendente', 'ativo']),
		consentedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use YYYY-MM-DD').nullable(),
		tier: z.enum(['gratis', 'pagina']),
		// Only for those with a full page ('pagina' tier):
		instagram: z.string().optional(),
		linkedin: z.url().optional(),
		site: z.url().optional(),
		longDescription: z.string().optional(),
		services: z.array(service).optional(),
		links: z.array(link).optional(),
		stages: z.array(stage).optional(),
		projects: z.array(project).optional(),
		questions: z.array(question).optional(),
		photos: z.array(z.string()).optional(),
		serviceArea: z.string().optional(),
	})
	.refine((p) => p.status !== 'ativo' || p.consentedAt !== null, {
		message: 'an active card needs consentedAt (written authorization)',
	})
	.refine((p) => p.tier !== 'pagina' || ((p.services?.length ?? 0) > 0 && !!p.serviceArea), {
		message: 'a full page needs services and a service area',
	});

export type Provider = z.infer<typeof providerSchema>;

const items = z
	.array(providerSchema)
	.refine((l) => new Set(l.map((p) => p.slug)).size === l.length, { message: 'duplicate slug' })
	.parse(data);

/** Everyone, including pending. Use `visibleProviders` in pages. */
export const providers: Provider[] = items;

/**
 * Order: full profiles (golden, 'pagina' tier) first; within each group, alphabetical order.
 * Rodrigo's decision on 10/12/2026 (before, the full page did not move up the list).
 */
const sortProviders = (l: Provider[]) =>
	[...l].sort((a, b) => Number(b.tier === 'pagina') - Number(a.tier === 'pagina') || a.name.localeCompare(b.name, 'pt-BR'));

/**
 * Production site: active cards only (with authorization).
 * `astro dev`: drafts (pending) too, marked on the card, to check before publishing.
 * (The fictional sample cards were removed on 11/12/2026: the showcase already has real providers.)
 */
export const visibleProviders = (dev: boolean): Provider[] =>
	sortProviders(items.filter((p) => p.status === 'ativo' || (dev && p.status === 'pendente')));
