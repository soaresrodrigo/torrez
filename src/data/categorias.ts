// Categorias da vitrine de prestadores. Lista fixa: o filtro só mostra as que têm card.
// Saúde (psicologia, fisioterapia) e advocacia (regras de publicidade da OAB) ficam fora. Personal trainer (educação física) tem regra de
// publicidade do conselho (CREF): conferir antes de publicar um card real nessa categoria.
export const CATEGORIAS = [
	{ id: 'pintura', nome: 'Pintura', sinonimos: ['pintor', 'textura', 'lixar parede'] },
	{ id: 'gesso', nome: 'Gesso', sinonimos: ['gesseiro', 'sanca', 'forro', 'rebaixamento'] },
	{ id: 'eletrica', nome: 'Elétrica', sinonimos: ['eletricista', 'tomada', 'iluminacao', 'led', 'automacao'] },
	{ id: 'piso', nome: 'Piso', sinonimos: ['vinilico', 'porcelanato', 'ceramica', 'assentamento', 'rodape'] },
	{ id: 'pedreiro', nome: 'Pedreiro', sinonimos: ['reforma', 'alvenaria', 'obra'] },
	{ id: 'marmoraria', nome: 'Marmoraria', sinonimos: ['marmore', 'granito', 'bancada', 'pia'] },
	{ id: 'fechadura', nome: 'Fechaduras', sinonimos: ['chaveiro', 'fechadura digital'] },
	{ id: 'arquitetura', nome: 'Arquitetura', sinonimos: ['arquiteto', 'projeto', 'interiores'] },
	{ id: 'vistoria', nome: 'Vistoria', sinonimos: ['vistoria de imovel novo', 'vistoria de entrega', 'entrega das chaves', 'recebimento do imovel', 'laudo', 'relatorio tecnico'] },
	{ id: 'engenharia', nome: 'Engenharia', sinonimos: ['engenheiro', 'engenheira', 'engenharia civil', 'acompanhamento de obra', 'acompanhamento de reforma', 'fiscalizacao', 'art'] },
	{ id: 'hidraulica', nome: 'Hidráulica', sinonimos: ['encanador', 'vazamento', 'torneira', 'cano'] },
	{ id: 'vidracaria', nome: 'Vidraçaria', sinonimos: ['vidro', 'vidros', 'vidraceiro', 'vidro temperado', 'esquadria', 'esquadria de aluminio', 'box', 'box de banheiro', 'guarda-corpo', 'espelho'] },
	{ id: 'marcenaria', nome: 'Marcenaria', sinonimos: ['marceneiro', 'moveis planejados', 'armario'] },
	// Contabilidade: conselho é o CRC; publicidade permitida, de forma sóbria. Conferir o registro antes de perfil completo/selo.
	{ id: 'contabilidade', nome: 'Contabilidade', sinonimos: ['contador', 'contadora', 'contabil', 'imposto de renda', 'irpf', 'declaracao', 'mei', 'das', 'nota fiscal', 'cnpj', 'abrir empresa'] },
	{ id: 'materiais', nome: 'Materiais de construção', sinonimos: ['loja de material', 'material de construcao', 'deposito', 'cimento', 'areia', 'brita', 'tinta', 'tubo', 'conexoes', 'fio', 'cabo', 'ferragem'] },
	{ id: 'frete', nome: 'Frete e entulho', sinonimos: ['frete', 'carreto', 'mudanca', 'transporte', 'carga', 'descarga', 'carregar material', 'subir material', 'entulho', 'descarte de entulho', 'retirada de entulho', 'cacamba'] },
	{ id: 'reparos', nome: 'Pequenos reparos', sinonimos: ['marido de aluguel', 'faz tudo', 'faz-tudo', 'conserto', 'reparo', 'manutencao residencial', 'pequenos servicos'] },
	{ id: 'montagem', nome: 'Montagem de móveis', sinonimos: ['montador', 'moveis', 'guarda-roupa'] },
	{ id: 'ar-condicionado', nome: 'Ar-condicionado', sinonimos: ['instalador', 'instalador de ar', 'instalacao de ar', 'ar condicionado', 'split', 'climatizacao', 'manutencao', 'refrigeracao'] },
	{ id: 'limpeza', nome: 'Limpeza', sinonimos: ['diarista', 'faxina', 'limpeza pos-obra'] },
	{ id: 'festas', nome: 'Festas', sinonimos: ['decoracao', 'baloes', 'aniversario', 'buffet'] },
	// Comida e doces numa categoria só, para não poluir a vitrine de serviços. Futuro: tela própria de vendas de produtos.
	{ id: 'comida', nome: 'Comida', sinonimos: ['comida caseira', 'marmita', 'quentinha', 'salgados', 'congelados', 'lanche', 'confeitaria', 'confeiteira', 'bolo', 'doces', 'docinhos', 'brigadeiro', 'sobremesa', 'encomenda'] },
	{ id: 'personal', nome: 'Personal trainer', sinonimos: ['treino', 'academia', 'musculacao', 'funcional'] },
	{ id: 'beleza', nome: 'Beleza', sinonimos: ['manicure', 'cabelo', 'maquiagem', 'sobrancelha'] },
	{ id: 'pets', nome: 'Pets', sinonimos: ['cachorro', 'gato', 'banho e tosa', 'passeador', 'adestrador', 'hotel para cachorro'] },
	{ id: 'veterinaria', nome: 'Veterinária', sinonimos: ['veterinario', 'vet', 'medica veterinaria', 'medicina veterinaria', 'vacina', 'castracao', 'microchip', 'consulta veterinaria', 'cachorro', 'gato'] },
	{ id: 'aulas', nome: 'Aulas', sinonimos: ['reforco escolar', 'professor', 'ingles', 'musica'] },
	{ id: 'fotografia', nome: 'Fotografia', sinonimos: ['fotografo', 'ensaio', 'video'] },
	{ id: 'costura', nome: 'Costura', sinonimos: ['costureira', 'ajustes', 'cortina', 'bainha'] },
	{ id: 'informatica', nome: 'Informática', sinonimos: ['notebook', 'computador', 'pc', 'assistencia tecnica', 'conserto de notebook', 'manutencao de computador', 'formatacao', 'ssd', 'memoria ram', 'upgrade', 'placa mae', 'placa de video', 'recuperacao de arquivos', 'notebook seminovo'] },
	{ id: 'sites', nome: 'Desenvolvedor', sinonimos: ['site', 'sites', 'sistema', 'sistemas', 'desenvolvedor', 'programador', 'landing page', 'loja virtual', 'aplicativo'] },
] as const;

export type Categoria = (typeof CATEGORIAS)[number]['id'];
export const IDS_CATEGORIAS = CATEGORIAS.map((c) => c.id) as [Categoria, ...Categoria[]];
export const nomeCategoria = (id: Categoria) => CATEGORIAS.find((c) => c.id === id)!.nome;
