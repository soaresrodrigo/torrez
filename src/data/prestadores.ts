import { z } from 'astro/zod';
import { IDS_CATEGORIAS } from './categorias.ts';
import { CIDADES_SEM_INFORMACAO, IDS_CIDADES } from './cidades.ts';

// Vitrine de prestadores. Só entra no site quem AUTORIZOU por escrito (WhatsApp vale):
// guarde o print e ponha a data em `consentimento_em`. Sem data, o card não pode ficar 'ativo'
// e o build quebra. Cards 'pendente' aparecem só no `astro dev`, marcados como rascunho.
// Fotos em public/prestadores/<slug>/ (webp ~800 px), enviadas pelo próprio prestador.
// Nunca escrever aqui de onde veio o contato.

const dados = [
	{
		// Autorizou por escrito no WhatsApp em 15/12/2026, 22:42 ("Sim", site e Instagram). Texto dele + cartão de visita.
		slug: 'geovane-carga-entulho',
		nome: 'Geovane · Carga, Descarga e Entulho',
		categorias: ['frete'],
		descricao: 'Carrega e descarrega materiais até o seu apartamento e faz o descarte de entulho.',
		whatsapp: '5571991738762',
		foto: 'prestadores/geovane-carga-entulho.webp',
		fotoOriginal: 'prestadores/geovane-carga-entulho-original.webp',
		descricaoLonga: [
			'• Carga e descarga de materiais (leva o material até o apartamento)',
			'• Descarte de entulho',
		].join('\n'),
		tags: ['geovane', 'carregador', 'ajudante', 'subir material', 'levar material', 'retirar entulho', 'jogar entulho', 'obra'],
		status: 'ativo',
		consentimento_em: '2026-12-15',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp em 15/12/2026, 17:41 ("Sim", site e Instagram). Não mandou nome: título e texto
		// tirados do folheto. WhatsApp do folheto (74 99924-3444); a conversa aparece como 74 9924-3444. DDD 74: confirmar se atende Salvador.
		slug: 'revestimento-banheiros',
		nome: 'Revestimento e Acabamento de Banheiros',
		categorias: ['piso', 'pedreiro'],
		descricao: 'Revestimento com acabamento caprichado para deixar seu banheiro mais bonito, seguro e moderno.',
		whatsapp: '5574999243444',
		foto: 'prestadores/revestimento-banheiros.webp',
		fotoOriginal: 'prestadores/revestimento-banheiros-original.webp',
		descricaoLonga: [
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
		consentimento_em: '2026-12-15',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp em 15/12/2026 ("Ok chefe", publicar no site e no Instagram). Nome e texto dele.
		slug: 'barreto-pintura',
		nome: 'Barreto Pintura',
		categorias: ['pintura'],
		descricao: 'Pintura e acabamento em geral, qualquer tipo de textura.',
		whatsapp: '557191016219',
		foto: 'prestadores/barreto-pintura.webp',
		fotoOriginal: 'prestadores/barreto-pintura-original.webp',
		tags: ['barreto', 'pintor', 'textura', 'grafiato', 'massa corrida', 'acabamento', 'pintura residencial', 'pintura comercial'],
		status: 'ativo',
		consentimento_em: '2026-12-15',
		plano: 'gratis',
	},
	{
		// Loja. Autorizou por escrito no WhatsApp em 15/12/2026 ("Sim", publicar no site e no Instagram). Texto dele.
		// Foto: fachada recortada sem o carro estacionado na frente (ele pediu para tirar o carro).
		slug: 'dichao-materiais',
		nome: 'Dichão Materiais de Construção',
		pessoa: 'Rafael',
		categorias: ['materiais'],
		descricao: 'Loja de materiais de construção: minérios, materiais elétricos e hidráulicos. Da fundação ao acabamento.',
		whatsapp: '557140404834',
		foto: 'prestadores/dichao-materiais.webp',
		fotoOriginal: 'prestadores/dichao-materiais-original.webp',
		descricaoLonga: [
			'Trabalhamos com *minérios, materiais elétricos e hidráulicos*.',
			'',
			'Te ajudamos da fundação ao acabamento.',
			'',
			'Instagram: @dichaomateriais',
		].join('\n'),
		tags: ['dichao', 'rafael', 'loja', 'minerio', 'minerios', 'areia', 'brita', 'po de pedra', 'bloco', 'material eletrico', 'material hidraulico', 'fundacao', 'acabamento', 'caixa dagua', 'fortlev'],
		status: 'ativo',
		consentimento_em: '2026-12-15',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp em 15/12/2026 (relato do Rodrigo; guardar o print). Texto tirado do folheto.
		slug: 'asa-servicos-construcoes',
		nome: 'ASA Serviços e Construções',
		pessoa: 'Anderson',
		categorias: ['pedreiro', 'piso', 'pintura', 'gesso', 'eletrica', 'hidraulica'],
		descricao: 'Obra completa: porcelanato, revestimento, gesso, pintura, elétrica, hidráulica, esgoto, levante de parede e reboco.',
		whatsapp: '5571983390009',
		foto: 'prestadores/asa-servicos-construcoes.webp',
		fotoOriginal: 'prestadores/asa-servicos-construcoes-original.webp',
		descricaoLonga: [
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
		consentimento_em: '2026-12-15',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp em 14/12/2026, 19:00 ("Sim, autorizo"). Texto dela + serviços do flyer.
		slug: 'anne-caroline-contabil',
		nome: 'Anne Caroline Teles · Serviços Contábeis',
		categorias: ['contabilidade'],
		descricao: 'Imposto de renda (IRPF e MEI), regularização de MEI e ME, guia DAS, parcelamento, dívida ativa e regularização de CPF.',
		whatsapp: '5571988251181',
		foto: 'prestadores/anne-caroline-contabil.webp',
		fotoOriginal: 'prestadores/anne-caroline-contabil-original.webp',
		descricaoLonga: [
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
		consentimento_em: '2026-12-14',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp em 14/12/2026, 08:32 ("sim"). Texto tirado do folheto dela.
		slug: 'cl-vidros',
		nome: 'CL Vidros',
		categorias: ['vidracaria'],
		descricao: 'Vidros temperados, esquadrias de alumínio, box para banheiro, guarda-corpo, escadas, portas e prateleiras de vidro.',
		whatsapp: '5571993498563',
		foto: 'prestadores/cl-vidros.webp',
		fotoOriginal: 'prestadores/cl-vidros-original.webp',
		descricaoLonga: [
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
		consentimento_em: '2026-12-14',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp em 14/12/2026, 07:53 ("Sim"). Confirmou que o WhatsApp é o da conversa (DDD 75).
		slug: 'dg-decorr',
		nome: 'DG Decorr',
		categorias: ['pintura'],
		descricao: 'Pintura residencial, acabamento fino, efeitos decorativos e todo tipo de textura.',
		whatsapp: '5575988340543',
		foto: 'prestadores/dg-decorr.webp',
		fotoOriginal: 'prestadores/dg-decorr-original.webp',
		tags: ['dg decor', 'pintor', 'textura', 'grafiato', 'efeito decorativo', 'cimento queimado', 'massa corrida', 'lixamento', 'acabamento'],
		status: 'ativo',
		consentimento_em: '2026-12-14',
		plano: 'gratis',
	},
	{
		// Adenilton autorizou por escrito no WhatsApp em 13/12/2026, 19:20 ("Sim"). Instagram no folheto: só na imagem.
		slug: 'adenilton-montador',
		nome: 'Adenilton Cerqueira · Montador de Móveis',
		pessoa: 'Adenilton',
		categorias: ['montagem'],
		descricao: 'Montagem, desmontagem e instalação de móveis, TVs, varal e mais. Também faz reparos e trocas.',
		whatsapp: '5571988677613',
		foto: 'prestadores/adenilton-montador.webp',
		fotoOriginal: 'prestadores/adenilton-montador-original.webp',
		tags: ['montador de moveis', 'desmontagem', 'guarda-roupa', 'painel de tv', 'suporte de tv', 'instalar tv', 'varal', 'armario', 'reparo de movel'],
		status: 'ativo',
		consentimento_em: '2026-12-13',
		plano: 'gratis',
	},
	{
		// Autorizou em 14/12/2026 (relato do Rodrigo). Título, texto e os dois WhatsApps enviados por ele.
		// O card tem um botão só: o primeiro número; o segundo fica escrito no texto completo.
		slug: 'sena-faz-tudo',
		nome: 'Sena Faz Tudo · Reparos e Instalações',
		categorias: ['reparos', 'hidraulica', 'eletrica'],
		cidades: ['salvador', 'lauro-de-freitas'],
		descricao: 'Pequenos reparos e instalações: suporte de TV, cortinas, chuveiros, torneiras, vasos, máquinas de lavar e tomadas.',
		whatsapp: '5571988653571',
		foto: 'prestadores/sena-faz-tudo.webp',
		fotoOriginal: 'prestadores/sena-faz-tudo-original.webp',
		descricaoLonga: [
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
		consentimento_em: '2026-12-14',
		plano: 'gratis',
	},
	{
		// Charles (irmão de igreja do Rodrigo) autorizou em 14/12/2026, segundo o Rodrigo. Pedir o "autorizo" por escrito no WhatsApp.
		// Texto escrito pelo Rodrigo/Claude a partir do folheto dele (ele não preparou um).
		slug: 'marido-de-aluguel',
		nome: 'Marido de Aluguel · Pequenos Serviços',
		// Nome dele só na saudação do WhatsApp (não aparece no card, a pedido do Rodrigo).
		pessoa: 'Charles',
		categorias: ['reparos', 'hidraulica', 'eletrica'],
		descricao: 'Marido de aluguel: troca de chuveiro, desentupimento, vazamentos, elétrica, fechaduras, varal e cortinas e outros pequenos reparos.',
		whatsapp: '5571987951989',
		foto: 'prestadores/charles-marido-de-aluguel.webp',
		fotoOriginal: 'prestadores/charles-marido-de-aluguel-original.webp',
		descricaoLonga: [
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
		consentimento_em: '2026-12-14',
		plano: 'gratis',
	},
	{
		// Autorizou por escrito no WhatsApp ("Sim", às 16:06). A conversa não mostra o dia: registrado 14/12/2026, quando chegou.
		slug: 'dias-planejados',
		nome: 'Dias Planejados',
		categorias: ['marcenaria'],
		descricao: 'Móveis planejados e sob medida.',
		whatsapp: '5571992276030',
		foto: 'prestadores/dias-planejados.webp',
		tags: ['dias moveis planejados', 'moveis sob medida', 'armario', 'cozinha planejada', 'guarda-roupa planejado', 'marceneiro'],
		status: 'ativo',
		consentimento_em: '2026-12-14',
		plano: 'gratis',
	},
	{
		// Maria Clara (prima da esposa do Rodrigo) autorizou por escrito em 09/12/2026, 14:35 ("Sim, autorizo.").
		// Dados tirados do Instagram do negócio (@lucydecoracoesdefestas), a pedido dela. WhatsApp: o da bio.
		// Foto: decoração de 1 ano; o nome da criança no pedestal foi borrado.
		slug: 'lucy-decoracoes-de-festas',
		nome: 'Lucy Decorações de Festas',
		categorias: ['festas'],
		descricao: 'Decoração de festas e balões orgânicos, kits pegue e monte. Mais de 25 anos decorando sonhos.',
		whatsapp: '5571988209494',
		foto: 'prestadores/lucy-decoracoes-de-festas.webp',
		fotoOriginal: 'prestadores/lucy-decoracoes-de-festas-original.webp',
		descricaoLonga: [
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
		consentimento_em: '2026-12-09',
		plano: 'gratis',
	},
	{
		// Sr. Mário autorizou por escrito no WhatsApp em 10/12/2026, 19:48 ("Pode colocar"). Nº 11 da lista da nota 15 (8x).
		// Foto enviada por ele (com 2 colegas): recortada só nele, sem o rosto dos outros. Instagram citado só como texto no balão.
		slug: 'j-mario-construcao',
		nome: 'J Mário Construção',
		pessoa: 'Mário',
		categorias: ['pedreiro', 'pintura'],
		descricao: 'Serviços de pedreiro, pintura e drywall.',
		// Texto do Instagram dele (bio), com o @ só como texto, sem link.
		descricaoLonga: [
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
		foto: 'prestadores/j-mario-construcao.webp',
		fotoOriginal: 'prestadores/j-mario-construcao-original.webp',
		tags: ['sr mario', 'mario', 'mario carvalho', 'pedreiro', 'drywall', 'parede de drywall', 'reforma', 'pintor'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		// Wesley autorizou por escrito no WhatsApp em 10/12/2026, 19:22 ("Sim"). Nº 4 da lista da nota 15 (14x no grupo).
		slug: 'ws-eletrica',
		nome: 'WS Elétrica',
		pessoa: 'Wesley',
		categorias: ['eletrica'],
		descricao: 'Elétrica predial e residencial.',
		whatsapp: '5571992025833',
		foto: 'prestadores/ws-eletrica.webp',
		tags: ['eletricista', 'wesley servicos eletricos', 'instalacao eletrica', 'predial', 'residencial', 'tomada', 'disjuntor', 'quadro de luz'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		// Maicon autorizou por escrito no WhatsApp em 10/12/2026. Nº 7 da lista da nota 15 (10x no grupo).
		// Instagram: não colocar (pedido do Rodrigo). Telefone da lista da nota 15: confirmar.
		slug: 'maicon-matos-gesso',
		nome: 'Maicon Matos Gesso',
		pessoa: 'Maicon Matos',
		categorias: ['gesso'],
		descricao: 'Gesso liso, sancas, barrados e rebaixamento decorado.',
		whatsapp: '5571991286779',
		foto: 'prestadores/maicon-matos-gesso.webp',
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
		whatsapp: '5571993155091',
		foto: 'prestadores/tribo-gelada-delivery.webp',
		fotoOriginal: 'prestadores/tribo-gelada-delivery-original.webp',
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
		foto: 'prestadores/tribo-gelada-eventos.webp',
		fotoOriginal: 'prestadores/tribo-gelada-eventos-original.webp',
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
		foto: 'prestadores/thamirez-amorim.webp',
		fotoOriginal: 'prestadores/thamirez-amorim-original.webp',
		descricaoLonga:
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
		cidades: ['salvador', 'lauro-de-freitas'],
		descricao: 'Assistência técnica e loja de informática: conserto de notebook e PC, placa-mãe, upgrade de SSD e memória, e notebooks com garantia.',
		whatsapp: '5571987465932',
		foto: 'prestadores/ibw-tecnologia.webp',
		fotoOriginal: 'prestadores/ibw-tecnologia-original.webp',
		descricaoLonga:
			'Somos uma assistência técnica e loja de informática especializada em computadores e notebooks em Lauro de Freitas – BA. Realizamos venda de notebooks novos e seminovos revisados com garantia, além de consultoria de compra, manutenção, diagnóstico e reparo avançado de placa-mãe, placa de vídeo e carcaça. Também oferecemos upgrades de SSD e memória RAM, formatação e recuperação de arquivos. Cada máquina passa por análise técnica rigorosa em bancada e testes de estabilidade antes da entrega. Contamos com laboratório completo para garantir soluções seguras e eficientes.\n\n📍 Atendimento em Lauro de Freitas e região metropolitana de Salvador.\n📞 Solicite seu orçamento ou cotação.',
		tags: ['ibw', 'loja de informatica', 'notebook novo', 'consultoria de compra', 'carcaca'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
	{
		// Página própria (modelo B, serviços), a demonstração do plano pago. Textos dos serviços, etapas e perguntas:
		// rascunho do Rodrigo, ajustar quando ele quiser (preço e prazo só no orçamento, nada prometido aqui).
		slug: 'rodrigo-soares',
		nome: 'Rodrigo Soares · Desenvolvedor',
		pessoa: 'Rodrigo Soares',
		categorias: ['sites'],
		cidades: ['salvador', 'lauro-de-freitas'],
		descricao: 'Fiz este site. Faço sites, landing pages e sistemas para o seu negócio.',
		whatsapp: '5571987784959',
		foto: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&h=900&q=75',
		tags: ['fez este site', 'site', 'landing page', 'sistema', 'loja virtual', 'desenvolvedor', 'programador'],
		status: 'ativo',
		consentimento_em: '2026-12-09',
		plano: 'pagina',
		instagram: '@rodrigosoares.dev',
		// Carrossel do topo (fotos do Unsplash, Unsplash License; trocar por fotos próprias quando houver).
		fotos: [
			'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&h=675&q=75',
			'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=900&h=675&q=75',
			'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=900&h=675&q=75',
		],
		bairro: 'Salvador e Lauro de Freitas',
		atendimento: 'Salvador e Lauro de Freitas, presencial ou online. Atendo também clientes de outras cidades por videochamada e WhatsApp.',
		descricaoLonga:
			'Sou desenvolvedor em Salvador. Criei o Torre Z, este guia de prestadores com a calculadora de reforma, e faço o mesmo para o seu negócio: um lugar na internet onde o cliente entende o que você faz e chama direto no WhatsApp.\n\nPrefiro conversar antes de propor qualquer coisa. Cada negócio é diferente, então o orçamento sai depois de saber o que você precisa.',
		servicos: [
			{ foto: 'prestadores/servico-pagina-torre-z.webp', titulo: 'Página no Torre Z', texto: 'Uma página só sua dentro do guia, com seus serviços, fotos, Instagram e botão de WhatsApp. É o jeito mais rápido de começar.' },
			{ foto: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=900&h=675&q=75', titulo: 'Landing page', texto: 'Uma página única e objetiva para divulgar um serviço, um produto ou uma promoção, pensada para o cliente chamar no WhatsApp.' },
			{ foto: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=900&h=675&q=75', titulo: 'Site completo com domínio próprio', texto: 'Site com várias páginas, o seu endereço na internet (.com.br) e boa aparência no celular, para o Google encontrar o seu negócio.' },
			{ foto: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&h=675&q=75', titulo: 'Sistema sob medida', texto: 'Cardápio com carrinho que manda o pedido pelo WhatsApp, formulários, cálculos, painéis e outras ferramentas feitas para a sua rotina.' },
			{ foto: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&h=675&q=75', titulo: 'Manutenção e atualizações', texto: 'Troca de preços, fotos e textos, e ajustes depois que o site está no ar, para você não depender de ninguém para mudar uma informação.' },
		],
		etapas: [
			{ titulo: 'Conversa', texto: 'Você me conta o que faz, para quem e o que quer que o cliente faça ao chegar na página.' },
			{ titulo: 'Proposta', texto: 'Mando o que será feito, o valor e o prazo, por escrito, antes de começar.' },
			{ titulo: 'Desenvolvimento', texto: 'Monto a página com os seus textos e fotos e mostro o andamento pelo WhatsApp.' },
			{ titulo: 'Revisão', texto: 'Você confere, pede os ajustes e só publico quando estiver do seu jeito.' },
			{ titulo: 'No ar', texto: 'Publico e explico como pedir mudanças depois.' },
		],
		projetos: [
			{
				titulo: 'Torre Z',
				texto: 'Este site: guia de prestadores de Salvador e Lauro de Freitas e calculadora de reforma para casa e apartamento. Feito do zero, grátis para quem usa.',
				link: 'https://torrez.com.br/',
				foto: 'og/torre-z.png',
			},
		],
		perguntas: [
			{ pergunta: 'Quanto custa?', resposta: 'Depende do que você precisa. Depois da conversa eu mando o valor por escrito, sem compromisso.' },
			{ pergunta: 'Em quanto tempo fica pronto?', resposta: 'O prazo vai na proposta, porque muda com o tamanho do projeto. Uma página simples é mais rápida do que um sistema.' },
			{ pergunta: 'Preciso ter domínio e hospedagem?', resposta: 'Não precisa chegar com nada. Eu oriento o registro do endereço e a publicação, e explico o que tem custo e o que não tem.' },
			{ pergunta: 'Depois de pronto, consigo mudar preços e fotos?', resposta: 'Sim. Você me pede pelo WhatsApp e eu atualizo, ou combinamos uma forma de você mesmo editar.' },
			{ pergunta: 'Os pedidos passam por você?', resposta: 'Não. O cliente chama você direto no WhatsApp, e o pagamento é entre vocês dois.' },
		],
	},
	{
		// Viviane autorizou por escrito em 10/12/2026, 08:42 ("Autorizo sim"), do número 71 99301-2737.
		// O contato começou pelo noivo (71 98875-3159). WhatsApp do card: o dela, de vendas (confirmado em 10/12). Título e texto enviados por ela.
		slug: 'batatae', // endereço do card: torrez.com.br/guia-prestadores/#batatae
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
		foto: 'prestadores/viviane-santos.webp',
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
		foto: 'prestadores/martim-dias.webp',
		fotoOriginal: 'prestadores/martim-dias-original.webp',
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
		foto: 'prestadores/vistoria-imovel-novo.webp',
		fotoOriginal: 'prestadores/vistoria-imovel-novo-original.webp',
		tags: ['vistoria de entrega', 'falhas construtivas', 'vicios aparentes', 'recebimento do imovel'],
		status: 'ativo',
		consentimento_em: '2026-12-10',
		plano: 'gratis',
	},
];

const servico = z.object({ titulo: z.string().min(1), texto: z.string().min(1), foto: z.string().optional() });
// Links extras no topo da página própria (GitHub, LinkedIn, site, YouTube...). O ícone sai do endereço.
const link = z.object({ rotulo: z.string().min(1), url: z.url() });
// Modelo B (serviços): etapas do atendimento, projetos do portfólio e perguntas frequentes da página própria.
const etapa = z.object({ titulo: z.string().min(1), texto: z.string().min(1) });
const projeto = z.object({ titulo: z.string().min(1), texto: z.string().min(1), link: z.url().optional(), foto: z.string().optional() });
const pergunta = z.object({ pergunta: z.string().min(1), resposta: z.string().min(1) });

const prestadorSchema = z
	.object({
		slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug: minúsculas, números e hífen'),
		nome: z.string().min(2),
		// Nome de quem atende, quando o card usa o nome do serviço/negócio. Vai na saudação do WhatsApp.
		pessoa: z.string().optional(),
		categorias: z.array(z.enum(IDS_CATEGORIAS)).min(1),
		descricao: z.string().min(5).max(140, 'descrição do card: uma linha (até 140 caracteres)'),
		bairro: z.string().optional(),
		// Cidades onde atende (filtro da vitrine). Sem informar: só Salvador. Lauro só para quem confirmou.
		cidades: z.array(z.enum(IDS_CIDADES)).min(1).default(CIDADES_SEM_INFORMACAO),
		whatsapp: z.string().regex(/^55\d{10,11}$/, 'whatsapp: só dígitos, começando com 55'),
		foto: z.string().optional(),
		// Foto inteira, sem o recorte quadrado do card: aparece ao tocar na foto (balão). Sem ela, usa `foto`.
		fotoOriginal: z.string().optional(),
		tags: z.array(z.string()).default([]),
		// 'pendente' = rascunho (sem autorização ainda): só aparece no `astro dev`, nunca no site publicado.
		status: z.enum(['pendente', 'ativo']),
		consentimento_em: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use AAAA-MM-DD').nullable(),
		plano: z.enum(['gratis', 'pagina']),
		// Só para quem tem página completa (plano 'pagina'):
		instagram: z.string().optional(),
		linkedin: z.url().optional(),
		site: z.url().optional(),
		descricaoLonga: z.string().optional(),
		servicos: z.array(servico).optional(),
		links: z.array(link).optional(),
		etapas: z.array(etapa).optional(),
		projetos: z.array(projeto).optional(),
		perguntas: z.array(pergunta).optional(),
		fotos: z.array(z.string()).optional(),
		atendimento: z.string().optional(),
	})
	.refine((p) => p.status !== 'ativo' || p.consentimento_em !== null, {
		message: 'card ativo precisa de consentimento_em (autorização por escrito)',
	})
	.refine((p) => p.plano !== 'pagina' || ((p.servicos?.length ?? 0) > 0 && !!p.atendimento), {
		message: 'página completa precisa de serviços e área de atendimento',
	});

export type Prestador = z.infer<typeof prestadorSchema>;

const lista = z
	.array(prestadorSchema)
	.refine((l) => new Set(l.map((p) => p.slug)).size === l.length, { message: 'slug repetido' })
	.parse(dados);

/** Todos, inclusive pendentes. Use `prestadoresVisiveis` nas páginas. */
export const prestadores: Prestador[] = lista;

/**
 * Ordem: perfis completos (dourados, plano 'pagina') primeiro; dentro de cada grupo, ordem alfabética.
 * Decisão do Rodrigo em 10/12/2026 (antes a página completa não subia na lista).
 */
const ordenar = (l: Prestador[]) =>
	[...l].sort((a, b) => Number(b.plano === 'pagina') - Number(a.plano === 'pagina') || a.nome.localeCompare(b.nome, 'pt-BR'));

/**
 * Site publicado: só os ativos (com autorização).
 * `astro dev`: também os rascunhos (pendentes), marcados no card, para conferir antes de publicar.
 * (Os cards fictícios de exemplo foram removidos em 11/12/2026: a vitrine já tem prestadores reais.)
 */
export const prestadoresVisiveis = (dev: boolean): Prestador[] =>
	ordenar(lista.filter((p) => p.status === 'ativo' || (dev && p.status === 'pendente')));
