// CARDS DE EXEMPLO, FICTÍCIOS. Só aparecem no `astro dev` para testar o visual da vitrine;
// o site publicado nunca mostra status 'exemplo' (tests/prestadores.test.ts confere).
// Nomes e telefones inventados. Fotos do Unsplash (licença Unsplash), só para teste.

const FOTOS: Record<string, string> = {
	code: '1498050108023-c5249f4df085',
	party: '1464349095431-e9a21285b5f3',
	cake2: '1535141192574-5d4897c12636',
	gym: '1534438327276-14e5300c3a48',
	food2: '1512621776951-a57141f2eefd',
	balloons: '1530103862676-de8c9debad1d',
	cake: '1578985545062-69928b1d9587',
	trainer: '1571019614242-c5c5dee9f50b',
	paint: '1562259949-e8e7689d7828',
	living: '1586023492125-27b2c045efd7',
	elec: '1621905251189-08b45d6a269e',
	floor: '1581858726788-75bc0f6a952d',
	obra: '1589939705384-5185137a7f0f',
	kitchen: '1556909114-f6e7ad7d3136',
	plumb: '1585704032915-c3400ca199e7',
	wood: '1504148455328-c376907d081c',
	sofa: '1555041469-a586c61ea9bc',
	house: '1600585154340-be6161a56a0c',
	clean: '1581578731548-c64695cc6952',
	food: '1546069901-ba9599a7e63c',
	nails: '1604654894610-df63bc536371',
	dog: '1516734212186-a967f81ad0d7',
	study: '1503676260728-1c00da094a0b',
	camera: '1502920917128-1aa500764cbd',
	sew: '1558769132-cb1aea458c5e',
};
const foto = (tema: string, _n = 0) =>
	`https://images.unsplash.com/photo-${FOTOS[tema]}?auto=format&fit=crop&w=600&h=600&q=70`;
const tel = (n: number) => `55719000000${String(n).padStart(2, '0')}`;

const ex = (
	n: number,
	slug: string,
	nome: string,
	categorias: string[],
	descricao: string,
	tema: string,
	extra: Record<string, unknown> = {},
) => ({
	slug,
	nome,
	categorias,
	descricao,
	whatsapp: tel(n),
	foto: foto(tema, n),
	status: 'exemplo',
	consentimento_em: null,
	plano: 'gratis',
	...extra,
});

export const exemplos: unknown[] = [
	// Perfil completo (página própria, pago): mostra como fica quem pagar.
	{
		slug: 'rodrigo-soares',
		nome: 'Rodrigo Soares',
		categorias: ['sites'],
		descricao: 'Fiz este site. Faço sites, landing pages e sistemas para o seu negócio.',
		whatsapp: '5571987784959',
		foto: foto('code'),
		tags: ['fez este site'],
		linkedin: 'https://www.linkedin.com/',
		fotos: ['code', 'study', 'house'].map((t) => foto(t)),
		status: 'exemplo',
		consentimento_em: null,
		plano: 'pagina',
	},
	ex(1, 'ana-baloes', 'Ana Paula Balões & Festas', ['festas'], 'Decoração de aniversário, chá de bebê e mesa posta. Arco de balões desconstruído.', 'balloons', { bairro: 'Piatã e Itapuã' }),
	ex(2, 'doces-da-cris', 'Doces da Cris', ['confeitaria'], 'Bolos decorados, docinhos finos e bolo de pote por encomenda.', 'cake', { plano: 'pagina', instagram: '@docesdacris', fotos: ['cake', 'cake2', 'party'].map((t) => foto(t)) }),
	ex(3, 'leo-personal', 'Léo Santana Personal', ['personal'], 'Treino funcional e musculação no seu condomínio ou na academia do prédio.', 'trainer', { plano: 'pagina', instagram: '@leopersonal', fotos: ['trainer', 'gym', 'food2'].map((t) => foto(t)) }),
	ex(4, 'joao-pintor', 'João Pinturas', ['pintura'], 'Pintura de apartamento, textura, grafiato e massa corrida.', 'paint'),
	ex(5, 'gesso-arte', 'Gesso Arte Salvador', ['gesso'], 'Rebaixamento, sanca aberta e fechada, cortineiro e drywall.', 'living'),
	ex(6, 'wesley-eletrica', 'Wesley Serviços Elétricos', ['eletrica'], 'Quadro de energia, tomadas, chuveiro e iluminação em LED.', 'elec'),
	ex(7, 'karper-pisos', 'Karper Revestimentos', ['piso'], 'Porcelanato, piso vinílico e rodapé. Medição sem custo.', 'floor'),
	ex(8, 'sr-mario', 'Sr. Mário Pedreiro', ['pedreiro'], 'Reforma de banheiro e cozinha, revestimento e pequenos reparos.', 'obra'),
	ex(9, 'granitos-bahia', 'Granitos Bahia', ['marmoraria'], 'Bancada de cozinha e banheiro em granito, quartzo e mármore.', 'kitchen'),
	ex(10, 'hidro-fix', 'HidroFix Encanador', ['hidraulica'], 'Vazamentos, troca de registro, instalação de torneira e aquecedor.', 'plumb'),
	ex(11, 'marcenaria-pinho', 'Marcenaria Pinho', ['marcenaria'], 'Móveis planejados para apartamento: cozinha, closet e painel de TV.', 'wood', { plano: 'pagina', instagram: '@marcenariapinho', site: 'https://example.com/', fotos: ['wood', 'kitchen', 'living', 'sofa'].map((t) => foto(t)) }),
	ex(12, 'monta-facil', 'Monta Fácil', ['montagem'], 'Montagem e desmontagem de móveis, instalação de cortina e quadros.', 'sofa'),
	ex(13, 'frio-total', 'Frio Total Climatização', ['ar-condicionado'], 'Instalação de split com infra pronta, limpeza e manutenção.', 'house'),
	ex(14, 'dona-neide', 'Dona Neide Faxinas', ['limpeza'], 'Faxina completa, limpeza pós-obra e passadoria.', 'clean'),
	ex(15, 'sabor-de-casa', 'Sabor de Casa Marmitas', ['comida'], 'Marmitas congeladas da semana e salgados para festa.', 'food'),
	ex(16, 'studio-bela', 'Studio Bela Unhas', ['beleza'], 'Manicure e pedicure em domicílio, alongamento em gel.', 'nails'),
	ex(17, 'pet-amigo', 'Pet Amigo Banho e Tosa', ['pets'], 'Banho e tosa com busca e entrega no condomínio. Passeios diários.', 'dog'),
	ex(18, 'prof-carla', 'Prof. Carla Reforço', ['aulas'], 'Reforço escolar do fundamental e aulas de inglês para crianças.', 'study'),
	ex(19, 'clique-feliz', 'Clique Feliz Fotografia', ['fotografia', 'festas'], 'Fotos de aniversário infantil, ensaio de gestante e família.', 'camera'),
	ex(20, 'linha-e-agulha', 'Linha & Agulha Costura', ['costura'], 'Ajustes de roupa, bainha, cortinas e capas de almofada.', 'sew'),
];
