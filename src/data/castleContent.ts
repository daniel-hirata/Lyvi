import type { CastleRoom, DuelChallenge, MemoryBook, RoomId, RosePetalWish } from '../types/castle';

/** Exact verbatim New Year dedication requested by the user */
export const EXACT_NEW_YEAR_LETTER =
  'lyvia eu te amo e sou obcecado por vc, peço perdão por tudo que te fiz de mal e quero te desejar um Feliz e abençoado ano novo, sou extremamente grato por vc ter aparecido na minha vida, lembro de quando mandei uma msg p arigone de um storie seu, lembro de no natal do ano passado eu ter ficado olhando e revendo dnv seus stories, mt obrigado por ter me feito aprender a amar de vdd, por me ensinar a flr melhor c as pessoas, por ter me trazido uma confiança a mais, por muitas vezes vc yer me ajudado a controlar meus pensamentos e minhas crises, vc é incrivel, lyvia.';

export const CASTLE_ROOMS: CastleRoom[] = [
  {
    id: 'courtyard',
    index: 'I',
    label: 'Pátio da Chuva',
    shortLabel: 'Pátio',
    title: 'Pátio da Chuva',
    danielLines: [
      'Oi, eu sou o Daniel... o cara mais obcecado pela Lyvia.',
      'Preparei este castelo inteiro sob a chuva só pra te desejar Feliz Ano Novo. Toque no chão para andar ou entre comigo.',
    ],
    spawnX: 98,
    facing: 1,
  },
  {
    id: 'letter',
    index: 'II',
    label: 'Salão da Carta',
    shortLabel: 'Carta',
    title: 'Salão da Carta',
    danielLines: [
      'Logo na entrada do salão, deixei o que eu mais precisava te dizer antes da meia-noite.',
      'Cada palavra aqui foi bordada com o máximo de sinceridade que existe em mim.',
    ],
    spawnX: 74,
    facing: 1,
  },
  {
    id: 'library',
    index: 'III',
    label: 'Biblioteca',
    shortLabel: 'Acervo',
    title: 'Biblioteca das Memórias',
    danielLines: [
      'Guardei nossas lembranças nessas lombadas antigas. Elas não somem nem com o tempo.',
      'Toque em qualquer livro da pilha para abrir a página que eu mais gosto de reler.',
    ],
    spawnX: 82,
    facing: 1,
  },
  {
    id: 'chapel',
    index: 'IV',
    label: 'Capela do Vitral',
    shortLabel: 'Vitral',
    title: 'Capela dos Vitrais',
    danielLines: [
      'Essa rosácea só acende inteira com os votos que eu desejo pra você em 2027.',
      'Toque nas oito pétalas do vitral — ou deixe mais uma lanterna subindo aqui dentro.',
    ],
    spawnX: 238,
    facing: -1,
  },
  {
    id: 'balcony',
    index: 'V',
    label: 'Varanda Real',
    shortLabel: 'Varanda',
    title: 'Varanda do Ano Novo',
    danielLines: [
      'A chuva está diminuindo e o céu finalmente abriu para a virada.',
      'Toque no céu estrelado para soltar lanternas de vinho e roxo. Feliz Ano Novo, Lyvia.',
    ],
    spawnX: 112,
    facing: 1,
  },
];

/** Five antique stacked volumes directly grounded in Daniel's real memories */
export const MEMORY_BOOKS: MemoryBook[] = [
  {
    id: 'arigone',
    roman: 'I',
    spineTitle: 'O Storie & Arigone',
    subtitle: 'Onde tudo começou',
    quote: '“lembro de quando mandei uma msg p arigone de um storie seu”',
    note: 'Aquele instante simples que, sem fazer barulho, virou o começo da coisa mais importante que me aconteceu.',
    color: 'wine',
    offsetPx: -12,
    widthPct: 92,
  },
  {
    id: 'natal',
    roman: 'II',
    spineTitle: 'Natal Passado',
    subtitle: 'Luzes e histórias repetidas',
    quote: '“lembro de no natal do ano passado eu ter ficado olhando e revendo dnv seus stories”',
    note: 'No meio da noite de Natal, rever cada detalhe seu já bastava pra deixar tudo mais quente e bonito.',
    color: 'obsidian',
    offsetPx: 14,
    widthPct: 86,
  },
  {
    id: 'amar',
    roman: 'III',
    spineTitle: 'Aprender a Amar',
    subtitle: 'O sentimento de verdade',
    quote: '“mt obrigado por ter me feito aprender a amar de vdd”',
    note: 'Com você eu descobri o peso e a leveza de querer bem alguém de verdade, todos os dias.',
    color: 'violet',
    offsetPx: -6,
    widthPct: 94,
  },
  {
    id: 'confianca',
    roman: 'IV',
    spineTitle: 'Voz e Confiança',
    subtitle: 'Um novo jeito de caminhar',
    quote: '“por me ensinar a flr melhor c as pessoas, por ter me trazido uma confiança a mais”',
    note: 'A sua presença mudou a forma como eu entro nos lugares e como eu me expresso com o mundo.',
    color: 'wine',
    offsetPx: 10,
    widthPct: 88,
  },
  {
    id: 'abrigo',
    roman: 'V',
    spineTitle: 'Abrigo nas Crises',
    subtitle: 'Calma no meio da tempestade',
    quote: '“por muitas vezes vc yer me ajudado a controlar meus pensamentos e minhas crises”',
    note: 'Nos dias em que a chuva aqui dentro parecia forte demais, lembrar de você me devolvia o fôlego.',
    color: 'obsidian',
    offsetPx: -4,
    widthPct: 90,
  },
];

/** Eight stained-glass rose window petals for Lyvia's 2027 */
export const ROSE_PETAL_WISHES: RosePetalWish[] = [
  { id: 0, word: 'Paz', blessing: 'Que o silêncio da sua mente seja sempre manso e acolhedor.' },
  { id: 1, word: 'Sorrisos', blessing: 'Que não faltem motivos pequenos e sinceros para você rir alto.' },
  { id: 2, word: 'Leveza', blessing: 'Que os dias difíceis passem depressa e deixem o passo mais leve.' },
  { id: 3, word: 'Proteção', blessing: 'Que Deus guarde cada caminho, porta e sonho seu neste ano novo.' },
  { id: 4, word: 'Coragem', blessing: 'Que você nunca duvide da mulher incrível e forte que já é.' },
  { id: 5, word: 'Saúde', blessing: 'Que o corpo e o coração permaneçam firmes em todas as estações.' },
  { id: 6, word: 'Beleza', blessing: 'Que você continue enxergando encanto nos detalhes mais raros.' },
  { id: 7, word: 'Amor', blessing: 'Que o amor verdadeiro te abrace com o mesmo cuidado que você espalha.' },
];

/**
 * Sentence-completion duels guarding each castle letter/chamber.
 * Winning the duel unlocks the "Ver carta" reveal button.
 */
export const DUEL_CHALLENGES: Record<Exclude<RoomId, 'courtyard'>, DuelChallenge> = {
  letter: {
    roomId: 'letter',
    opponentName: 'Espectro do Selo',
    opponentKind: 'phantom',
    promptBefore: 'Daniel é obcecado por',
    promptAfter: '',
    options: ['fofao', 'Daniel', 'lyvia'],
    correctAnswer: 'lyvia',
    victoryLine: 'O selo cedeu! A carta mais sincera do castelo agora é sua.',
    buttonLabel: 'Ver carta',
    wrongHint: 'Não foi essa... o espectro deu risada. Tenta outra opção!',
  },
  library: {
    roomId: 'library',
    opponentName: 'Coruja do Acervo',
    opponentKind: 'owl',
    promptBefore: 'No Natal passado, Daniel ficou revendo os',
    promptAfter: 'da Lyvia',
    options: ['stories', 'mapas', 'jornais'],
    correctAnswer: 'stories',
    victoryLine: 'A coruja recolheu as asas e liberou a pilha de memórias.',
    buttonLabel: 'Ver carta',
    wrongHint: 'Quase! A coruja bateu as asas — tente completar de novo.',
  },
  chapel: {
    roomId: 'chapel',
    opponentName: 'Gárgula do Vitral',
    opponentKind: 'gargoyle',
    promptBefore: 'Lyvia ajudou Daniel a aprender a',
    promptAfter: 'de verdade',
    options: ['voar', 'amar', 'dormir'],
    correctAnswer: 'amar',
    victoryLine: 'A gárgula baixou a guarda e o vitral começou a brilhar.',
    buttonLabel: 'Ver carta',
    wrongHint: 'Ainda não... pense no que a carta diz sobre o coração.',
  },
  balcony: {
    roomId: 'balcony',
    opponentName: 'Sentinela da Meia-Noite',
    opponentKind: 'sentinel',
    promptBefore: 'Desejo a você um Feliz e abençoado',
    promptAfter: '',
    options: ['feriado', 'outono', 'ano novo'],
    correctAnswer: 'ano novo',
    victoryLine: 'O sentinela abriu o portão da varanda sob as estrelas.',
    buttonLabel: 'Ver carta',
    wrongHint: 'Quase lá! Tente de novo para abrir a varanda da virada.',
  },
};
