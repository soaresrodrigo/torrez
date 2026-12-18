// Provider showcase categories. Fixed list: the filter only shows the ones with a card.
// Health (psychology, physiotherapy) and law (OAB advertising rules) stay out. Personal trainer (physical education) has
// council advertising rules (CREF): check before publishing a real card in that category.
export const CATEGORIES = [
	{ id: 'pintura', name: 'Pintura', synonyms: ['pintor', 'textura', 'lixar parede'] },
	{ id: 'gesso', name: 'Gesso', synonyms: ['gesseiro', 'sanca', 'forro', 'rebaixamento'] },
	{ id: 'eletrica', name: 'Elétrica', synonyms: ['eletricista', 'tomada', 'iluminacao', 'led', 'automacao'] },
	{ id: 'piso', name: 'Piso', synonyms: ['vinilico', 'porcelanato', 'ceramica', 'assentamento', 'rodape'] },
	{ id: 'pedreiro', name: 'Pedreiro', synonyms: ['reforma', 'alvenaria', 'obra'] },
	{ id: 'marmoraria', name: 'Marmoraria', synonyms: ['marmore', 'granito', 'bancada', 'pia'] },
	{ id: 'fechadura', name: 'Fechaduras', synonyms: ['chaveiro', 'fechadura digital'] },
	{ id: 'arquitetura', name: 'Arquitetura', synonyms: ['arquiteto', 'projeto', 'interiores'] },
	{ id: 'vistoria', name: 'Vistoria', synonyms: ['vistoria de imovel novo', 'vistoria de entrega', 'entrega das chaves', 'recebimento do imovel', 'laudo', 'relatorio tecnico'] },
	{ id: 'engenharia', name: 'Engenharia', synonyms: ['engenheiro', 'engenheira', 'engenharia civil', 'acompanhamento de obra', 'acompanhamento de reforma', 'fiscalizacao', 'art'] },
	{ id: 'hidraulica', name: 'Hidráulica', synonyms: ['encanador', 'vazamento', 'torneira', 'cano'] },
	{ id: 'vidracaria', name: 'Vidraçaria', synonyms: ['vidro', 'vidros', 'vidraceiro', 'vidro temperado', 'esquadria', 'esquadria de aluminio', 'box', 'box de banheiro', 'guarda-corpo', 'espelho'] },
	{ id: 'marcenaria', name: 'Marcenaria', synonyms: ['marceneiro', 'moveis planejados', 'armario'] },
	// Accounting: the council is the CRC; advertising is allowed, soberly. Check the registration before a full profile/badge.
	{ id: 'contabilidade', name: 'Contabilidade', synonyms: ['contador', 'contadora', 'contabil', 'imposto de renda', 'irpf', 'declaracao', 'mei', 'das', 'nota fiscal', 'cnpj', 'abrir empresa'] },
	{ id: 'materiais', name: 'Materiais de construção', synonyms: ['loja de material', 'material de construcao', 'deposito', 'cimento', 'areia', 'brita', 'tinta', 'tubo', 'conexoes', 'fio', 'cabo', 'ferragem'] },
	{ id: 'frete', name: 'Frete e entulho', synonyms: ['frete', 'carreto', 'mudanca', 'transporte', 'carga', 'descarga', 'carregar material', 'subir material', 'entulho', 'descarte de entulho', 'retirada de entulho', 'cacamba'] },
	{ id: 'comunicacao-visual', name: 'Comunicação visual', synonyms: ['adesivo', 'adesivagem', 'envelopamento', 'pelicula', 'insulfilm', 'pelicula solar', 'banner', 'fachada', 'acm', 'grafica', 'plotagem', 'personalizados', 'sublimacao', 'dtf'] },
	{ id: 'reparos', name: 'Pequenos reparos', synonyms: ['marido de aluguel', 'faz tudo', 'faz-tudo', 'conserto', 'reparo', 'manutencao residencial', 'pequenos servicos'] },
	{ id: 'montagem', name: 'Montagem de móveis', synonyms: ['montador', 'moveis', 'guarda-roupa'] },
	{ id: 'ar-condicionado', name: 'Ar-condicionado', synonyms: ['instalador', 'instalador de ar', 'instalacao de ar', 'ar condicionado', 'split', 'climatizacao', 'manutencao', 'refrigeracao'] },
	{ id: 'limpeza', name: 'Limpeza', synonyms: ['diarista', 'faxina', 'limpeza pos-obra'] },
	{ id: 'festas', name: 'Festas', synonyms: ['decoracao', 'baloes', 'aniversario', 'buffet'] },
	// Food and sweets in a single category, so the services showcase is not cluttered. Future: a separate product sales screen.
	{ id: 'comida', name: 'Comida', synonyms: ['comida caseira', 'marmita', 'quentinha', 'salgados', 'congelados', 'lanche', 'confeitaria', 'confeiteira', 'bolo', 'doces', 'docinhos', 'brigadeiro', 'sobremesa', 'encomenda'] },
	{ id: 'personal', name: 'Personal trainer', synonyms: ['treino', 'academia', 'musculacao', 'funcional'] },
	{ id: 'beleza', name: 'Beleza', synonyms: ['manicure', 'cabelo', 'maquiagem', 'sobrancelha'] },
	{ id: 'pets', name: 'Pets', synonyms: ['cachorro', 'gato', 'banho e tosa', 'passeador', 'adestrador', 'hotel para cachorro'] },
	{ id: 'veterinaria', name: 'Veterinária', synonyms: ['veterinario', 'vet', 'medica veterinaria', 'medicina veterinaria', 'vacina', 'castracao', 'microchip', 'consulta veterinaria', 'cachorro', 'gato'] },
	{ id: 'aulas', name: 'Aulas', synonyms: ['reforco escolar', 'professor', 'ingles', 'musica'] },
	{ id: 'fotografia', name: 'Fotografia', synonyms: ['fotografo', 'ensaio', 'video'] },
	{ id: 'costura', name: 'Costura', synonyms: ['costureira', 'ajustes', 'cortina', 'bainha'] },
	{ id: 'informatica', name: 'Informática', synonyms: ['notebook', 'computador', 'pc', 'assistencia tecnica', 'conserto de notebook', 'manutencao de computador', 'formatacao', 'ssd', 'memoria ram', 'upgrade', 'placa mae', 'placa de video', 'recuperacao de arquivos', 'notebook seminovo'] },
	{ id: 'sites', name: 'Desenvolvedor', synonyms: ['site', 'sites', 'sistema', 'sistemas', 'desenvolvedor', 'programador', 'landing page', 'loja virtual', 'aplicativo'] },
] as const;

export type Category = (typeof CATEGORIES)[number]['id'];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as [Category, ...Category[]];
export const categoryName = (id: Category) => CATEGORIES.find((c) => c.id === id)!.name;
