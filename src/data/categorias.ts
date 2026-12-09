// Categorias da vitrine de prestadores. Lista fixa: o filtro só mostra as que têm card.
// Saúde (psicologia, fisioterapia) fica fora. Personal trainer (educação física) tem regra de
// publicidade do conselho (CREF): conferir antes de publicar um card real nessa categoria.
export const CATEGORIAS = [
	{ id: 'pintura', nome: 'Pintura', sinonimos: ['pintor', 'textura', 'lixar parede'] },
	{ id: 'gesso', nome: 'Gesso', sinonimos: ['gesseiro', 'sanca', 'drywall', 'forro', 'rebaixamento'] },
	{ id: 'eletrica', nome: 'Elétrica', sinonimos: ['eletricista', 'tomada', 'iluminacao', 'led', 'automacao'] },
	{ id: 'piso', nome: 'Piso', sinonimos: ['vinilico', 'porcelanato', 'ceramica', 'assentamento', 'rodape'] },
	{ id: 'pedreiro', nome: 'Pedreiro', sinonimos: ['reforma', 'alvenaria', 'obra'] },
	{ id: 'marmoraria', nome: 'Marmoraria', sinonimos: ['marmore', 'granito', 'bancada', 'pia'] },
	{ id: 'fechadura', nome: 'Fechaduras', sinonimos: ['chaveiro', 'fechadura digital'] },
	{ id: 'arquitetura', nome: 'Arquitetura', sinonimos: ['arquiteto', 'projeto', 'interiores'] },
	{ id: 'hidraulica', nome: 'Hidráulica', sinonimos: ['encanador', 'vazamento', 'torneira', 'cano'] },
	{ id: 'marcenaria', nome: 'Marcenaria', sinonimos: ['marceneiro', 'moveis planejados', 'armario'] },
	{ id: 'montagem', nome: 'Montagem de móveis', sinonimos: ['montador', 'moveis', 'guarda-roupa'] },
	{ id: 'ar-condicionado', nome: 'Ar-condicionado', sinonimos: ['instalador', 'instalador de ar', 'instalacao de ar', 'ar condicionado', 'split', 'climatizacao', 'manutencao', 'refrigeracao'] },
	{ id: 'limpeza', nome: 'Limpeza', sinonimos: ['diarista', 'faxina', 'limpeza pos-obra'] },
	{ id: 'festas', nome: 'Festas', sinonimos: ['decoracao', 'baloes', 'aniversario', 'buffet'] },
	{ id: 'confeitaria', nome: 'Confeitaria', sinonimos: ['bolo', 'doces', 'docinhos', 'confeiteira'] },
	{ id: 'comida', nome: 'Comida caseira', sinonimos: ['marmita', 'quentinha', 'salgados', 'congelados'] },
	{ id: 'personal', nome: 'Personal trainer', sinonimos: ['treino', 'academia', 'musculacao', 'funcional'] },
	{ id: 'beleza', nome: 'Beleza', sinonimos: ['manicure', 'cabelo', 'maquiagem', 'sobrancelha'] },
	{ id: 'pets', nome: 'Pets', sinonimos: ['cachorro', 'banho e tosa', 'passeador', 'gato'] },
	{ id: 'aulas', nome: 'Aulas', sinonimos: ['reforco escolar', 'professor', 'ingles', 'musica'] },
	{ id: 'fotografia', nome: 'Fotografia', sinonimos: ['fotografo', 'ensaio', 'video'] },
	{ id: 'costura', nome: 'Costura', sinonimos: ['costureira', 'ajustes', 'cortina', 'bainha'] },
	{ id: 'sites', nome: 'Desenvolvedor web', sinonimos: ['site', 'sites', 'sistema', 'sistemas', 'desenvolvedor', 'programador', 'landing page', 'loja virtual', 'aplicativo'] },
] as const;

export type Categoria = (typeof CATEGORIAS)[number]['id'];
export const IDS_CATEGORIAS = CATEGORIAS.map((c) => c.id) as [Categoria, ...Categoria[]];
export const nomeCategoria = (id: Categoria) => CATEGORIAS.find((c) => c.id === id)!.nome;
