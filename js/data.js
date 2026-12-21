/* ============================================================
   MARVEL HUB — Banco de dados local + configuração de APIs
   Cobertura: MCU (Fases 1–6), Aranhaverso (Sony/animado),
   X-Men/Deadpool (Fox) e Universo Sony.

   Escopo isolado em IIFE: scripts clássicos compartilham o
   escopo global no navegador, então cada arquivo protege suas
   próprias declarações e expõe apenas window.MARVEL_DATA.

   MINUTAGEM: os tempos são aproximados (edições de cinema,
   Blu-ray e streaming variam alguns minutos). Cada momento
   indica também ONDE a cena acontece e, quando confirmado,
   se ela aparece no trailer oficial (inTrailer: true).
   ============================================================ */
(function () {
"use strict";

/* ---------- CONFIGURAÇÃO DE APIs (opcional) ----------
   O site renderiza conteúdo nativo imediatamente. Se uma chave
   estiver configurada (ou a busca ao vivo responder), a seção
   de notícias é atualizada com as manchetes do momento.

   Opção gratuita:
   - TMDB: https://developer.themoviedb.org (lançamentos/busca)

   SEGURANÇA (SECURITY.md §5/§27): apenas chaves PÚBLICAS podem
   ficar aqui. Chaves privadas (ex.: chave privada da Marvel
   Developer) exigem um proxy em backend — nunca as coloque no
   código do frontend.
--------------------------------------------------------- */
const API_CONFIG = {
  tmdbApiKey: "",        // cole sua chave pública do TMDB aqui
  marvelPublicKey: "",   // cole sua chave pública da Marvel aqui
};

/* ---------- ENVIO DO E-MAIL DE BOAS-VINDAS (opcional) ----------
   O e-mail é montado em js/email.js e enviado via EmailJS
   (https://www.emailjs.com — plano gratuito, 200 e-mails/mês,
   feito para frontend: a chave pública PODE ficar aqui).

   Para ativar (5 minutos):
   1) Crie a conta gratuita no EmailJS e um "Email Service"
      (Gmail, Outlook etc.) — anote o Service ID;
   2) Crie um "Email Template" com:
        To Email : {{to_email}}
        Subject  : {{subject}}
        Content  : {{{email_html}}}   (3 chaves = HTML)
      — anote o Template ID;
   3) Copie sua Public Key (Account > API Keys) e ligue `enabled`.

   Desativado (padrão): o cadastro mostra a prévia do e-mail no
   site e NENHUM dado sai do navegador.
--------------------------------------------------------- */
const EMAIL_CONFIG = {
  enabled: true,
  publicKey: "kEU1YHlskkyrvUke0",   // EmailJS: Account > API Keys > Public Key
  serviceId: "service_orxdki5",   // EmailJS: Email Services > Service ID
  templateId: "template_8rx8qsb",  // EmailJS: Email Templates > Template ID
};

/* ---------- UNIVERSOS DO MULTIVERSO ---------- */
const UNIVERSES = {
  MCU: { label: "MCU", color: "#e62429" },
  ARANHAVERSO: { label: "Aranhaverso", color: "#1f4e9c" },
  XMEN: { label: "X-Men", color: "#f1c40f" },
  SONY: { label: "Universo Sony", color: "#2ecc71" },
};

/* ---------- LINHA DO TEMPO / MAPA DE FILMES ----------
   time: minutagem aproximada (h:mm) · where: onde a cena acontece
   inTrailer: a cena aparece no trailer oficial embutido no modal
   phase: número da fase do MCU, ou null fora do MCU.
--------------------------------------------------------- */
const MOVIES = [
  {
    id: "iron-man",
    title: "Homem de Ferro",
    year: 2008,
    phase: 1,
    universe: "MCU",
    runtime: "2h 06min",
    gradient: ["#7a1f1f", "#c94b12"],
    symbol: "I",
    tagline: "O gênio, bilionário, playboy e filantropo que começou tudo.",
    moments: [
      { time: "0:12", where: "Estrada de Kunar, Afeganistão", title: "O ataque do comboio", desc: "Tony é capturado após o teste do míssil Jericho — o ferimento que muda tudo." },
      { time: "0:38", where: "Caverna dos Dez Anéis", title: "Nascimento do Mark I", desc: "A fuga da caverna com a primeira armadura: o nascimento do Homem de Ferro.", inTrailer: true },
      { time: "1:05", where: "Céu de Malibu", title: "Primeiro voo do Mark II", desc: "O teste de voo noturno sobre Malibu, com direito a pouso no carro.", inTrailer: true },
      { time: "1:57", where: "Coletiva de imprensa da Stark Industries", title: "\"Eu sou o Homem de Ferro\"", desc: "Tony revela sua identidade ao mundo — a frase que definiu o MCU." },
    ],
    cameo: { time: "1:44", where: "Gala beneficente na Disney Concert Hall", desc: "Na festa de gala, Stan Lee aparece de smoking rodeado de modelos e é confundido por Tony com Hugh Hefner." },
  },
  {
    id: "hulk",
    title: "O Incrível Hulk",
    year: 2008,
    phase: 1,
    universe: "MCU",
    runtime: "1h 52min",
    gradient: ["#14501e", "#3f9d3a"],
    symbol: "H",
    tagline: "Bruce Banner foge do exército enquanto tenta domar o gigante esmeralda.",
    moments: [
      { time: "0:55", where: "Fábrica de refrigerantes, Rocinha (RJ)", title: "Hulk na fábrica", desc: "A primeira transformação completa do filme, nas sombras da fábrica.", inTrailer: true },
      { time: "1:18", where: "Campus da Universidade de Culver", title: "Batalha no campus", desc: "Hulk enfrenta o exército de Blonsky em campo aberto, com os canhões sônicos." },
      { time: "1:38", where: "Ruas do Harlem, Nova York", title: "Hulk vs. Abominável", desc: "O confronto final no Harlem, com o famoso aplauso-trovão rachando o chão.", inTrailer: true },
    ],
    cameo: { time: "0:07", where: "Milwaukee, EUA (cena da casa)", desc: "Stan Lee bebe o refrigerante contaminado com o sangue de Banner — a pista que leva o exército até Bruce." },
  },
  {
    id: "iron-man-2",
    title: "Homem de Ferro 2",
    year: 2010,
    phase: 1,
    universe: "MCU",
    runtime: "2h 04min",
    gradient: ["#8a1c1c", "#d4a017"],
    symbol: "II",
    tagline: "O paládio está matando Tony, e o mundo quer sua armadura.",
    moments: [
      { time: "0:30", where: "Circuito de Monte Carlo, Mônaco", title: "Ataque em Mônaco", desc: "Chicote corta carros de corrida ao meio no meio do circuito.", inTrailer: true },
      { time: "1:30", where: "Stark Expo, Nova York", title: "Homem de Ferro + Máquina de Combate", desc: "Tony e Rhodes lutam lado a lado contra os drones de Hammer.", inTrailer: true },
      { time: "1:50", where: "Deserto do Novo México (pós-créditos)", title: "Pós-créditos: o martelo", desc: "O agente Coulson encontra o Mjolnir no deserto — Thor estava a caminho." },
    ],
    cameo: { time: "0:08", where: "Palco da Stark Expo", desc: "Stan Lee é apresentado ao público como o apresentador Larry King." },
  },
  {
    id: "thor",
    title: "Thor",
    year: 2011,
    phase: 1,
    universe: "MCU",
    runtime: "1h 55min",
    gradient: ["#1c2f6b", "#7d5ba6"],
    symbol: "⚡",
    tagline: "O deus do trovão aprende humildade na Terra.",
    moments: [
      { time: "0:15", where: "Jotunheim", title: "Thor vs. Gigantes de Gelo", desc: "O arrogante príncipe de Asgard quebra a trégua em Jotunheim.", inTrailer: true },
      { time: "0:55", where: "Cratera do Mjolnir, Novo México", title: "\"Não é digno\"", desc: "Thor tenta erguer o Mjolnir no deserto e falha — o fundo do poço." },
      { time: "1:20", where: "Puente Antiguo, Novo México", title: "Sacrifício contra o Destruidor", desc: "Ao se entregar para salvar a cidade, Thor volta a ser digno." },
      { time: "1:38", where: "Observatório da Bifrost, Asgard", title: "Destruição da Bifrost", desc: "Thor quebra a ponte do arco-íris para salvar Jotunheim — e se isola de Jane." },
    ],
    cameo: { time: "0:47", where: "Cratera do Mjolnir, Novo México", desc: "Stan Lee é o caipira que amarra o Mjolnir na caminhonete e arranca a caçamba tentando arrancá-lo do chão." },
  },
  {
    id: "cap1",
    title: "Capitão América: O Primeiro Vingador",
    year: 2011,
    phase: 1,
    universe: "MCU",
    runtime: "2h 04min",
    gradient: ["#14264d", "#b02334"],
    symbol: "★",
    tagline: "Steve Rogers prova que a força vem do coração, não do soro.",
    moments: [
      { time: "0:35", where: "Laboratório da SSR, Brooklyn", title: "A transformação", desc: "O franzino Steve vira o supersoldado no laboratório do Dr. Erskine.", inTrailer: true },
      { time: "1:05", where: "Base da HIDRA, Áustria", title: "Resgate dos prisioneiros", desc: "Cap invade a base da HIDRA e liberta 400 soldados sozinho." },
      { time: "1:50", where: "Sobre o Ártico (hidroavião Valkyrie)", title: "\"Eu tive um encontro marcado\"", desc: "Steve mergulha o avião no gelo, abrindo mão da dança com Peggy." },
      { time: "2:00", where: "Times Square, Nova York (2011)", title: "Despertar", desc: "Steve acorda 70 anos depois e percebe que o mundo seguiu sem ele." },
    ],
    cameo: { time: "1:12", where: "Cerimônia de homenagem ao Capitão", desc: "Stan Lee é um general na plateia e comenta: \"Pensei que ele fosse mais alto.\"" },
  },
  {
    id: "avengers",
    title: "Os Vingadores",
    year: 2012,
    phase: 1,
    universe: "MCU",
    runtime: "2h 23min",
    gradient: ["#0f1b3d", "#3867d6"],
    symbol: "A",
    tagline: "A iniciativa Vingadores finalmente se reúne.",
    moments: [
      { time: "1:42", where: "Torre Stark, Manhattan", title: "O portal se abre", desc: "O exército Chitauri invade Nova York através do cubo espacial.", inTrailer: true },
      { time: "1:52", where: "Park Avenue, em frente à Grand Central", title: "O círculo dos heróis", desc: "A câmera gira em torno dos seis Vingadores reunidos: a imagem mais icônica do MCU.", inTrailer: true },
      { time: "1:55", where: "Saguão da Torre Stark", title: "\"Puny god\"", desc: "Hulk despedaça Loki no chão da torre sem dizer uma palavra." },
      { time: "2:05", where: "Espaço, através do portal", title: "O sacrifício de Tony", desc: "Homem de Ferro carrega o míssil nuclear através do portal.", inTrailer: true },
    ],
    cameo: { time: "2:02", where: "Noticiário de TV (montagem final)", desc: "Stan Lee aparece no noticiário duvidando dos heróis: \"Super-heróis em Nova York? Me poupe.\"" },
  },
  {
    id: "iron-man-3",
    title: "Homem de Ferro 3",
    year: 2013,
    phase: 2,
    universe: "MCU",
    runtime: "2h 10min",
    gradient: ["#5c1a1a", "#c0392b"],
    symbol: "III",
    tagline: "Sem a armadura, Tony Stark ainda é o Homem de Ferro?",
    moments: [
      { time: "0:55", where: "Mansão Stark, Malibu", title: "Ataque à mansão", desc: "Helicópteros destroem a casa de Tony em Malibu — ele afunda com ela.", inTrailer: true },
      { time: "1:25", where: "Céu sobre o Atlântico", title: "Resgate no ar", desc: "Tony salva 13 pessoas em queda livre do Air Force One com uma corrente humana." },
      { time: "1:55", where: "Porto de Miami", title: "House Party Protocol", desc: "Dezenas de armaduras chegam voando para a batalha no porto.", inTrailer: true },
    ],
    cameo: { time: "0:33", where: "Concurso de beleza em Chattanooga", desc: "Stan Lee é o jurado que levanta a nota 10 com entusiasmo." },
  },
  {
    id: "thor2",
    title: "Thor: O Mundo Sombrio",
    year: 2013,
    phase: 2,
    universe: "MCU",
    runtime: "1h 52min",
    gradient: ["#241a3d", "#6c3483"],
    symbol: "☾",
    tagline: "A Convergência dos Nove Reinos ameaça a realidade.",
    moments: [
      { time: "0:40", where: "Palácio de Asgard", title: "A morte de Frigga", desc: "A rainha de Asgard morre protegendo Jane — o evento que une Thor e Loki." },
      { time: "1:05", where: "Masmorras de Asgard", title: "Fuga de Asgard", desc: "Thor liberta Loki da prisão para o plano mais improvável dos dois." },
      { time: "1:35", where: "Greenwich, Londres (entre portais)", title: "Batalha entre portais", desc: "Thor e Malekith lutam atravessando mundos por causa da Convergência.", inTrailer: true },
    ],
    cameo: { time: "0:28", where: "Instituição psiquiátrica, Londres", desc: "Stan Lee está no hospício com Erik Selvig e pergunta: \"Posso ficar com meu sapato de volta?\"" },
  },
  {
    id: "cap2",
    title: "Capitão América: O Soldado Invernal",
    year: 2014,
    phase: 2,
    universe: "MCU",
    runtime: "2h 16min",
    gradient: ["#101820", "#4a6fa5"],
    symbol: "◉",
    tagline: "A HIDRA cresceu dentro da S.H.I.E.L.D. — e o passado de Steve voltou.",
    moments: [
      { time: "0:10", where: "National Mall, Washington D.C.", title: "\"On your left\"", desc: "Steve ultrapassa Sam Wilson correndo — nasce uma amizade.", inTrailer: true },
      { time: "0:50", where: "Elevador do Triskelion", title: "Luta no elevador", desc: "Cap enfrenta sozinho dez agentes da HIDRA num elevador de vidro.", inTrailer: true },
      { time: "1:15", where: "Ponte em Washington D.C.", title: "\"Bucky?\"", desc: "O Soldado Invernal tira a máscara: o melhor amigo de Steve está vivo." },
      { time: "1:55", where: "Triskelion, rio Potomac", title: "Queda dos Helicarriers", desc: "Cap derruba o Projeto Insight trocando os alvos entre as naves." },
    ],
    cameo: { time: "1:05", where: "Museu do Ar, Washington D.C.", desc: "Stan Lee é o vigia noturno do museu do Capitão América: \"Ah, eu estou tão demitido...\"" },
  },
  {
    id: "gotg",
    title: "Guardiões da Galáxia",
    year: 2014,
    phase: 2,
    universe: "MCU",
    runtime: "2h 01min",
    gradient: ["#3d1a4d", "#a03f8c"],
    symbol: "✦",
    tagline: "Um bando de desajustados, um guaxinim e uma árvore salvam a galáxia.",
    moments: [
      { time: "0:02", where: "Ruínas de Morag", title: "Abertura com Awesome Mix", desc: "Peter Quill dança \"Come and Get Your Love\" em Morag — o tom do filme.", inTrailer: true },
      { time: "1:05", where: "Prisão Kyln", title: "Fuga de Kyln", desc: "Os cinco se unem pela primeira vez na fuga da prisão espacial." },
      { time: "1:45", where: "Xandar (batalha final)", title: "\"Somos os Guardiões da Galáxia\"", desc: "O grupo segura a Joia do Poder de mãos dadas, algo impossível para qualquer um sozinho." },
      { time: "1:50", where: "Xandar (batalha final)", title: "Duelo de dança", desc: "Quill distrai Ronan dançando: \"Dance off, bro. Me and you.\"", inTrailer: true },
    ],
    cameo: { time: "0:58", where: "Praça de Xandar", desc: "Stan Lee aparece flertando com uma jovem alienígena — Rocket o classifica como pervertido." },
  },
  {
    id: "ultron",
    title: "Vingadores: Era de Ultron",
    year: 2015,
    phase: 2,
    universe: "MCU",
    runtime: "2h 21min",
    gradient: ["#3d0f0f", "#8e44ad"],
    symbol: "Ω",
    tagline: "A IA criada para proteger a Terra decide extingui-la.",
    moments: [
      { time: "0:55", where: "Torre dos Vingadores (festa)", title: "Todos tentam erguer o Mjolnir", desc: "A festa na Torre: ninguém é digno, mas Cap faz o martelo tremer.", inTrailer: true },
      { time: "1:10", where: "Johanesburgo, África do Sul", title: "Hulkbuster vs. Hulk", desc: "Tony e o Hulk descontrolado destroem a cidade: \"Vá dormir, vá dormir.\"", inTrailer: true },
      { time: "1:45", where: "Torre dos Vingadores (laboratório)", title: "Nascimento do Visão", desc: "O sintozoide ergue o Mjolnir sem esforço — provando sua pureza." },
      { time: "1:58", where: "Sokovia (cidade flutuante)", title: "Sokovia flutua", desc: "Os Vingadores evacuam uma cidade inteira suspensa no céu.", inTrailer: true },
    ],
    cameo: { time: "0:58", where: "Torre dos Vingadores (festa)", desc: "Stan Lee é um veterano da Segunda Guerra que prova a bebida asgardiana e, bêbado, é carregado gritando \"Excelsior!\"" },
  },
  {
    id: "ant-man",
    title: "Homem-Formiga",
    year: 2015,
    phase: 2,
    universe: "MCU",
    runtime: "1h 57min",
    gradient: ["#4d1a1a", "#c0392b"],
    symbol: "🐜",
    tagline: "Pequeno no tamanho, gigante no coração.",
    moments: [
      { time: "0:45", where: "Apartamento do Scott, São Francisco", title: "Primeiro encolhimento", desc: "Scott quase morre na banheira na primeira vez que encolhe.", inTrailer: true },
      { time: "1:10", where: "Nova Instalação dos Vingadores", title: "Infiltração na base dos heróis", desc: "O teste final de Scott: roubar uma peça debaixo do nariz do Falcão." },
      { time: "1:40", where: "Quarto da Cassie", title: "Batalha no trenzinho", desc: "A luta final no quarto da Cassie, com o Thomas the Tank Engine gigante.", inTrailer: true },
    ],
    cameo: { time: "1:30", where: "Bar (história do Luis)", desc: "Stan Lee é o bartender na história exagerada de Luis: \"O cara era tipo, superlegal.\"" },
  },
  {
    id: "civil-war",
    title: "Capitão América: Guerra Civil",
    year: 2016,
    phase: 3,
    universe: "MCU",
    runtime: "2h 27min",
    gradient: ["#1a1a2e", "#b02334"],
    symbol: "✊",
    tagline: "Vingador contra Vingador. De que lado você está?",
    moments: [
      { time: "0:55", where: "Edifício em Bucareste", title: "Steve segura o helicóptero", desc: "Com os braços nus, Cap impede a fuga de Bucky — a cena dos bíceps.", inTrailer: true },
      { time: "1:05", where: "Aeroporto de Leipzig", title: "Entrada do Homem-Aranha", desc: "Peter Parker rouba o escudo do Capitão: \"Ei, pessoal!\"", inTrailer: true },
      { time: "1:20", where: "Aeroporto de Leipzig", title: "Batalha no aeroporto", desc: "Doze heróis divididos no combate mais divertido do MCU.", inTrailer: true },
      { time: "2:10", where: "Bunker da HIDRA, Sibéria", title: "Cap vs. Tony", desc: "A luta final no bunker: escudo contra reator, amizade despedaçada." },
    ],
    cameo: { time: "2:20", where: "Aeroporto (cena do pacote FedEx)", desc: "Stan Lee é o entregador da FedEx que chama Tony de \"Tony Stank\" — e Rhodey morre de rir." },
  },
  {
    id: "doctor-strange",
    title: "Doutor Estranho",
    year: 2016,
    phase: 3,
    universe: "MCU",
    runtime: "1h 55min",
    gradient: ["#1a2e1a", "#c77f0a"],
    symbol: "◬",
    tagline: "Um cirurgião arrogante descobre que o universo é infinitamente maior.",
    moments: [
      { time: "0:30", where: "Kamar-Taj (dimensões alternativas)", title: "Viagem astral", desc: "A Anciã lança Strange numa viagem psicodélica pelas dimensões.", inTrailer: true },
      { time: "1:25", where: "Hong Kong (tempo revertido)", title: "Batalha no tempo reverso", desc: "A cidade se desfaz ao contrário enquanto todos lutam." },
      { time: "1:40", where: "Dimensão Negra", title: "\"Dormammu, vim negociar\"", desc: "Strange prende o demônio num loop temporal — a vitória mais criativa do MCU.", inTrailer: true },
    ],
    cameo: { time: "0:42", where: "Ônibus em Nova York", desc: "Stan Lee está no ônibus lendo \"As Portas da Percepção\" enquanto Strange e Mordo atravessam o vidro lutando." },
  },
  {
    id: "gotg2",
    title: "Guardiões da Galáxia Vol. 2",
    year: 2017,
    phase: 3,
    universe: "MCU",
    runtime: "2h 16min",
    gradient: ["#123d2e", "#27ae60"],
    symbol: "❀",
    tagline: "O pai de Peter Quill é um planeta. Isso não é uma boa notícia.",
    moments: [
      { time: "0:03", where: "Plataforma dos Sovereign", title: "Baby Groot na abertura", desc: "Enquanto todos lutam contra o monstro, Groot dança \"Mr. Blue Sky\".", inTrailer: true },
      { time: "1:10", where: "Nave Eclector", title: "Fuga com Yondu e Rocket", desc: "Yondu e sua flecha massacram os Saqueadores em câmera lenta." },
      { time: "1:55", where: "Espaço (despedida)", title: "O funeral de Yondu", desc: "\"Ele pode ter sido seu pai, mas não seu papai.\" O adeus mais emocionante do MCU." },
    ],
    cameo: { time: "0:35", where: "Planeta dos Vigias", desc: "Stan Lee é um astronauta contando histórias de seus cameos para um grupo de Vigias — confirmando a teoria dos fãs." },
  },
  {
    id: "spiderman-homecoming",
    title: "Homem-Aranha: De Volta ao Lar",
    year: 2017,
    phase: 3,
    universe: "MCU",
    runtime: "2h 13min",
    gradient: ["#8e1616", "#1f4e9c"],
    symbol: "🕷",
    tagline: "Peter Parker quer ser Vingador, mas ainda tem lição de casa.",
    moments: [
      { time: "0:05", where: "Aeroporto de Leipzig (vlog)", title: "O vlog da Guerra Civil", desc: "A batalha do aeroporto do ponto de vista do Peter, com celular na mão.", inTrailer: true },
      { time: "1:00", where: "Monumento a Washington", title: "Resgate no obelisco", desc: "Peter escala o monumento e salva a turma no elevador em queda." },
      { time: "1:35", where: "Escombros do galpão do Abutre", title: "\"Se você não é nada sem o traje...\"", desc: "Preso sob os escombros, Peter levanta o teto na força do desespero — a cena mais fiel aos quadrinhos.", inTrailer: true },
    ],
    cameo: { time: "0:38", where: "Rua do Queens (janela)", desc: "Stan Lee é o vizinho Gary, gritando da janela: \"Não me faça descer aí, seu moleque!\"" },
  },
  {
    id: "thor3",
    title: "Thor: Ragnarok",
    year: 2017,
    phase: 3,
    universe: "MCU",
    runtime: "2h 10min",
    gradient: ["#123d3d", "#16a085"],
    symbol: "⚒",
    tagline: "Asgard cai, Thor vira gladiador e o Hulk vira astro de arena.",
    moments: [
      { time: "0:05", where: "Muspelheim", title: "Thor vs. Surtur", desc: "A abertura ao som de \"Immigrant Song\": Thor despacha o demônio de fogo.", inTrailer: true },
      { time: "0:55", where: "Arena do Grão-Mestre, Sakaar", title: "Thor vs. Hulk na arena", desc: "A luta dos \"amigos do trabalho\" — o confronto que os fãs pediam há anos.", inTrailer: true },
      { time: "1:50", where: "Bifrost, Asgard", title: "O Deus do Trovão desperta", desc: "Sem martelo, Thor canaliza o trovão puro e desce do Bifrost voando entre raios.", inTrailer: true },
    ],
    cameo: { time: "0:30", where: "Sala de corte de cabelo, Sakaar", desc: "Stan Lee é o barbeiro sádico que corta o cabelo de Thor com uma máquina de múltiplas lâminas." },
  },
  {
    id: "black-panther",
    title: "Pantera Negra",
    year: 2018,
    phase: 3,
    universe: "MCU",
    runtime: "2h 14min",
    gradient: ["#0d0d0d", "#6c2bd9"],
    symbol: "◆",
    tagline: "Wakanda para sempre.",
    moments: [
      { time: "0:20", where: "Cachoeira dos Guerreiros, Wakanda", title: "Ritual de combate", desc: "T'Challa defende o trono em combate ritual diante de toda Wakanda.", inTrailer: true },
      { time: "0:50", where: "Ruas de Busan, Coreia do Sul", title: "Perseguição em Busan", desc: "O Pantera surfa em carros na perseguição noturna.", inTrailer: true },
      { time: "1:50", where: "Minas de vibranium, Wakanda", title: "Guerra por Wakanda", desc: "Rinocerontes de guerra, tribos rivais e T'Challa vs. Killmonger nos trilhos.", inTrailer: true },
    ],
    cameo: { time: "0:48", where: "Cassino de Busan", desc: "Stan Lee recolhe as fichas da mesa de T'Challa: \"Vou guardar isso aqui pra você.\"" },
  },
  {
    id: "infinity-war",
    title: "Vingadores: Guerra Infinita",
    year: 2018,
    phase: 3,
    universe: "MCU",
    runtime: "2h 29min",
    gradient: ["#1a1a3d", "#f1c40f"],
    symbol: "∞",
    tagline: "Thanos chegou. E desta vez, os heróis perdem.",
    moments: [
      { time: "0:05", where: "Nave Statesman", title: "Loki vs. Thanos", desc: "\"Temos um Hulk.\" — os primeiros dez minutos já mudam tudo.", inTrailer: true },
      { time: "2:05", where: "Campo de batalha de Wakanda", title: "A chegada de Thor", desc: "Trovões rasgam o céu: \"Tragam-me Thanos!\" — a entrada mais aplaudida dos cinemas.", inTrailer: true },
      { time: "2:25", where: "Wakanda (floresta)", title: "O estalo", desc: "Thanos estala os dedos. Metade do universo vira pó, começando por Bucky: \"Steve?\"" },
      { time: "2:28", where: "Wakanda (floresta)", title: "\"Sr. Stark... eu não me sinto bem\"", desc: "Peter Parker se desfaz nos braços de Tony — a cena que fez o mundo chorar." },
    ],
    cameo: { time: "0:25", where: "Ônibus escolar, Queens", desc: "Stan Lee é o motorista do ônibus: \"Qual é o problema, crianças? Nunca viram uma nave espacial?\"" },
  },
  {
    id: "ant-man-wasp",
    title: "Homem-Formiga e a Vespa",
    year: 2018,
    phase: 3,
    universe: "MCU",
    runtime: "1h 58min",
    gradient: ["#4d3d1a", "#e67e22"],
    symbol: "∿",
    tagline: "Uma missão no Reino Quântico no meio do caos do estalo.",
    moments: [
      { time: "0:35", where: "Cozinha do restaurante", title: "A Vespa na cozinha", desc: "Hope despacha capangas deslizando pela bancada em tamanho miniatura.", inTrailer: true },
      { time: "1:10", where: "Ruas de São Francisco", title: "Perseguição em miniatura", desc: "Carros que encolhem e crescem no meio do trânsito.", inTrailer: true },
      { time: "1:50", where: "Túnel quântico (pós-créditos)", title: "Pós-créditos devastador", desc: "Scott fica preso no Reino Quântico enquanto a família Pym vira pó no estalo." },
    ],
    cameo: { time: "0:40", where: "Rua de São Francisco", desc: "Stan Lee tenta abrir o próprio carro bem na hora em que ele encolhe: \"Os anos 60 foram ótimos, mas agora estou pagando o preço.\"" },
  },
  {
    id: "captain-marvel",
    title: "Capitã Marvel",
    year: 2019,
    phase: 3,
    universe: "MCU",
    runtime: "2h 03min",
    gradient: ["#1a3d4d", "#c0392b"],
    symbol: "✰",
    tagline: "Mais alto, mais longe, mais rápido.",
    moments: [
      { time: "0:25", where: "Metrô de Los Angeles", title: "Luta no trem", desc: "Carol enfrenta um Skrull disfarçado de senhorinha no metrô.", inTrailer: true },
      { time: "1:35", where: "Base Kree (laboratório)", title: "Poder total desbloqueado", desc: "Carol se liberta do inibidor Kree e vira binária: pura energia cósmica." },
      { time: "1:50", where: "Órbita da Terra", title: "Atravessando a nave de Ronan", desc: "Carol destrói a nave de guerra Kree sozinha, voando de ponta a ponta.", inTrailer: true },
    ],
    cameo: { time: "0:28", where: "Metrô de Los Angeles", desc: "Stan Lee lê o roteiro de \"O Balconista\" (filme em que atuou em 1995) — o primeiro cameo exibido após sua morte, com tributo na abertura do filme." },
  },
  {
    id: "endgame",
    title: "Vingadores: Ultimato",
    year: 2019,
    phase: 3,
    universe: "MCU",
    runtime: "3h 01min",
    gradient: ["#0d0d2e", "#e62429"],
    symbol: "◈",
    tagline: "Custe o que custar.",
    moments: [
      { time: "1:58", where: "Ruínas da base dos Vingadores", title: "Cap levanta o Mjolnir", desc: "Onze anos de espera: Steve Rogers é digno e enfrenta Thanos sozinho." },
      { time: "2:19", where: "Ruínas da base dos Vingadores", title: "\"À sua esquerda\"", desc: "Os portais se abrem e todos os heróis retornam para a batalha final — o ápice do cinema de heróis." },
      { time: "2:22", where: "Ruínas da base dos Vingadores", title: "\"Avante, Vingadores\"", desc: "Cap finalmente diz a frase completa antes do ataque em massa." },
      { time: "2:42", where: "Campo de batalha final", title: "\"Eu sou... o Homem de Ferro\"", desc: "Tony estala os dedos com as Joias e encerra a saga como começou." },
      { time: "2:50", where: "Casa da Peggy, década de 1940", title: "A dança com Peggy", desc: "Steve devolve as Joias, vive a vida que merecia e entrega o escudo a Sam." },
    ],
    cameo: { time: "1:55", where: "Estrada em Nova Jersey, 1970", desc: "Último cameo de Stan Lee no MCU: dirigindo em 1970, ele grita pela janela \"Façam amor, não guerra!\" — um adeus perfeito." },
  },
  {
    id: "spiderman-far-from-home",
    title: "Homem-Aranha: Longe de Casa",
    year: 2019,
    phase: 3,
    universe: "MCU",
    runtime: "2h 09min",
    gradient: ["#8e1616", "#123d3d"],
    symbol: "✈",
    tagline: "Peter tenta tirar férias. O multiverso não deixa.",
    moments: [
      { time: "1:15", where: "Berlim (ilusão do Mysterio)", title: "A ilusão de Mysterio", desc: "O pesadelo em que o túmulo de Tony ganha vida — efeitos visuais de cair o queixo." },
      { time: "1:45", where: "Tower Bridge, Londres", title: "Batalha na Tower Bridge", desc: "Peter usa o sentido aranha de olhos fechados para derrotar os drones.", inTrailer: true },
      { time: "2:05", where: "Telões de Nova York (pós-créditos)", title: "Pós-créditos histórico", desc: "Mysterio revela a identidade de Peter para o mundo inteiro." },
    ],
    cameo: null,
    cameoNote: "Primeiro filme do MCU sem cameo de Stan Lee, falecido em novembro de 2018. O filme abre com uma homenagem a ele e a Tony Stark.",
  },
  {
    id: "black-widow",
    title: "Viúva Negra",
    year: 2021,
    phase: 4,
    universe: "MCU",
    runtime: "2h 14min",
    gradient: ["#14141c", "#8e1616"],
    symbol: "⌛",
    tagline: "Natasha confronta o passado que a transformou em assassina.",
    moments: [
      { time: "0:15", where: "Ohio, EUA (1995)", title: "A fuga de Ohio", desc: "A família falsa revela sua verdadeira natureza numa fuga desesperada de avião." },
      { time: "0:45", where: "Ruas de Budapeste", title: "Irmãs contra Treinador", desc: "Natasha e Yelena enfrentam o Treinador numa perseguição pela cidade.", inTrailer: true },
      { time: "1:50", where: "Sala Vermelha (fortaleza voadora)", title: "Queda da Sala Vermelha", desc: "Natasha derruba a fortaleza de Dreykov e liberta as Viúvas do controle mental.", inTrailer: true },
    ],
    cameo: null,
    cameoNote: "Sem cameo: Stan Lee faleceu em 2018. O MCU segue em frente carregando o universo que ele ajudou a criar.",
  },
  {
    id: "shang-chi",
    title: "Shang-Chi e a Lenda dos Dez Anéis",
    year: 2021,
    phase: 4,
    universe: "MCU",
    runtime: "2h 12min",
    gradient: ["#4d0f0f", "#c77f0a"],
    symbol: "⑩",
    tagline: "O filho do Mandarim foge do próprio legado — até ele bater à porta.",
    moments: [
      { time: "0:30", where: "Ônibus articulado, São Francisco", title: "Luta no ônibus", desc: "A melhor cena de ação à la Jackie Chan do MCU: um ônibus desgovernado nas ladeiras.", inTrailer: true },
      { time: "1:15", where: "Ta Lo (dimensão mística)", title: "Ta Lo", desc: "A vila mística aparece entre as montanhas, com criaturas saídas do folclore chinês." },
      { time: "1:50", where: "Ta Lo (batalha final)", title: "Os anéis mudam de dono", desc: "Shang-Chi domina os Dez Anéis e cavalga o Grande Protetor contra o Devorador de Almas.", inTrailer: true },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee. Fique ligado na cena pós-créditos: os anéis estão emitindo um sinal para algo maior.",
  },
  {
    id: "eternals",
    title: "Eternos",
    year: 2021,
    phase: 4,
    universe: "MCU",
    runtime: "2h 36min",
    gradient: ["#1a2e3d", "#b8860b"],
    symbol: "✺",
    tagline: "Sete mil anos protegendo a humanidade — sem nunca interferir.",
    moments: [
      { time: "0:10", where: "Mesopotâmia, 5000 a.C.", title: "A chegada à Terra", desc: "Os Eternos enfrentam os Deviantes diante dos primeiros humanos.", inTrailer: true },
      { time: "1:20", where: "Nave Domo", title: "A verdade sobre a missão", desc: "A Emergência é revelada: salvar a Terra significa destruí-la." },
      { time: "2:10", where: "Ilha no Oceano Índico", title: "Congelando Tiamut", desc: "Sersi transforma o Celestial nascente em mármore, com o planeta inteiro em jogo." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee. O filme abre as portas cósmicas do MCU: Celestiais, Deviantes e até um certo vampiro citado nos créditos.",
  },
  {
    id: "spiderman-no-way-home",
    title: "Homem-Aranha: Sem Volta para Casa",
    year: 2021,
    phase: 4,
    universe: "MCU",
    runtime: "2h 28min",
    gradient: ["#8e1616", "#e67e22"],
    symbol: "◭",
    tagline: "Três gerações de Aranhas. Um único filme.",
    moments: [
      { time: "1:35", where: "Laboratório da Happy / teias no apartamento", title: "Os três Aranhas se encontram", desc: "Tobey Maguire e Andrew Garfield atravessam o multiverso: o cinema veio abaixo." },
      { time: "2:00", where: "Estátua da Liberdade", title: "O resgate da MJ", desc: "O Aranha de Garfield salva a queda de MJ — redenção pela Gwen Stacy." },
      { time: "2:15", where: "Estátua da Liberdade", title: "O sacrifício final", desc: "Peter pede que o mundo o esqueça para fechar o multiverso — incluindo MJ e Ned." },
    ],
    cameo: null,
    cameoNote: "Sem cameo, mas Stan Lee é homenageado: o táxi que passa na cena final traz o número 1228, seu aniversário (28/12).",
  },
  {
    id: "doctor-strange-2",
    title: "Doutor Estranho no Multiverso da Loucura",
    year: 2022,
    phase: 4,
    universe: "MCU",
    runtime: "2h 06min",
    gradient: ["#2e1a3d", "#c0392b"],
    symbol: "◉",
    tagline: "Wanda quer seus filhos de volta — em qualquer universo, a qualquer custo.",
    moments: [
      { time: "0:20", where: "Ruas de Nova York", title: "Strange vs. Gargantos", desc: "Um polvo gigante interdimensional destrói Nova York caçando America Chavez.", inTrailer: true },
      { time: "1:10", where: "Quartel dos Illuminati, Terra-838", title: "Wanda vs. Illuminati", desc: "A Feiticeira Escarlate despacha os heróis mais poderosos da Terra-838 sozinha." },
      { time: "1:45", where: "Monte Wundagore", title: "Strange Zumbi", desc: "Possuindo o próprio cadáver e com uma capa de espíritos, Strange enfrenta Wanda." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee, mas o filme é uma carta de amor ao multiverso dos quadrinhos que ele ajudou a imaginar.",
  },
  {
    id: "thor4",
    title: "Thor: Amor e Trovão",
    year: 2022,
    phase: 4,
    universe: "MCU",
    runtime: "1h 59min",
    gradient: ["#123d3d", "#e62429"],
    symbol: "♥",
    tagline: "O Mjolnir voltou — mas escolheu outra digna.",
    moments: [
      { time: "0:25", where: "Nova Asgard", title: "Jane, a Poderosa Thor", desc: "O martelo reforjado voa para as mãos de Jane Foster no meio da batalha.", inTrailer: true },
      { time: "0:55", where: "Omnipotence City", title: "A cidade dos deuses", desc: "Thor invade a cidade dos deuses e sai sem roupa, cortesia de Zeus.", inTrailer: true },
      { time: "1:40", where: "Reino Sombrio de Gorr", title: "Crianças de Asgard", desc: "Thor empresta seu trovão às crianças sequestradas para a batalha final." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee. Taika Waititi volta com o mesmo caos colorido de Ragnarok.",
  },
  {
    id: "black-panther-2",
    title: "Pantera Negra: Wakanda Para Sempre",
    year: 2022,
    phase: 4,
    universe: "MCU",
    runtime: "2h 41min",
    gradient: ["#0d0d0d", "#1a6fa5"],
    symbol: "◆",
    tagline: "Wakanda chora seu rei — e encara o fundo do mar.",
    moments: [
      { time: "0:05", where: "Capital de Wakanda", title: "O funeral de T'Challa", desc: "O cortejo silencioso pelas ruas de Wakanda: cinema e despedida real de Chadwick Boseman." },
      { time: "0:50", where: "Rio que corta Wakanda", title: "Namor ataca", desc: "Os talokanos emergem do rio e inundam a capital de Wakanda." },
      { time: "2:15", where: "Navio talokano (batalha final)", title: "Shuri assume o manto", desc: "Movida por luto e fúria, Shuri toma a erva em forma de coração e vira a nova Pantera.", inTrailer: true },
    ],
    cameo: null,
    cameoNote: "Sem cameo. O filme é uma homenagem dupla: a T'Challa/Chadwick Boseman e ao legado que Stan Lee e Jack Kirby criaram em 1966.",
  },
  {
    id: "ant-man-3",
    title: "Homem-Formiga e a Vespa: Quantumania",
    year: 2023,
    phase: 5,
    universe: "MCU",
    runtime: "2h 04min",
    gradient: ["#3d1a4d", "#e67e22"],
    symbol: "⏣",
    tagline: "O Reino Quântico esconde o próximo Thanos: Kang, o Conquistador.",
    moments: [
      { time: "0:20", where: "São Francisco → Reino Quântico", title: "Queda no Reino Quântico", desc: "A família inteira é sugada para um universo subatômico cheio de vida estranha.", inTrailer: true },
      { time: "1:10", where: "Axia, capital do Reino Quântico", title: "Kang em ação", desc: "O Conquistador mostra por que os próximos filmes dos Vingadores levam seu nome.", inTrailer: true },
      { time: "1:45", where: "Axia (batalha final)", title: "O exército de formigas", desc: "As formigas de Scott, evoluídas por milênios, chegam para virar a batalha." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee. As duas cenas pós-créditos apresentam o Conselho de Kangs — o futuro do multiverso.",
  },
  {
    id: "gotg3",
    title: "Guardiões da Galáxia Vol. 3",
    year: 2023,
    phase: 5,
    universe: "MCU",
    runtime: "2h 30min",
    gradient: ["#123d2e", "#8e1616"],
    symbol: "❂",
    tagline: "A última missão dos Guardiões é salvar um dos seus.",
    moments: [
      { time: "0:35", where: "Laboratório do Alto Evolucionário (flashbacks)", title: "O passado de Rocket", desc: "Os flashbacks do Lote 89 explicam o guaxinim — prepare o lenço." },
      { time: "1:40", where: "Nave do Alto Evolucionário (corredor)", title: "O corredor", desc: "Plano-sequência insano dos Guardiões lutando ao som de \"No Sleep Till Brooklyn\".", inTrailer: true },
      { time: "2:10", where: "Nave do Alto Evolucionário", title: "Todos os seres importam", desc: "O grupo arrisca tudo para salvar não só Rocket, mas todas as crianças e animais." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee, mas a despedida de James Gunn honra o espírito dos desajustados que Stan sempre defendeu.",
  },
  {
    id: "the-marvels",
    title: "As Marvels",
    year: 2023,
    phase: 5,
    universe: "MCU",
    runtime: "1h 45min",
    gradient: ["#1a3d4d", "#e62429"],
    symbol: "✵",
    tagline: "Carol, Monica e Kamala trocam de lugar toda vez que usam seus poderes.",
    moments: [
      { time: "0:25", where: "Três planetas simultaneamente", title: "A troca de lugares", desc: "A luta sincronizada em três lugares ao mesmo tempo, com Kamala surtando de alegria.", inTrailer: true },
      { time: "0:50", where: "Planeta Aladna", title: "O planeta musical", desc: "Em Aladna, todos se comunicam cantando — e Carol vira princesa por acidente." },
      { time: "1:20", where: "Estação espacial S.A.B.E.R.", title: "Fugindo com os Flerken", desc: "A evacuação da estação usando gatinhos Flerken como... transporte.", inTrailer: true },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee. A cena pós-créditos abre uma porta enorme para os mutantes no MCU.",
  },
  {
    id: "deadpool-wolverine",
    title: "Deadpool & Wolverine",
    year: 2024,
    phase: 5,
    universe: "MCU",
    runtime: "2h 08min",
    gradient: ["#8e1616", "#f1c40f"],
    symbol: "✕",
    tagline: "O Mercenário Tagarela recruta o pior Wolverine do multiverso.",
    moments: [
      { time: "0:05", where: "Floresta de North Dakota (tumba do Logan)", title: "Abertura na fossa", desc: "Deadpool 'dança' com os restos do Logan de 2017 ao som de *NSYNC — o tom está dado.", inTrailer: true },
      { time: "0:55", where: "O Vazio (fim do tempo)", title: "A resistência no Vazio", desc: "Elektra, Blade, Gambit e X-23: o retorno de heróis que o tempo esqueceu." },
      { time: "1:45", where: "O Vazio (batalha final)", title: "Batalha ao som de Like a Prayer", desc: "Deadpool e Wolverine lado a lado contra o exército de variantes — fan service no volume máximo." },
    ],
    cameo: null,
    cameoNote: "Sem cameo físico, mas Stan Lee é homenageado em um letreiro de ônibus: 'Stan Lee 1922–2018'. O filme inteiro é uma carta de amor à era Fox.",
  },
  {
    id: "cap4",
    title: "Capitão América: Admirável Mundo Novo",
    year: 2025,
    phase: 5,
    universe: "MCU",
    runtime: "1h 58min",
    gradient: ["#14264d", "#e62429"],
    symbol: "★",
    tagline: "Sam Wilson prova que o escudo escolheu certo.",
    moments: [
      { time: "0:30", where: "Céu do México", title: "Asas de vibranium", desc: "O novo traje do Cap voa, fatia e devolve o escudo como bumerangue de energia.", inTrailer: true },
      { time: "1:00", where: "Ilha Celestial, Oceano Índico", title: "A Ilha Celestial", desc: "O corpo de Tiamut vira a fonte de adamantium mais disputada do planeta." },
      { time: "1:40", where: "Casa Branca, Washington D.C.", title: "Hulk Vermelho", desc: "O presidente Ross perde o controle e destrói o jardim da Casa Branca em plena fúria gama.", inTrailer: true },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee. O legado do Capitão América que ele co-criou segue vivo nas mãos de Sam Wilson.",
  },
  {
    id: "thunderbolts",
    title: "Thunderbolts*",
    year: 2025,
    phase: 5,
    universe: "MCU",
    runtime: "2h 07min",
    gradient: ["#1a1a2e", "#6c2bd9"],
    symbol: "ϟ",
    tagline: "Os descartáveis do MCU descobrem que ninguém é descartável.",
    moments: [
      { time: "0:25", where: "Cofre da O.X.E., deserto de Utah", title: "O cofre da Valentina", desc: "Yelena, Walker, Fantasma e Treinador tentam se matar numa sala projetada para isso.", inTrailer: true },
      { time: "1:05", where: "Torre dos Vingadores (Watchtower)", title: "Sentinela desperta", desc: "Bob descobre que é a arma mais poderosa — e mais instável — do planeta." },
      { time: "1:50", where: "O Vazio (mente do Bob)", title: "O abraço no Vazio", desc: "A batalha final não é de socos: o grupo atravessa as memórias de Bob para tirá-lo da escuridão." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee. O asterisco do título é explicado na cena pós-créditos — assista até o fim.",
  },
  {
    id: "fantastic-four",
    title: "Quarteto Fantástico: Primeiros Passos",
    year: 2025,
    phase: 6,
    universe: "MCU",
    runtime: "1h 55min",
    gradient: ["#1f4e9c", "#7ec8e3"],
    symbol: "4",
    tagline: "A Primeira Família da Marvel finalmente chega ao MCU — numa Terra retrô-futurista.",
    moments: [
      { time: "0:15", where: "Nova York, Terra-828", title: "Terra-828", desc: "Nova York dos anos 60 como nunca existiu: carros voadores, robôs caseiros e o Baxter Building.", inTrailer: true },
      { time: "0:40", where: "Times Square, Terra-828", title: "A chegada de Shalla-Bal", desc: "A Surfista Prateada desce dos céus com um recado: Galactus está a caminho.", inTrailer: true },
      { time: "1:30", where: "Órbita da Terra-828", title: "Esconder a Terra", desc: "Reed propõe o plano mais insano da história: teleportar o planeta inteiro para longe de Galactus." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee — mas o Quarteto foi a primeira HQ que ele e Jack Kirby criaram juntos, em 1961. O ciclo se fecha.",
  },
  {
    id: "spiderman-2002",
    title: "Homem-Aranha",
    year: 2002,
    phase: null,
    universe: "ARANHAVERSO",
    runtime: "2h 01min",
    gradient: ["#8e1616", "#1a1a2e"],
    symbol: "🕷",
    tagline: "O filme que ensinou Hollywood a fazer cinema de herói.",
    moments: [
      { time: "0:25", where: "Laboratório da Columbia University", title: "A picada da aranha", desc: "Uma aranha geneticamente modificada muda a vida de Peter Parker para sempre." },
      { time: "1:05", where: "Beco chuvoso, Nova York", title: "O beijo de cabeça para baixo", desc: "Chuva, beco e a cena mais romântica da história dos filmes de herói." },
      { time: "1:45", where: "Ponte Queensboro, Nova York", title: "O teleférico", desc: "O Duende Verde obriga Peter a escolher entre MJ e um teleférico cheio de crianças — e Nova York revida com tijolos.", inTrailer: true },
    ],
    cameo: { time: "0:58", where: "Festival na Times Square", desc: "Durante o ataque do Duende Verde, Stan Lee protege uma garotinha dos escombros que caem." },
  },
  {
    id: "spiderman-2",
    title: "Homem-Aranha 2",
    year: 2004,
    phase: null,
    universe: "ARANHAVERSO",
    runtime: "2h 07min",
    gradient: ["#8e1616", "#3d3d3d"],
    symbol: "🕸",
    tagline: "Considerado por muitos o melhor filme de super-herói já feito.",
    moments: [
      { time: "0:45", where: "Ruas de Manhattan", title: "Pizza em 8 minutos", desc: "Peter tenta equilibrar entregas de pizza e heroísmo — e falha gloriosamente." },
      { time: "1:20", where: "Trem elevado, Nova York", title: "A cena do trem", desc: "Peter para um trem desgovernado com as próprias teias e o corpo. Nova York devolve o favor carregando-o nos braços.", inTrailer: true },
      { time: "1:55", where: "Píer no East River", title: "O sol no rio", desc: "Octavius afunda o próprio reator de fusão: \"Não morrerei como um monstro.\"" },
    ],
    cameo: { time: "1:18", where: "Calçada em Manhattan", desc: "Stan Lee puxa uma pessoa para longe dos escombros durante a luta entre o Aranha e o Doutor Octopus." },
  },
  {
    id: "spiderman-3",
    title: "Homem-Aranha 3",
    year: 2007,
    phase: null,
    universe: "ARANHAVERSO",
    runtime: "2h 19min",
    gradient: ["#0d0d0d", "#8e1616"],
    symbol: "🕷",
    tagline: "O traje negro traz à tona o pior de Peter Parker.",
    moments: [
      { time: "0:35", where: "Apartamento do Peter", title: "O simbionte chega", desc: "A gosma negra se funde ao traje durante a noite — e Peter acorda pendurado de cabeça para baixo.", inTrailer: true },
      { time: "1:10", where: "Ruas de Nova York", title: "Peter malvado", desc: "O Peter do mal arrasa corações e dança pelas ruas. Vergonha alheia icônica." },
      { time: "1:55", where: "Canteiro de obras (batalha final)", title: "Três contra dois", desc: "Peter e Harry, lado a lado uma última vez, contra Venom e Homem-Areia.", inTrailer: true },
    ],
    cameo: { time: "0:52", where: "Letreiro da Times Square", desc: "Stan Lee lê o letreiro ao lado de Peter: \"Sabe, acho que uma pessoa pode fazer a diferença. 'Nuff said.\"" },
  },
  {
    id: "amazing-spiderman",
    title: "O Espetacular Homem-Aranha",
    year: 2012,
    phase: null,
    universe: "ARANHAVERSO",
    runtime: "2h 16min",
    gradient: ["#1f4e9c", "#0d0d0d"],
    symbol: "🕷",
    tagline: "Andrew Garfield traz um Peter mais skate, mais ciência, mais Gwen.",
    moments: [
      { time: "0:30", where: "Skatepark do Queens", title: "Skate e teias", desc: "Peter testa seus poderes no skatepark num dos treinos mais estilosos do personagem." },
      { time: "1:00", where: "Colégio Midtown (biblioteca)", title: "Luta na escola", desc: "O Lagarto invade o colégio — com um bibliotecário muito especial de fones de ouvido.", inTrailer: true },
      { time: "1:50", where: "Ruas de Manhattan", title: "Os guindastes", desc: "Os operários de Nova York alinham guindastes para o Aranha ferido balançar até Oscorp. Arrepio garantido." },
    ],
    cameo: { time: "1:02", where: "Biblioteca do colégio Midtown", desc: "Stan Lee é o bibliotecário que ouve música clássica de olhos fechados enquanto Aranha e Lagarto destroem tudo atrás dele." },
  },
  {
    id: "amazing-spiderman-2",
    title: "O Espetacular Homem-Aranha 2",
    year: 2014,
    phase: null,
    universe: "ARANHAVERSO",
    runtime: "2h 22min",
    gradient: ["#1f4e9c", "#c0392b"],
    symbol: "⚡",
    tagline: "O dia em que o herói falhou — e o cinema de heróis nunca mais foi o mesmo.",
    moments: [
      { time: "0:15", where: "Times Square", title: "Electro na Times Square", desc: "Max Dillon vira pura eletricidade no coração de Nova York.", inTrailer: true },
      { time: "1:25", where: "Torre Oscorp", title: "O duende de Harry", desc: "Harry Osborn descobre o soro e vira o Duende Verde diante de Peter." },
      { time: "2:00", where: "Torre do relógio", title: "A queda da torre", desc: "A teia em forma de mão chega um segundo tarde demais. A cena mais dolorosa de qualquer filme do Aranha." },
    ],
    cameo: { time: "0:22", where: "Formatura do colégio Midtown", desc: "Stan Lee aponta para o palco: \"Acho que conheço aquele cara!\"" },
  },
  {
    id: "spider-verse",
    title: "Homem-Aranha no Aranhaverso",
    year: 2018,
    phase: null,
    universe: "ARANHAVERSO",
    runtime: "1h 57min",
    gradient: ["#e62429", "#6c2bd9"],
    symbol: "🕸",
    tagline: "Qualquer um pode usar a máscara. Animação que mudou a animação.",
    moments: [
      { time: "0:40", where: "Brooklyn, universo do Miles", title: "Os Aranhas chegam", desc: "Peter B. Parker, Gwen, Noir, Porco-Aranha e Peni: o multiverso bate à porta do Miles.", inTrailer: true },
      { time: "1:10", where: "Telhado de um arranha-céu, Brooklyn", title: "O salto de fé", desc: "Miles pula do prédio ao som de \"What's Up Danger\" — o maior momento de cinema de 2018.", inTrailer: true },
      { time: "1:45", where: "Acelerador de partículas", title: "Um novo Aranha", desc: "Miles, finalmente com seu próprio traje, derrota o Rei do Crime e assume o manto do seu universo." },
    ],
    cameo: { time: "0:35", where: "Loja de fantasias do Brooklyn", desc: "Stan Lee é o vendedor da loja: \"A fantasia sempre acaba servindo... eventualmente.\" Exibido semanas após sua morte." },
  },
  {
    id: "across-spider-verse",
    title: "Homem-Aranha: Através do Aranhaverso",
    year: 2023,
    phase: null,
    universe: "ARANHAVERSO",
    runtime: "2h 20min",
    gradient: ["#6c2bd9", "#e62429"],
    symbol: "∞",
    tagline: "Miles contra o multiverso inteiro — e contra o próprio roteiro.",
    moments: [
      { time: "0:30", where: "Terra-65", title: "Gwen na Terra-65", desc: "A abertura em aquarela com a bateria da Gwen vale um filme inteiro.", inTrailer: true },
      { time: "1:35", where: "Nova York 2099 / Sociedade Aranha", title: "A perseguição da Sociedade", desc: "Centenas de Aranhas caçando Miles por todos os universos — easter egg por segundo.", inTrailer: true },
      { time: "2:05", where: "Terra-42", title: "Terra-42", desc: "Miles acorda no universo errado, diante de si mesmo como Gatuno. Gancho brutal para o próximo filme." },
    ],
    cameo: null,
    cameoNote: "Sem cameo físico, mas Stan Lee aparece em recortes e homenagens visuais espalhados pelo multiverso animado.",
  },
  {
    id: "xmen-2000",
    title: "X-Men",
    year: 2000,
    phase: null,
    universe: "XMEN",
    runtime: "1h 44min",
    gradient: ["#1a2e1a", "#f1c40f"],
    symbol: "✕",
    tagline: "O filme que provou, em 2000, que quadrinhos levavam a sério no cinema.",
    moments: [
      { time: "0:10", where: "Alberta, Canadá", title: "A jaula do Wolverine", desc: "Logan luta por dinheiro numa jaula — a apresentação perfeita do personagem." },
      { time: "0:50", where: "Mansão Xavier, Westchester", title: "Ataque à escola", desc: "A Irmandade invade a mansão Xavier e os alunos mostram seus poderes pela primeira vez." },
      { time: "1:30", where: "Estátua da Liberdade, Nova York", title: "O plano de Magneto", desc: "O confronto no topo da estátua, com a equipe unida pela primeira vez.", inTrailer: true },
    ],
    cameo: { time: "0:42", where: "Praia (resgate do Senador Kelly)", desc: "Stan Lee é o vendedor de cachorro-quente na praia quando o Senador Kelly emerge do mar, transformado." },
  },
  {
    id: "days-of-future-past",
    title: "X-Men: Dias de um Futuro Esquecido",
    year: 2014,
    phase: null,
    universe: "XMEN",
    runtime: "2h 12min",
    gradient: ["#1a1a2e", "#f1c40f"],
    symbol: "⌛",
    tagline: "Passado e futuro colidem para impedir o fim dos mutantes.",
    moments: [
      { time: "0:10", where: "Futuro devastado (2023)", title: "O futuro sombrio", desc: "Os Sentinelas caçam os últimos mutantes — os X-Men morrem, voltam e lutam de novo.", inTrailer: true },
      { time: "0:55", where: "Pentágono (cozinha), 1973", title: "A cozinha do Mercúrio", desc: "Quicksilver corre em câmera ultra-lenta ao som de \"Time in a Bottle\": a cena mais inventiva da franquia.", inTrailer: true },
      { time: "1:50", where: "Washington D.C., 1973", title: "O estádio voador", desc: "Magneto arranca um estádio inteiro do chão e o derruba ao redor da Casa Branca.", inTrailer: true },
    ],
    cameo: null,
    cameoNote: "Um dos raros filmes X-Men sem cameo de Stan Lee — ele estava afastado das gravações na época.",
  },
  {
    id: "deadpool",
    title: "Deadpool",
    year: 2016,
    phase: null,
    universe: "XMEN",
    runtime: "1h 48min",
    gradient: ["#8e1616", "#0d0d0d"],
    symbol: "⚔",
    tagline: "Com grande poder, vem uma total irresponsabilidade.",
    moments: [
      { time: "0:05", where: "Viaduto (abertura)", title: "A abertura em câmera lenta", desc: "Créditos sarcásticos sobre um massacre em câmera lenta no viaduto. O tom está definido.", inTrailer: true },
      { time: "0:30", where: "Viaduto", title: "12 balas", desc: "Deadpool conta as balas que restam enquanto massacra os capangas de Ajax.", inTrailer: true },
      { time: "1:25", where: "Porta-aviões sucateado", title: "A quarta parede cai", desc: "Deadpool vira para a câmera no meio da luta final e reclama do orçamento do filme." },
    ],
    cameo: { time: "0:38", where: "Clube noturno (cena da Vanessa)", desc: "Stan Lee é o DJ do clube onde Vanessa trabalha — apresentando a atração principal." },
  },
  {
    id: "deadpool-2",
    title: "Deadpool 2",
    year: 2018,
    phase: null,
    universe: "XMEN",
    runtime: "1h 59min",
    gradient: ["#8e1616", "#3d3d3d"],
    symbol: "②",
    tagline: "Mais sorte, mais X-Force, mais problemas.",
    moments: [
      { time: "0:45", where: "Céu (salto da X-Force)", title: "A X-Force em ação", desc: "A equipe recém-formada salta de paraquedas num dia de vento. Termina como você imagina.", inTrailer: true },
      { time: "1:10", where: "Ruas da cidade (comboio)", title: "Domino e a sorte", desc: "A prova de que 'sorte' é o superpoder mais cinematográfico já criado.", inTrailer: true },
      { time: "1:50", where: "Pós-créditos", title: "Pós-créditos definitivo", desc: "Deadpool viaja no tempo 'corrigindo' a linha do tempo — incluindo certos filmes que preferimos esquecer." },
    ],
    cameo: null,
    cameoNote: "Sem cameo físico: Stan Lee aparece apenas como grafite num muro. Foi seu último ano de vida — Deadpool & Wolverine o homenagearia anos depois.",
  },
  {
    id: "logan",
    title: "Logan",
    year: 2017,
    phase: null,
    universe: "XMEN",
    runtime: "2h 17min",
    gradient: ["#3d3d3d", "#8e6f3a"],
    symbol: "✕",
    tagline: "O faroeste definitivo dos super-heróis. O adeus de Hugh Jackman.",
    moments: [
      { time: "0:08", where: "Posto de gasolina, El Paso", title: "O velho Logan", desc: "Um Wolverine envelhecido, com garras que falham, ainda enfrenta uma gangue inteira por um carro." },
      { time: "1:10", where: "Hotel cassino, Oklahoma City", title: "O hotel", desc: "Laura, Charles e Logan: a família improvisada no que é quase uma cena de paz." },
      { time: "2:00", where: "Floresta na fronteira do Canadá", title: "A floresta", desc: "Logan usa o soro pela última vez para salvar as crianças. A cruz no túmulo vira um X." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee: o tom sombrio do filme dispensou a tradição. A cena pós-créditos imaginada nunca aconteceu.",
  },
  {
    id: "venom",
    title: "Venom",
    year: 2018,
    phase: null,
    universe: "SONY",
    runtime: "1h 52min",
    gradient: ["#0d0d0d", "#2ecc71"],
    symbol: "𝕍",
    tagline: "Nós somos Venom.",
    moments: [
      { time: "0:35", where: "Restaurante em São Francisco", title: "A primeira transformação", desc: "O simbionte toma conta de Eddie no restaurante — e o anti-herói nasce comendo lagosta viva.", inTrailer: true },
      { time: "0:55", where: "Ladeiras de São Francisco", title: "Perseguição de moto", desc: "Venom estica braços, derruba drones e vira a moto no ar.", inTrailer: true },
      { time: "1:30", where: "Plataforma de lançamento", title: "Venom vs. Riot", desc: "Dois simbiontes se fundem e se rasgam numa luta gloriosamente exagerada." },
    ],
    cameo: { time: "1:40", where: "Rua de São Francisco", desc: "Stan Lee passeia com o cachorro e aconselha Eddie: \"Não desista dela. Nenhum dos dois.\" — falando com os dois, simbionte incluso." },
  },
  {
    id: "venom-2",
    title: "Venom: Tempo de Carnificina",
    year: 2021,
    phase: null,
    universe: "SONY",
    runtime: "1h 37min",
    gradient: ["#8e1616", "#0d0d0d"],
    symbol: "🩸",
    tagline: "O caos vermelho de Cletus Kasady chega às telas.",
    moments: [
      { time: "0:40", where: "Prisão de San Quentin", title: "A fuga de Kasady", desc: "O serial killer vira Carnificina na câmara de injeção letal — e o caos sai do controle.", inTrailer: true },
      { time: "0:55", where: "Festa rave", title: "Venom na festa", desc: "Coração partido por Eddie, o simbionte vai sozinho a uma festa rave." },
      { time: "1:30", where: "Quarto de motel (pós-créditos)", title: "Pós-créditos multiversal", desc: "A TV do motel mostra o Homem-Aranha de Tom Holland — os universos acabaram de se tocar." },
    ],
    cameo: null,
    cameoNote: "Sem cameo de Stan Lee. A cena pós-créditos, porém, mudou para sempre a relação entre Sony e MCU.",
  },
];

/* ---------- SÉRIES DO MULTIVERSO (Disney+) ---------- */
const SERIES = [
  {
    id: "wandavision",
    title: "WandaVision",
    years: "2021",
    seasons: "1 temporada",
    gradient: ["#8e1616", "#c77fc9"],
    symbol: "◌",
    tagline: "Uma sitcom perfeita escondendo um luto impossível. A série que abriu a Fase 4.",
    trailer: "sj9J2ecsSpo",
  },
  {
    id: "falcon-ws",
    title: "Falcão e o Soldado Invernal",
    years: "2021",
    seasons: "1 temporada",
    gradient: ["#14264d", "#8e1616"],
    symbol: "★",
    tagline: "O escudo tem um novo dono — e um novo peso.",
    trailer: "IWBsDaFWyTE",
  },
  {
    id: "loki",
    title: "Loki",
    years: "2021–2023",
    seasons: "2 temporadas",
    gradient: ["#123d2e", "#f1c40f"],
    symbol: "⌘",
    tagline: "O Deus da Mentira vira a cola que segura o multiverso inteiro.",
    trailer: "nW948Va-l10",
  },
  {
    id: "hawkeye",
    title: "Gavião Arqueiro",
    years: "2021",
    seasons: "1 temporada",
    gradient: ["#3d1a4d", "#1a1a2e"],
    symbol: "🏹",
    tagline: "Natal em Nova York com o Vingador mais azarado — e sua fã número um.",
    trailer: "5VYb3B1ETlk",
  },
  {
    id: "moon-knight",
    title: "Cavaleiro da Lua",
    years: "2022",
    seasons: "1 temporada",
    gradient: ["#0d0d0d", "#7ec8e3"],
    symbol: "☾",
    tagline: "Um herói, três identidades e um deus egípcio na cabeça.",
    trailer: "x7Krla_UxRg",
  },
  {
    id: "ms-marvel",
    title: "Ms. Marvel",
    years: "2022",
    seasons: "1 temporada",
    gradient: ["#e62429", "#f1c40f"],
    symbol: "⚡",
    tagline: "Kamala Khan: de fã dos Vingadores a primeira heroína mutante do MCU.",
    trailer: "m9EX0f6V11Y",
  },
  {
    id: "she-hulk",
    title: "Mulher-Hulk: Defensora de Heróis",
    years: "2022",
    seasons: "1 temporada",
    gradient: ["#14501e", "#7ec8e3"],
    symbol: "§",
    tagline: "Advogada de dia, Hulk de dois metros o tempo todo — e a quarta parede não sobrevive.",
    trailer: "u7JsKhI2An0",
  },
  {
    id: "what-if",
    title: "What If...?",
    years: "2021–2024",
    seasons: "3 temporadas",
    gradient: ["#1a1a2e", "#6c2bd9"],
    symbol: "?",
    tagline: "E se Peggy recebesse o soro? E se T'Challa virasse Senhor das Estrelas? O multiverso em animação.",
    trailer: "x9D0uUKJ5KI",
  },
  {
    id: "agatha",
    title: "Agatha Desde Sempre",
    years: "2024",
    seasons: "1 temporada",
    gradient: ["#3d1a4d", "#6c2bd9"],
    symbol: "🔮",
    tagline: "Agatha Harkness trilha o Caminho das Bruxas — com a melhor trilha original do MCU.",
    trailer: "ARulRbzM7Jw",
  },
  {
    id: "daredevil-ba",
    title: "Demolidor: Renascido",
    years: "2025",
    seasons: "1 temporada",
    gradient: ["#0d0d0d", "#8e1616"],
    symbol: "Ⅱ",
    tagline: "O Demônio de Hell's Kitchen renasce — e Wilson Fisk vira prefeito.",
    trailer: "9KZyUQpihsE",
  },
];

/* ---------- TRAILERS OFICIAIS DOS FILMES (YouTube) ----------
   IDs verificados via API oEmbed — canais Marvel Entertainment,
   Sony Pictures e 20th Century Studios. youtube-nocookie (privacidade).
--------------------------------------------------------- */
const TRAILERS = {
  "iron-man": "8ugaeA-nMTc",
  "hulk": "xbqNb2PFKKA",
  "iron-man-2": "wKtcmiifycU",
  "thor": "JOddp-nlNvQ",
  "cap1": "JerVrbLldXw",
  "avengers": "eOrNdBpGMv8",
  "iron-man-3": "YLorLVa95Xo",
  "thor2": "npvJ9FTgZbM",
  "cap2": "7SlILk2WMTI",
  "gotg": "d96cjJhvlMA",
  "ultron": "tmeOjFno6Do",
  "ant-man": "pWdKf3MneyI",
  "civil-war": "dKrVegVI0Us",
  "doctor-strange": "HSzx-zryEgM",
  "gotg2": "dW1BIid8Osg",
  "spiderman-homecoming": "rk-dF1lIbIg",
  "thor3": "ue80QwXMRHg",
  "black-panther": "xjDjIWPwcPU",
  "infinity-war": "6ZfuNTqbHE8",
  "ant-man-wasp": "UUkn-enk2RU",
  "captain-marvel": "Z1BCujX3pw8",
  "endgame": "TcMBFSGVi1c",
  "spiderman-far-from-home": "Nt9L1jCKGnE",
  "spiderman-no-way-home": "JfVOs4VSpmA",
  "black-widow": "ybji16u608U",
  "shang-chi": "giWIr7U1deA",
  "eternals": "x_me3xsvDgk",
  "doctor-strange-2": "aWzlQ2N6qqg",
  "thor4": "Go8nTmfrQd8",
  "black-panther-2": "_Z3QKkl1WyM",
  "ant-man-3": "ZlNFpri-Y40",
  "gotg3": "u3V5KDHRQvk",
  "the-marvels": "wS_qbDztgVY",
  "deadpool-wolverine": "73_1biulkYk",
  "cap4": "1pHDWnXmK7Y",
  "thunderbolts": "-sAOWhvheK8",
  "fantastic-four": "18QQWa5MEcs",
  "spiderman-2002": "t06RUxPbp_c",
  "spiderman-2": "1s9Yln0YwCw",
  "spiderman-3": "e5wUilOeOmg",
  "amazing-spiderman": "-tnxzJ0SSOw",
  "amazing-spiderman-2": "nbp3Ra3Yp74",
  "spider-verse": "tg52up16eq0",
  "across-spider-verse": "cqGjhVJWtEg",
  "xmen-2000": "VNxwlx6etXI",
  "days-of-future-past": "pK2zYHWDZKo",
  "logan": "Div0iP65aZo",
  "deadpool": "ONHBaC-pfsk",
  "deadpool-2": "D86RtevtfrA",
  "venom": "u9Mv98Gr5pY",
  "venom-2": "-FmWuCgJmxo",
};
MOVIES.forEach((m) => {
  if (TRAILERS[m.id]) m.trailer = TRAILERS[m.id];
});

/* ---------- ONDE ASSISTIR (streaming) ----------
   Plataforma principal de cada filme. Os catálogos mudam com o
   tempo — por isso cada modal também tem link para o JustWatch,
   que mostra as opções atualizadas no Brasil.
--------------------------------------------------------- */
const STREAMING = {
  // MCU: casa oficial é o Disney+
  "iron-man": "Disney+", "hulk": "Disney+", "iron-man-2": "Disney+", "thor": "Disney+",
  "cap1": "Disney+", "avengers": "Disney+", "iron-man-3": "Disney+", "thor2": "Disney+",
  "cap2": "Disney+", "gotg": "Disney+", "ultron": "Disney+", "ant-man": "Disney+",
  "civil-war": "Disney+", "doctor-strange": "Disney+", "gotg2": "Disney+",
  "spiderman-homecoming": "Disney+", "thor3": "Disney+", "black-panther": "Disney+",
  "infinity-war": "Disney+", "ant-man-wasp": "Disney+", "captain-marvel": "Disney+",
  "endgame": "Disney+", "spiderman-far-from-home": "Disney+", "black-widow": "Disney+",
  "shang-chi": "Disney+", "eternals": "Disney+", "spiderman-no-way-home": "Disney+",
  "doctor-strange-2": "Disney+", "thor4": "Disney+", "black-panther-2": "Disney+",
  "ant-man-3": "Disney+", "gotg3": "Disney+", "the-marvels": "Disney+",
  "deadpool-wolverine": "Disney+", "cap4": "Disney+", "thunderbolts": "Disney+",
  "fantastic-four": "Disney+",
  // Fox (X-Men, Deadpool, Logan): no Disney+ via hub Star
  "xmen-2000": "Disney+ (Star)", "days-of-future-past": "Disney+ (Star)",
  "deadpool": "Disney+ (Star)", "deadpool-2": "Disney+ (Star)", "logan": "Disney+ (Star)",
  // Sony: catálogo rotativo entre Netflix/Prime — confirmar no JustWatch
  "spiderman-2002": "Netflix / Prime Video (varia)", "spiderman-2": "Netflix / Prime Video (varia)",
  "spiderman-3": "Netflix / Prime Video (varia)", "amazing-spiderman": "Netflix / Prime Video (varia)",
  "amazing-spiderman-2": "Netflix / Prime Video (varia)", "venom": "Netflix / Prime Video (varia)",
  "venom-2": "Netflix / Prime Video (varia)",
  // Aranhaverso (Sony animado)
  "spider-verse": "Netflix (varia)", "across-spider-verse": "Netflix / Prime Video (varia)",
};
MOVIES.forEach((m) => {
  m.streaming = STREAMING[m.id] || "Consulte o JustWatch";
  m.justwatch = `https://www.justwatch.com/br/busca?q=${encodeURIComponent(m.title)}`;
});
/* Séries do MCU: todas exclusivas do Disney+ */
SERIES.forEach((s) => {
  s.streaming = "Disney+";
  s.justwatch = `https://www.justwatch.com/br/busca?q=${encodeURIComponent(s.title)}`;
});

/* ---------- VITRINE DE MÍDIA (stills em destaque) ---------- */
const FEATURED = [
  "endgame",
  "infinity-war",
  "spiderman-no-way-home",
  "spider-verse",
  "across-spider-verse",
  "deadpool-wolverine",
  "civil-war",
  "avengers",
  "black-panther",
  "gotg3",
  "thor3",
  "logan",
  "fantastic-four",
  "amazing-spiderman",
];

/* ---------- NOTÍCIAS / CONTEÚDO NATIVO ----------
   Base local sempre disponível: renderiza na hora, sem depender
   de API. Se a busca ao vivo (Google News) responder, a seção
   é atualizada com as manchetes do momento.
--------------------------------------------------------- */
const NEWS_CURATED = [
  {
    tag: "CINEMA",
    date: "Saga do Multiverso",
    title: "Avengers: Doomsday reunirá os Irmãos Russo e Robert Downey Jr.",
    link: "https://pt.wikipedia.org/wiki/Avengers%3A_Doomsday",
    summary: "Os diretores de Guerra Infinita e Ultimato voltam — e a maior surpresa é Robert Downey Jr. trocando a armadura pelo trono de Victor Von Doom, o Doutor Destino.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "CINEMA",
    date: "Saga do Multiverso",
    title: "Avengers: Secret Wars encerrará a Saga do Multiverso",
    link: "https://pt.wikipedia.org/wiki/Avengers%3A_Secret_Wars",
    summary: "O evento que nos quadrinhos fundiu universos inteiros promete ser o maior crossover já filmado — o ponto de chegada de tudo que começou com Loki e Sem Volta para Casa.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "HOMEM-ARANHA",
    date: "Nova era",
    title: "Homem-Aranha: Um Novo Dia (Brand New Day) recomeça a história do Miranha",
    link: "https://pt.wikipedia.org/wiki/Spider-Man%3A_Brand_New_Day",
    summary: "Depois do sacrifício de Sem Volta para Casa, Peter Parker volta ao básico: sem Stark, sem MJ, sem Ned — só o herói do bairro, como nas HQs clássicas.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "RECORDE",
    date: "Bilheteria",
    title: "Deadpool & Wolverine virou o filme para maiores mais lucrativo da história",
    link: "https://pt.wikipedia.org/wiki/Deadpool_%26_Wolverine",
    summary: "A dupla ultrapassou US$ 1,3 bilhão mundiais e provou que o multiverso da era Fox tinha muito a dizer — com direito a Blade, Elektra e Gambit de volta.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "MUTANTES",
    date: "Em desenvolvimento",
    title: "O reboot dos X-Men no MCU está a caminho",
    link: "https://pt.wikipedia.org/wiki/X-Men_(s%C3%A9rie_de_filmes)",
    summary: "Com mutantes já citados em Ms. Marvel e Wakanda Para Sempre, e a cena pós-créditos de As Marvels abrindo a porta, a chegada oficial dos X-Men é questão de tempo.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "CINEMA",
    date: "2025",
    title: "Quarteto Fantástico: Primeiros Passos trouxe a Primeira Família para o MCU",
    link: "https://pt.wikipedia.org/wiki/Quarteto_Fant%C3%A1stico%3A_Primeiros_Passos",
    summary: "Na Terra-828 retrô-futurista, Reed, Sue, Johnny e Ben enfrentam Galactus — a primeira equipe criada por Stan Lee e Jack Kirby, em 1961, finalmente em casa.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "SONY",
    date: "2024",
    title: "Venom: A Última Rodada encerrou a trilogia do simbionte",
    link: "https://pt.wikipedia.org/wiki/Venom%3A_A_%C3%9Altima_Rodada",
    summary: "Eddie e Venom se despediram enfrentando Knull, o deus dos simbiontes — vilão cósmico que os fãs esperam rever no futuro do multiverso.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "SÉRIES",
    date: "Disney+",
    title: "Demolidor: Renascido devolveu Hell's Kitchen às raízes sombrias",
    link: "https://pt.wikipedia.org/wiki/Daredevil%3A_Born_Again",
    summary: "Charlie Cox e Vincent D'Onofrio retomam Matt Murdock e Wilson Fisk na continuação oficial da série da Netflix, agora dentro do MCU.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "ANIMAÇÃO",
    date: "Disney+",
    title: "Seu Amigão da Vizinhança Homem-Aranha reinventa a origem do herói",
    link: "https://pt.wikipedia.org/wiki/Your_Friendly_Neighborhood_Spider-Man",
    summary: "A série animada aposta em estética de quadrinho clássico e numa realidade alternativa onde o mentor de Peter é Norman Osborn.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "GAMES",
    date: "Fenômeno",
    title: "Marvel Rivals colocou heróis e vilões num arena 6v6 viciante",
    link: "https://www.marvelrivals.com/",
    summary: "O hero shooter gratuito reúne de Homem de Ferro a Groot em batalhas com cenários destrutíveis — e virou presença constante entre os jogos mais jogados do mundo.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "GAMES",
    date: "Insomniac",
    title: "Marvel's Spider-Man 2 elevou o balanço de teias a outro nível",
    link: "https://pt.wikipedia.org/wiki/Marvel's_Spider-Man_2",
    summary: "Peter e Miles dividem o protagonismo contra Kraven e o simbionte Venom, numa Nova York gigante — o game que inspirou uma geração de fãs do Aranha.",
    source: "Curadoria Marvel Hub",
  },
  {
    tag: "QUADRINHOS",
    date: "Guia",
    title: "Quer começar a ler as HQs? Temos um guia",
    link: "#hqs",
    summary: "Da origem do Aranha em 1962 às sagas que inspiraram Guerra Infinita e Secret Wars — role até a seção HQs Essenciais aqui do site e monte sua lista de leitura.",
    source: "Curadoria Marvel Hub",
  },
];

/* ---------- CURIOSIDADES DO MULTIVERSO ---------- */
const CURIOSITIES = [
  {
    icon: "🕷",
    title: "O Aranha quase não existiu",
    film: "spiderman-2002",
    text: "Em 1962, o editor da Marvel achou absurdo um herói adolescente com problemas de gente comum. Stan Lee publicou mesmo assim na última edição de Amazing Fantasy (#15) — e foi o maior sucesso da editora.",
  },
  {
    icon: "✊",
    title: "Capitão América socou Hitler antes da guerra",
    film: "cap1",
    text: "A capa de Captain America Comics #1 (março de 1941) mostrava o herói acertando Hitler — nove meses antes dos EUA entrarem na Segunda Guerra. Joe Simon e Jack Kirby receberam ameaças por causa disso.",
  },
  {
    icon: "💰",
    title: "O MCU nasceu de uma aposta de US$ 525 milhões",
    film: "iron-man",
    text: "Para financiar Homem de Ferro (2008), a Marvel hipotecou os direitos cinematográficos de seus próprios personagens. Se o filme fracassasse, perderia tudo. O resto é história.",
  },
  {
    icon: "😎",
    title: "\"Eu sou o Homem de Ferro\" foi improviso",
    film: "iron-man",
    text: "A frase que encerra o primeiro filme do MCU não estava no roteiro: Robert Downey Jr. improvisou na hora, e Kevin Feige decidiu naquele instante que o MCU não teria identidades secretas.",
  },
  {
    icon: "🖼",
    title: "Nick Fury foi desenhado com a cara de Samuel L. Jackson",
    film: "avengers",
    text: "Nos quadrinhos Ultimate (2002), o desenhista Bryan Hitch usou o rosto de Jackson sem perguntar. O ator descobriu, ligou para a Marvel... e negociou o papel nos filmes.",
  },
  {
    icon: "🌳",
    title: "\"Eu sou Groot\" em 15+ idiomas",
    film: "gotg",
    text: "Vin Diesel gravou a única fala do personagem em dezenas de línguas, com uma planilha de James Gunn explicando a intenção de cada \"Eu sou Groot\" da trilha.",
  },
  {
    icon: "🍖",
    title: "A cena do shawarma foi filmada depois da estreia",
    film: "avengers",
    text: "A famosa cena pós-créditos de Os Vingadores foi gravada após a première do filme — por isso Chris Evans segura o queixo o tempo todo: ele escondia a barba que havia crescido para outro papel.",
  },
  {
    icon: "🐺",
    title: "Wolverine quase se chamou Texugo",
    film: "xmen-2000",
    text: "Ao criar o personagem em 1974, Len Wein e Roy Thomas escolheram um animal canadense feroz. \"Wolverine\" (carcaju) venceu por pouco — a outra opção era \"Badger\" (texugo).",
  },
];

/* ---------- HQs ESSENCIAIS (guia de leitura) ---------- */
const COMICS = [
  {
    title: "Amazing Fantasy #15",
    link: "https://pt.wikipedia.org/wiki/Amazing_Fantasy",
    year: 1962,
    creators: "Stan Lee · Steve Ditko",
    gradient: ["#8e1616", "#1a1a2e"],
    why: "A origem do Homem-Aranha em 11 páginas: a picada, o Tio Ben e a lição que define o herói — grandes poderes, grandes responsabilidades.",
  },
  {
    title: "A Noite em que Gwen Stacy Morreu",
    link: "https://pt.wikipedia.org/wiki/The_Night_Gwen_Stacy_Died",
    year: 1973,
    creators: "Gerry Conway · Gil Kane",
    gradient: ["#1f4e9c", "#0d0d0d"],
    why: "A virada mais sombria dos quadrinhos de herói, eternizada no cinema em O Espetacular Homem-Aranha 2 e redimida em Sem Volta para Casa.",
  },
  {
    title: "Demolidor: A Queda de Murdock",
    link: "https://pt.wikipedia.org/wiki/A_Queda_de_Murdock",
    year: 1986,
    creators: "Frank Miller · David Mazzucchelli",
    gradient: ["#0d0d0d", "#8e1616"],
    why: "Kingpin descobre a identidade de Matt Murdock e destrói sua vida peça por peça. É a base da série Demolidor: Renascido.",
  },
  {
    title: "O Desafio Infinito",
    link: "https://pt.wikipedia.org/wiki/Desafio_Infinito",
    year: 1991,
    creators: "Jim Starlin · George Pérez",
    gradient: ["#1a1a3d", "#f1c40f"],
    why: "Thanos estala os dedos pela primeira vez. A saga que inspirou Guerra Infinita e Ultimato, com a Manopla reunida e metade do universo apagada.",
  },
  {
    title: "Guerras Secretas",
    link: "https://pt.wikipedia.org/wiki/Guerras_Secretas",
    year: 2015,
    creators: "Jonathan Hickman · Esad Ribić",
    gradient: ["#3d1a4d", "#e62429"],
    why: "Os universos colidem e o Doutor Destino vira Deus Imperador do Mundo de Batalha. É o roteiro-berço dos próximos filmes dos Vingadores.",
  },
  {
    title: "Ultimate Homem-Aranha",
    link: "https://pt.wikipedia.org/wiki/Ultimate_Homem-Aranha",
    year: 2000,
    creators: "Brian M. Bendis · Mark Bagley",
    gradient: ["#e62429", "#6c2bd9"],
    why: "A releitura moderna do Aranha que inspirou o MCU inteiro — e que mais tarde apresentou Miles Morales ao mundo.",
  },
];

/* ---------- OS ARANHAS DO MULTIVERSO ---------- */
const SPIDER_PEOPLE = [
  {
    link: "https://pt.wikipedia.org/wiki/Homem-Aranha",
    name: "Peter Parker",
    alias: "O Homem-Aranha original",
    gradient: ["#8e1616", "#1f4e9c"],
    symbol: "🕷",
    desc: "Queens, 1962: o estudante picado por uma aranha radioativa que aprendeu na dor que grandes poderes cobram grandes responsabilidades.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Miles_Morales",
    name: "Miles Morales",
    alias: "O Aranha do Brooklyn",
    gradient: ["#0d0d0d", "#e62429"],
    symbol: "⚡",
    desc: "Herdeiro do manto no universo Ultimate e protagonista do Aranhaverso animado — com veneno de choque e camuflagem que o Peter nunca teve.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Gwen_Stacy",
    name: "Gwen Stacy",
    alias: "Spider-Gwen / Ghost-Spider",
    gradient: ["#e8e8f0", "#c94bc9"],
    symbol: "🥁",
    desc: "Na Terra-65, foi ela quem levou a picada. Baterista, bailarina e a Aranha mais estilosa do multiverso.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Homem-Aranha_no_Aranhaverso",
    name: "Peter B. Parker",
    alias: "O Aranha veterano",
    gradient: ["#5c1a1a", "#3d3d3d"],
    symbol: "🍕",
    desc: "Vinte anos de teia, uma separação e uma pizza no bolso: o mentor improvável que o Miles precisava.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Homem-Aranha_2099",
    name: "Miguel O'Hara",
    alias: "Homem-Aranha 2099",
    gradient: ["#1a2e3d", "#e62429"],
    symbol: "◮",
    desc: "O Aranha do futuro: garras, presas e a missão de proteger a linha do tempo — custe o que custar para cada universo.",
  },
  {
    link: "https://en.wikipedia.org/wiki/Spider-Man_Noir",
    name: "Spider-Man Noir",
    alias: "O detetive das sombras",
    gradient: ["#0d0d0d", "#4a4a5a"],
    symbol: "🔍",
    desc: "Nova York, 1933: trench coat, revólver e sombras. O Aranha em preto e branco de um mundo sem cores.",
  },
  {
    link: "https://en.wikipedia.org/wiki/Peni_Parker",
    name: "Peni Parker",
    alias: "Piloto do SP//dr",
    gradient: ["#1f4e9c", "#e62429"],
    symbol: "🤖",
    desc: "Uma garota, uma aranha psíquica e um robô gigante: a dupla mecha mais fofa do multiverso, direto de uma Nova York futurista.",
  },
  {
    link: "https://en.wikipedia.org/wiki/Spider-Punk",
    name: "Hobie Brown",
    alias: "Spider-Punk",
    gradient: ["#e62429", "#f1c40f"],
    symbol: "🎸",
    desc: "Anarquia, colagem rasgada e guitarra alta: o Aranha que derruba regimes e não segue roteiro de ninguém.",
  },
];

/* ---------- CENAS PÓS-CRÉDITOS (todas catalogadas) ----------
   Para cada filme: todas as cenas extras, na ordem em que
   aparecem. slot: onde a cena está ("meio dos créditos",
   "fim dos créditos" ou "antes dos créditos"); time: minutagem
   aproximada (h:mm:ss) contando do início do filme; where: onde
   a cena se passa; desc: o que acontece e por que importa.
   Filmes sem cena extra usam [] + note explicando.
--------------------------------------------------------- */
const POST_CREDITS = {
  "iron-man": [
    { slot: "fim dos créditos", time: "2:05:10", where: "Mansão do Tony, Malibu", desc: "Nick Fury surge da sombra na sala do Tony: \"Você acha que é o único super-herói do mundo? Vim falar sobre a Iniciativa Vingadores.\" A cena que fundou o MCU." },
  ],
  "hulk": [
    { slot: "antes dos créditos", time: "1:47:30", where: "Bar no interior da Colúmbia Britânica", desc: "Tony Stark encontra o General Ross afogando as mágoas: \"E se eu te disser que estamos montando uma equipe?\" — é a última cena do filme, exibida ANTES dos créditos." },
  ],
  "iron-man-2": [
    { slot: "fim dos créditos", time: "2:02:40", where: "Cratera no deserto do Novo México", desc: "O agente Coulson liga para Fury diante de uma cratera: \"Senhor... encontramos.\" A câmera revela o Mjolnir — a ponte direta para Thor." },
  ],
  "thor": [
    { slot: "fim dos créditos", time: "1:53:20", where: "Instalação subterrânea da S.H.I.E.L.D.", desc: "Fury mostra o Tesseract ao Dr. Selvig — que está sendo controlado por Loki, refletido no espelho. \"Vale uma olhada\", diz o falso Selvig." },
  ],
  "cap1": [
    { slot: "fim dos créditos", time: "2:01:50", where: "Academia da S.H.I.E.L.D., Nova York", desc: "Steve desconta a frustração num saco de pancada até Fury chegar com uma missão. Emendar segue o primeiro teaser de Os Vingadores — o primeiro anúncio do crossover na história do cinema." },
  ],
  "avengers": [
    { slot: "meio dos créditos", time: "2:14:40", where: "Santuário de Thanos, espaço profundo", desc: "O Outro avisa que desafiar os humanos é \"cortejar a morte\" — e Thanos vira para a câmera e sorri. A primeira aparição do Titã Louco." },
    { slot: "fim dos créditos", time: "2:22:10", where: "Restaurante de shawarma, Manhattan", desc: "Os seis Vingadores comem shawarma em silêncio absoluto, ainda cobertos de fuligem — a piada que Tony plantou no meio da batalha final." },
  ],
  "iron-man-3": [
    { slot: "fim dos créditos", time: "2:08:30", where: "Consultório improvisado do Bruce Banner", desc: "Revela-se que Tony passou o filme inteiro desabafando com Bruce — que dormiu no meio da história: \"Você dormiu de novo?!\" Bruce: \"Eu não sou esse tipo de médico.\"" },
  ],
  "thor2": [
    { slot: "meio dos créditos", time: "1:43:40", where: "Knowhere, museu do Colecionador", desc: "Sif e Volstagg entregam a Joia da Realidade (Éter) ao Colecionador. Quando saem, ele sussurra: \"Uma encontrada. Faltam cinco.\" Primeira menção explícita às Joias do Infinito." },
    { slot: "fim dos créditos", time: "1:51:10", where: "Apartamento da Jane, Londres", desc: "Thor retorna pela Bifrost e beija Jane. Ao fundo, o monstro de gelo de Jotunheim ainda corre atrás de pombos num estacionamento de Londres." },
  ],
  "cap2": [
    { slot: "meio dos créditos", time: "2:07:50", where: "Base secreta da HIDRA, Sokovia", desc: "O Barão Strucker examina o cetro de Loki e apresenta \"os milagres\": os gêmeos Wanda e Pietro Maximoff em celas de contenção — a entrada dos dois no MCU." },
    { slot: "fim dos créditos", time: "2:15:20", where: "Museu do Capitão América, Washington D.C.", desc: "Bucky Barnes, vivo e confuso, visita o museu e encara o próprio memorial — o primeiro passo para recuperar quem ele foi." },
  ],
  "gotg": [
    { slot: "fim dos créditos", time: "1:59:40", where: "Ruínas do museu do Colecionador, Knowhere", desc: "O Colecionador ferido é lambido por Cosmo, o cão cósmico, e Howard, o Pato (dublado por Seth Green) reclama: \"Por que você deixa ele te lamber assim? Que nojo.\"" },
  ],
  "ultron": [
    { slot: "meio dos créditos", time: "2:13:50", where: "Câmara do Santuário", desc: "Thanos abre um cofre, calça a Manopla do Infinito vazia e decide: \"Muito bem... eu mesmo farei isso.\" O aviso direto para Guerra Infinita." },
  ],
  "ant-man": [
    { slot: "meio dos créditos", time: "1:49:20", where: "Laboratório do Hank Pym", desc: "Hank mostra a Hope um protótipo guardado: o traje da Vespa. \"Já era hora\", ela responde — a promessa que se cumpre em Homem-Formiga e a Vespa." },
    { slot: "fim dos créditos", time: "1:55:50", where: "Armazém abandonado, Berlim", desc: "Capitão América e Falcão encontram Bucky preso pelo braço metálico e discutem chamar o Tony: \"Talvez eu conheça alguém\", diz Wilson. É literalmente uma cena de Guerra Civil." },
  ],
  "civil-war": [
    { slot: "meio dos créditos", time: "2:17:40", where: "Laboratório médico de Wakanda", desc: "Bucky escolhe ser congelado até removerem a programação da HIDRA, sob a proteção de T'Challa — a primeira vez que vemos Wakanda por dentro." },
    { slot: "fim dos créditos", time: "2:26:10", where: "Quarto do Peter Parker, Queens", desc: "Peter testa o emissor de teia da Stark e projeta o Spider-Signal no teto, escondendo tudo da Tia May: \"Quem te fez esse curativo?\" \"Um cara... Steve.\"" },
  ],
  "doctor-strange": [
    { slot: "meio dos créditos", time: "1:46:30", where: "Sanctum Sanctorum, Nova York", desc: "Strange recebe Thor, que pede ajuda para encontrar Odin. A cerveja do deus se refill sozinha — cena que continua diretamente em Thor: Ragnarok." },
    { slot: "fim dos créditos", time: "1:53:50", where: "Estúdio de artes de Pangborn", desc: "Mordo drena a magia de Jonathan Pangborn e declara: \"O problema deste mundo é que há feiticeiros demais.\" A origem do vilão para a sequência." },
  ],
  "gotg2": [
    { slot: "meio dos créditos (1/5)", time: "2:04:10", where: "Nave Eclector", desc: "Kraglin treina com a flecha do Yondu e acerta acidentalmente o Drax, que grita de dor." },
    { slot: "meio dos créditos (2/5)", time: "2:05:30", where: "Estação espacial dos Saqueadores", desc: "Stakar Ogord (Sylvester Stallone) reúne a antiga equipe dos Ravagers originais — referência aos Guardiões da Galáxia de 1969 nos quadrinhos." },
    { slot: "meio dos créditos (3/5)", time: "2:06:50", where: "Palácio dos Sovereign", desc: "Ayesha revela um casulo dourado: a arma perfeita para destruir os Guardiões. \"Acho que vou chamá-lo de... Adam.\" O nascimento de Adam Warlock." },
    { slot: "meio dos créditos (4/5)", time: "2:08:20", where: "Quarto do Groot, nave dos Guardiões", desc: "Groot agora é um adolescente de fone e videogame que ignora o Quill e revira os olhos — \"Eu sei\" é o novo \"Eu sou Groot\"." },
    { slot: "fim dos créditos (5/5)", time: "2:14:40", where: "Planeta rochoso, espaço", desc: "Stan Lee termina de contar histórias aos Vigias, que o abandonam entediados: \"Ei, vocês não podem me deixar aqui!\" A piada da teoria de que ele sempre foi o mesmo personagem." },
  ],
  "spiderman-homecoming": [
    { slot: "meio dos créditos", time: "2:04:50", where: "Prisão federal", desc: "Adrian Toomes (Abutre) encontra um criminoso que quer saber a identidade do Aranha — e mente para proteger o Peter: \"Se eu soubesse, ele já estaria morto.\"" },
    { slot: "fim dos créditos", time: "2:12:10", where: "Estúdio de TV", desc: "O Capitão América grava mais um vídeo educativo, desta vez sobre... paciência. \"Às vezes a recompensa não vale a espera.\" A zoeira final com quem esperou até o fim." },
  ],
  "thor3": [
    { slot: "meio dos créditos", time: "2:01:30", where: "Nave dos refugiados de Asgard", desc: "Thor e Loki discutem se é seguro levar Loki à Terra quando uma sombra gigantesca surge no espaço: a Sanctuary II, nave de Thanos. Gancho direto para Guerra Infinita." },
    { slot: "fim dos créditos", time: "2:08:50", where: "Ruínas do palácio, Sakaar", desc: "O Grão-Mestre sai dos escombros e tenta declarar a revolução \"um empate — uma revolução de sucesso precisa de alguém contra quem se revoltar\"." },
  ],
  "black-panther": [
    { slot: "meio dos créditos", time: "2:05:40", where: "Sede da ONU, Viena", desc: "T'Challa anuncia ao mundo que Wakanda sairá do isolamento e compartilhará seu conhecimento. \"Tolos constroem barreiras; sábios constroem pontes.\"" },
    { slot: "fim dos créditos", time: "2:12:50", where: "Vila na beira do lago, Wakanda", desc: "Crianças wakandianas apelidam um estranho de \"Lobo Branco\": é Bucky Barnes, curado da lavagem mental da HIDRA, agradecendo à Shuri." },
  ],
  "infinity-war": [
    { slot: "fim dos créditos", time: "2:27:50", where: "Rua destruída, Atlanta", desc: "Nick Fury e Maria Hill veem o caos do Estalo. Antes de virar poeira, Fury ativa um pager modificado que exibe o símbolo da Capitã Marvel — a esperança para Ultimato." },
  ],
  "ant-man-wasp": [
    { slot: "meio dos créditos", time: "1:49:40", where: "Telhado em São Francisco / Reino Quântico", desc: "Scott entra no Reino Quântico para colher partículas — e Hank, Janet e Hope viram poeira no exato momento do Estalo. Scott fica preso lá dentro, sem ninguém para tirá-lo." },
    { slot: "fim dos créditos", time: "1:56:50", where: "Casa vazia do Hank Pym", desc: "Numa San Francisco deserta pós-Estalato, a formiga gigante de estimação toca a bateria do Scott, sem saber de nada." },
  ],
  "captain-marvel": [
    { slot: "meio dos créditos", time: "1:54:30", where: "Complexo dos Vingadores", desc: "Semanas após o Estalo, os Vingadores analisam o pager de Fury — e Carol Danvers aparece atrás deles: \"Onde está o Fury?\" A chegada dela, direto para Ultimato." },
    { slot: "fim dos créditos", time: "2:01:40", where: "Mesa do Nick Fury", desc: "Goose, a gata-flerken, vomita o Tesseract engolido na mesa de Fury. O mistério de como a S.H.I.E.L.D. recuperou o cubo, resolvido." },
  ],
  "endgame": [
    { slot: "fim dos créditos", time: "2:59:20", where: "(tela preta, apenas som)", desc: "Sem cena: só o som de um martelo forjando metal — o mesmo do Mark I em 2008. A homenagem silenciosa de despedida do Homem de Ferro e de uma era." },
  ],
  "spiderman-far-from-home": [
    { slot: "meio dos créditos", time: "1:59:40", where: "Telão no centro de Nova York", desc: "J. Jonah Jameson (J.K. Simmons, o mesmo dos filmes do Raimi!) divulga o vídeo editado do Mysterio incriminando o Aranha e revela ao mundo: Peter Parker é o Homem-Aranha. O maior cliffhanger do MCU." },
    { slot: "fim dos créditos", time: "2:07:50", where: "Estrada / estação espacial Skrull", desc: "Nick Fury e Maria Hill se revelam os skrulls Talos e Soren disfarçados o filme inteiro — enquanto o Fury verdadeiro comanda uma estação espacial skrull de chinelo." },
  ],
  "black-widow": [
    { slot: "fim dos créditos", time: "2:11:40", where: "Túmulo da Natasha, Ohio", desc: "Yelena visita o túmulo da irmã quando Valentina Allegra de Fontaine aparece assobiando a música das Viúvas e entrega a próxima missão: o alvo é \"o responsável pela morte da sua irmã\" — Clint Barton." },
  ],
  "shang-chi": [
    { slot: "meio dos créditos", time: "2:03:30", where: "Sanctum Sanctorum, Nova York", desc: "Wong, Bruce Banner (humano de novo) e Carol Danvers analisam os Dez Anéis em holograma e descobrem que eles enviam um sinal para algum lugar — mas para onde?" },
    { slot: "fim dos créditos", time: "2:10:50", where: "Fortaleza dos Dez Anéis", desc: "Xialing assume o comando da organização do pai, agora com grafite, rapazes e garotas treinando juntos. \"Temos trabalho a fazer.\"" },
  ],
  "eternals": [
    { slot: "meio dos créditos", time: "2:25:40", where: "Nave Domo, espaço", desc: "Eros — irmão de Thanos, interpretado por Harry Styles — e o troll Pip teleportam para dentro da nave e se oferecem para ajudar a resgatar os Eternos capturados." },
    { slot: "fim dos créditos", time: "2:34:30", where: "Casa do Dane Whitman, Londres", desc: "Dane abre a caixa com a Espada de Ébano, amaldiçoada. Quando hesita, uma voz fora de campo pergunta: \"Tem certeza de que está pronto para isso, Sr. Whitman?\" É a voz de Blade (Mahershala Ali)." },
  ],
  "spiderman-no-way-home": [
    { slot: "meio dos créditos", time: "2:17:50", where: "Bar no México", desc: "Eddie Brock e Venom, transportados para o MCU, aprendem sobre Vingadores e Thanos bêbados num bar — e são devolvidos ao próprio universo, deixando para trás um fragmento vivo do simbionte." },
    { slot: "fim dos créditos", time: "2:26:30", where: "(trailer projetado)", desc: "Em vez de cena, o lugar do pós-créditos é ocupado pelo primeiro teaser de Doutor Estranho no Multiverso da Loucura — a continuação direta da história." },
  ],
  "doctor-strange-2": [
    { slot: "meio dos créditos", time: "1:57:20", where: "Rua de Nova York", desc: "Uma feiticeira abre um portal para a Dimensão Negra: é Clea (Charlize Theron), que cobra Strange pela incursão que ele causou. \"Vem comigo.\" Nos quadrinhos, ela é o grande amor do Strange." },
    { slot: "fim dos créditos", time: "2:04:50", where: "Barraca de bolas de pizza, Nova York", desc: "O vendedor (Bruce Campbell), preso num loop socando o próprio rosto por semanas, finalmente se liberta: \"ACABOU!\" — a piada recorrente do Sam Raimi." },
  ],
  "thor4": [
    { slot: "meio dos créditos", time: "1:50:30", where: "Omnipotence City (ruínas)", desc: "Zeus, ferido mas vivo, jura vingança contra os deuses esquecidos e convoca o próprio filho: Hércules (Brett Goldstein). Gancho para o futuro do Thor." },
    { slot: "fim dos créditos", time: "1:57:40", where: "Valhalla", desc: "Jane Foster desperta num pós-vida dourado e é recebida por Heimdall: \"Você é bem-vinda à terra dos deuses. Valhalla.\" O destino da Poderosa Thor, confirmado." },
  ],
  "black-panther-2": [
    { slot: "fim dos créditos", time: "2:38:30", where: "Praia no Haiti", desc: "Shuri conhece Nakia de novo — e o filho dela com T'Challa, Toussaint, que revela seu nome wakandiano: \"Meu nome é T'Challa, filho do Rei T'Challa.\" O legado do Pantera continua." },
  ],
  "ant-man-3": [
    { slot: "meio dos créditos", time: "1:55:40", where: "Arena no Vazio (fora do tempo)", desc: "O Conselho dos Kangs — centenas de variantes, incluindo Immortus, Rama-Tut e o Centurião Escarlate — se reúne alarmado: os heróis da Terra-616 começaram a tocar no multiverso." },
    { slot: "fim dos créditos", time: "2:02:50", where: "Chicago, século XIX", desc: "Loki e Mobius assistem à apresentação de Victor Timely, uma variante do Kang, no palco. Loki, pálido: \"É ele.\" A cena continua diretamente na 2ª temporada de Loki." },
  ],
  "gotg3": [
    { slot: "meio dos créditos", time: "2:20:10", where: "Planeta deserto", desc: "A nova formação dos Guardiões — Rocket (líder), Groot gigante, Kraglin, Cosmo, Adam Warlock e Phyla — espera um monstro ouvindo \"Come and Get Your Love\". Rocket: \"Então... nomes.\" \"Rocket Raccoon.\"" },
    { slot: "fim dos créditos", time: "2:28:40", where: "Casa do avô do Quill, Missouri", desc: "Peter e o avô comentam o jornal, cuja manchete diz que Kevin Bacon foi abduzido por alienígenas. \"O lendário Guardião Peter Quill retornará.\"" },
  ],
  "the-marvels": [
    { slot: "fim dos créditos", time: "1:42:50", where: "Laboratório do X-Mansion (outro universo)", desc: "Monica Rambeau acorda presa em outro universo, diante do Fera (Kelsey Grammer, o mesmo da Fox!) e de Binary — uma variante da mãe dela. A ponte oficial entre MCU e X-Men." },
  ],
  "deadpool-wolverine": [
    { slot: "fim dos créditos", time: "2:05:40", where: "Sala de monitores da TVA", desc: "Deadpool volta aos monitores da TVA e exibe a gravação de segurança provando que sim: Johnny Storm (Chris Evans) disse TUDO aquilo sobre a Cassandra Nova. \"Eu avisei!\"" },
  ],
  "cap4": [
    { slot: "fim dos créditos", time: "1:55:50", where: "Prisão da Balsa", desc: "Sam visita Samuel Sterns (o Líder) na cela, e ele deixa um aviso sinistro: o mundo de Sam não é o único — \"outros mundos\" estão chegando. A semente das guerras do multiverso." },
  ],
  "thunderbolts": [
    { slot: "fim dos créditos", time: "2:04:30", where: "Nova Torre dos Vingadores, Nova York", desc: "Meses depois, a equipe — agora \"Novos Vingadores\" — discute a crise de imagem e o processo do Sam pelo nome... quando um alerta mostra uma nave espacial entrando na atmosfera: a nave do Quarteto Fantástico." },
  ],
  "fantastic-four": [
    { slot: "meio dos créditos", time: "1:46:20", where: "Sala do Baxter Building, 4 anos depois", desc: "Sue encontra o pequeno Franklin no colo de uma figura encapuzada de máscara metálica e capa verde: o Doutor Destino. O maior vilão da Marvel finalmente chega ao MCU." },
    { slot: "fim dos créditos", time: "1:53:40", where: "(tela de TV retrô)", desc: "Um trecho do desenho animado retrô do Quarteto Fantástico do universo do filme encerra a sessão — referência às HQs clássicas dos anos 60." },
  ],
  "spiderman-2002": [],
  "spiderman-2": [],
  "spiderman-3": [],
  "amazing-spiderman": [
    { slot: "meio dos créditos", time: "2:07:40", where: "Cela do Dr. Connors, asilo Ravencroft", desc: "Um homem misterioso nas sombras (Gustav Fiers) visita Connors e pergunta se ele contou a verdade sobre o pai do Peter. Connors: \"Deixe o Peter em paz.\"" },
  ],
  "amazing-spiderman-2": [
    { slot: "meio dos créditos", time: "2:11:30", where: "Saigon, Guerra do Vietnã (universo X-Men)", desc: "Por acordo comercial Sony/Fox, o lugar da cena extra exibe um clipe de X-Men: Dias de um Futuro Esquecido — Mística resgata mutantes num acampamento militar." },
  ],
  "spider-verse": [
    { slot: "fim dos créditos", time: "1:55:20", where: "Laboratório da Alchemax 2099 / desenho de 1967", desc: "Miguel O'Hara, o Homem-Aranha 2099 (Oscar Isaac), ganha um relógio dimensional e viaja para o desenho animado de 1967 — recriando ao vivo o meme dos dois Aranhas apontando um para o outro." },
  ],
  "across-spider-verse": [],
  "xmen-2000": [],
  "days-of-future-past": [
    { slot: "fim dos créditos", time: "2:09:50", where: "Egito Antigo", desc: "Multidões adoram um jovem mutante que ergue pirâmides com a mente enquanto os Quatro Cavaleiros observam ao fundo: En Sabah Nur — o anúncio de X-Men: Apocalipse." },
  ],
  "deadpool": [
    { slot: "fim dos créditos", time: "1:45:50", where: "Corredor do apartamento, roupão e óculos", desc: "Deadpool recria a cena pós-créditos de Curtindo a Vida Adoidado: \"Vocês ainda estão aqui? Acabou. Vão para casa.\" E confirma: Cable vai estar no segundo filme." },
  ],
  "deadpool-2": [
    { slot: "meio dos créditos", time: "1:49:30", where: "Viagens no tempo (várias épocas)", desc: "Com o relógio do Cable consertado, Deadpool \"conserta a linha do tempo\": salva Vanessa e Peter, assassina o Deadpool de X-Men Origens: Wolverine e mata o Ryan Reynolds de 2010 lendo o roteiro de Lanterna Verde." },
  ],
  "logan": [],
  "venom": [
    { slot: "meio dos créditos", time: "1:43:20", where: "Prisão de San Quentin", desc: "Eddie entrevista o serial killer Cletus Kasady (Woody Harrelson), que promete: \"Quando eu sair daqui, vai ter... carnificina.\" O anúncio do vilão da sequência." },
    { slot: "fim dos créditos", time: "1:50:40", where: "Cinema (clipe de animação)", desc: "Nas sessões de cinema, a segunda cena extra era um clipe de Homem-Aranha no Aranhaverso — a versão em streaming mantém apenas a cena do Kasady." },
  ],
  "venom-2": [
    { slot: "fim dos créditos", time: "1:34:50", where: "Quarto de hotel à beira-mar", desc: "Venom oferece mostrar \"80 anos de conhecimento do multiverso\" — a luz pisca, o quarto muda e o J. Jonah Jameson do MCU anuncia na TV que Peter Parker é o Homem-Aranha. O simbionte lambe a tela: é a conexão com Sem Volta para Casa." },
  ],
};

/* Filmes sem cena pós-créditos: o modal explica o motivo. */
const POST_CREDITS_NOTE =
  "Este filme não tem cena pós-créditos — a tradição só virou padrão depois. Em vez disso, fique para a trilha sonora e os créditos do elenco.";

/* ---------- ESTATÍSTICAS ---------- */
const STAN_LEE = {
  name: "Stan Lee",
  years: "1922 — 2018",
  motto: "Excelsior!",
  photo: "https://upload.wikimedia.org/wikipedia/commons/0/08/Hualian_10312015_084_%28cropped%29.jpg",
  bio: "Co-criador do Homem-Aranha, Quarteto Fantástico, X-Men, Hulk, Thor, Homem de Ferro e tantos outros, Stan Lee transformou seus cameos no cinema numa caça ao tesouro para os fãs. Este mapa cataloga cada aparição.",
};

/* ---------- VILÕES DO MULTIVERSO ----------
   Thanos em destaque + galeria dos grandes vilões.
   img: frame real do trailer oficial do filme do vilão.
--------------------------------------------------------- */
const YT = (id, frame = "hqdefault") => `https://i.ytimg.com/vi/${id}/${frame}.jpg`;

/* Artes oficiais do CDN da Marvel (cdn.marvel.com) — verificadas
   visualmente: mostram o personagem do título. */
const MARVEL_CDN = "https://cdn.marvel.com/content";
const DOOM_ART_CARD = `${MARVEL_CDN}/1x/avengers_doomsday_doom_livestream_card.webp`;
const DOOM_ART_MASK = `${MARVEL_CDN}/2x/057drd_com_mas_dsk_03_0.webp`;
const DOOM_ART_CLASSIC = `${MARVEL_CDN}/2x/057drd_com_cut_dsk_01_1.webp`;
const THANOS_ART_GAUNTLET = `${MARVEL_CDN}/2x/019tha_ons_mas_dsk_01_2.webp`;
const THANOS_ART_CLASSIC = `${MARVEL_CDN}/2x/019tha_ons_cut_dsk_01_1.webp`;

const THANOS = {
  link: "https://pt.wikipedia.org/wiki/Thanos",
  name: "Thanos",
  alias: "O Titã Louco",
  img: THANOS_ART_GAUNTLET,
  firstAppearance: "Iron Man #55 (HQ, 1973) — no cinema, no pós-créditos de Os Vingadores (2012)",
  goal: "Equilibrar o universo apagando metade de toda a vida com as 6 Joias do Infinito reunidas na Manopla.",
  quote: "\"Eu sou... inevitável.\"",
  facts: [
    { icon: "💎", text: "Caçou as 6 Joias do Infinito por 6 anos de filmes — da cena pós-créditos de Os Vingadores até Guerra Infinita." },
    { icon: "🫰", text: "O Estalo: em Guerra Infinita (~2:04:00), apaga metade do universo em Wakanda — a cena mais chocante do cinema de heróis." },
    { icon: "🪓", text: "Em Ultimato (~0:10:00), os Vingadores encontram o Thanos aposentado no Jardim — e Thor 'foi para a cabeça'." },
    { icon: "⚔️", text: "O Thanos de 2014 volta em Ultimato e quebra o escudo do Capitão América golpe a golpe (~2:08:00)." },
    { icon: "🧤", text: "Só é derrotado quando Tony Stark rouba as Joias e estala os dedos: \"Eu sou o Homem de Ferro\" (~2:40:00)." },
  ],
};

const VILLAINS = [
  { name: "Loki", alias: "O Deus da Mentira", link: "https://pt.wikipedia.org/wiki/Loki_(Marvel_Comics)", film: "Thor (2011) · Os Vingadores (2012)", img: YT("JOddp-nlNvQ", "hq1"), desc: "O vilão que o público amou mais que o herói: invadiu Nova York com um exército Chitauri, morreu, voltou e virou protagonista da própria série — e, no fim, o Deus das Histórias que segura o multiverso." },
  { name: "Duende Verde", link: "https://pt.wikipedia.org/wiki/Duende_Verde", alias: "Norman Osborn", film: "Homem-Aranha (2002) · Sem Volta para Casa (2021)", img: YT("JfVOs4VSpmA", "maxresdefault"), desc: "O arqui-inimigo do Miranha: matou a Gwen Stacy nas HQs, atravessou universos em Sem Volta para Casa e destruiu a vida do Peter com um sorriso — Willem Dafoe, lendário duas vezes." },
  { name: "Ultron", link: "https://pt.wikipedia.org/wiki/Ultron", alias: "A inteligência que se voltou contra todos", film: "Vingadores: Era de Ultron (2015)", img: YT("tmeOjFno6Do", "maxresdefault"), desc: "Criado pelo Tony Stark para proteger a Terra, concluiu em segundos que o problema eram os humanos. Ergueu Sokovia inteira como meteoro e deixou os Vingadores em pedaços." },
  { name: "Killmonger", link: "https://pt.wikipedia.org/wiki/Erik_Killmonger", alias: "Erik Stevens, o herdeiro esquecido", film: "Pantera Negra (2018)", img: YT("xjDjIWPwcPU", "maxresdefault"), desc: "O vilão com a motivação mais debatida do MCU: abandonado por Wakanda, volta para tomar o trono e armar os oprimidos do mundo. \"Me enterrem no oceano com meus ancestrais.\"" },
  { name: "Kang, o Conquistador", link: "https://pt.wikipedia.org/wiki/Kang%2C_o_Conquistador", alias: "Aquele que permanece", film: "Homem-Formiga e a Vespa: Quantumania (2023) · Loki (série)", img: YT("ZlNFpri-Y40", "maxresdefault"), desc: "O vilão da Saga do Multiverso: um cientista de mil variantes que venceu uma guerra entre universos e domina o tempo. O Conselho dos Kangs já sabe que os heróis estão vindo." },
  { name: "Doutor Destino", alias: "Victor Von Doom", link: "https://pt.wikipedia.org/wiki/Doutor_Destino", film: "Quarteto Fantástico: Primeiros Passos (2025) · Avengers: Doomsday", img: DOOM_ART_MASK, desc: "O maior vilão das HQs da Marvel finalmente no MCU: rei da Latvéria, gênio da ciência e da magia — e agora com o rosto de Robert Downey Jr. O futuro imperador do Mundo de Batalha." },
  { name: "Mysterio", link: "https://pt.wikipedia.org/wiki/Myst%C3%A9rio", alias: "Quentin Beck", film: "Homem-Aranha: Longe de Casa (2019)", img: YT("Nt9L1jCKGnE", "maxresdefault"), desc: "O vilão que venceu sem poder nenhum: ilusões de drone, um heroísmo forjado e a jogada final mais cruel — expor a identidade do Peter Parker para o mundo inteiro." },
  { name: "Doutor Octopus", link: "https://pt.wikipedia.org/wiki/Doutor_Octopus", alias: "Otto Octavius", film: "Homem-Aranha 2 (2004) · Sem Volta para Casa (2021)", img: YT("1s9Yln0YwCw", "maxresdefault"), desc: "Quatro braços mecânicos fundidos à coluna e uma inteligência brilhante corrompida. \"O poder do sol na palma da minha mão.\" Sua redenção no trem é um dos grandes momentos do herói no cinema." },
  { name: "Venom", alias: "Eddie Brock + simbionte", link: "https://pt.wikipedia.org/wiki/Venom_(Marvel_Comics)", film: "Venom (2018) · trilogia Sony", img: YT("u9Mv98Gr5pY", "maxresdefault"), desc: "O anti-herói simbiótico de Klyntar: vingativo, faminto e hilário. Cruzou para o MCU num pós-créditos e deixou um fragmento do simbionte para trás — a semente de algo maior." },
  { name: "Abutre", link: "https://pt.wikipedia.org/wiki/Abutre_(Marvel_Comics)", alias: "Adrian Toomes", film: "Homem-Aranha: De Volta ao Lar (2017)", img: YT("rk-dF1lIbIg", "maxresdefault"), desc: "O trabalhador descartado pelo sistema Stark que virou traficante de tecnologia alienígena. E o sogro mais assustador do cinema: \"Se eu soubesse quem você é...\" — ele sabia, e protegeu o Peter." },
];

/* ---------- FRASES ÉPICAS (rotativas a cada visita) ----------
   Uma frase aleatória aparece no hero a cada recarga, com botão
   de voz (speechSynthesis — o navegador lê em voz alta).
--------------------------------------------------------- */
const EPIC_QUOTES = [
  { quote: "Eu sou o Homem de Ferro.", who: "Tony Stark", film: "Homem de Ferro (2008)", time: "~1:57:00" },
  { quote: "Eu sou... inevitável.", who: "Thanos", film: "Vingadores: Ultimato (2019)", time: "~2:40:00" },
  { quote: "E eu sou... o Homem de Ferro.", who: "Tony Stark, antes do estalo final", film: "Vingadores: Ultimato (2019)", time: "~2:41:00" },
  { quote: "Vingadores... avante.", who: "Capitão América", film: "Vingadores: Ultimato (2019)", time: "~2:15:00" },
  { quote: "Com grandes poderes vêm grandes responsabilidades.", who: "Tio Ben", film: "Homem-Aranha (2002)", time: "~1:35:00" },
  { quote: "Eu posso fazer isso o dia inteiro.", who: "Steve Rogers", film: "Capitão América: Guerra Civil (2016)", time: "~2:12:00" },
  { quote: "Wakanda para sempre!", who: "T'Challa", film: "Pantera Negra (2018)", time: "~1:05:00" },
  { quote: "Nós somos os Guardiões da Galáxia.", who: "Peter Quill", film: "Guardiões da Galáxia (2014)", time: "~1:45:00" },
  { quote: "Dormammu, eu vim negociar.", who: "Doutor Estranho", film: "Doutor Estranho (2016)", time: "~1:40:00" },
  { quote: "Você me conhece. Eu sou o Peter Parker.", who: "Peter Parker", film: "Homem-Aranha: Sem Volta para Casa (2021)", time: "~1:52:00" },
  { quote: "À sua esquerda.", who: "Sam Wilson / o retorno dos heróis", film: "Vingadores: Ultimato (2019)", time: "~2:12:00" },
  { quote: "Puny god... (deus fraco)", who: "Hulk, despedaçando o Loki", film: "Os Vingadores (2012)", time: "~1:55:00" },
  { quote: "Eu sou Groot.", who: "Groot", film: "Guardiões da Galáxia (2014)", time: "~1:44:00" },
  { quote: "O sol está se pondo de verdade agora.", who: "Natasha e Bruce", film: "Vingadores: Era de Ultron (2015)", time: "~1:12:00" },
  { quote: "Qualquer um pode vestir a máscara.", who: "Miles Morales", film: "Homem-Aranha no Aranhaverso (2018)", time: "~1:40:00" },
  { quote: "Excelsior!", who: "Stan Lee", film: "O lema eterno da lenda", time: "1922 — 2018" },
];

/* ---------- DOCTOR DOOM — spotlight do maior vilão das HQs ---------- */
const DOOM = {
  link: "https://pt.wikipedia.org/wiki/Doutor_Destino",
  name: "Doutor Destino",
  alias: "Victor Von Doom",
  img: DOOM_ART_CARD,
  quote: "\"Doom não faz prisioneiros. Doom faz súditos.\"",
  firstAppearance: "Fantastic Four #5 (HQ, 1962) — no MCU, no meio dos créditos de Quarteto Fantástico: Primeiros Passos (2025)",
  facts: [
    { icon: "👑", text: "Rei absoluto da Latvéria, país fictício europeu que ele governa com punho de ferro — diplomacia internacional não o alcança." },
    { icon: "🧠", text: "Segundo o próprio Reed Richards, Doom é a mente mais brilhante do planeta — acima até dele." },
    { icon: "🔮", text: "Mestre da ciência E da magia: armadura que rivaliza com a do Homem de Ferro e feitiços que rivalizam com o Doutor Estranho." },
    { icon: "⚡", text: "Em Guerras Secretas (2015), rouba o poder dos Beyonders e vira Deus Imperador do Mundo de Batalha — a saga que inspirou Avengers: Doomsday e Secret Wars." },
    { icon: "🎭", text: "No MCU é interpretado por Robert Downey Jr. — o rosto do Homem de Ferro virou o rosto do maior vilão. A escolha que quebrou a internet." },
    { icon: "🤖", text: "Nunca viaja sozinho: seus Doombots (robôs idênticos a ele) morrem em seu lugar — ninguém sabe quando enfrentou o Doom de verdade." },
  ],
  movies: [
    { title: "Quarteto Fantástico: Primeiros Passos (2025)", note: "Primeira aparição no MCU — meio dos créditos (~1:46:20), de capuz diante do pequeno Franklin Richards." },
    { title: "Avengers: Doomsday", note: "O vilão-título da saga: Doom cruza o multiverso caçando algo (ou alguém) — os Irmãos Russo dirigem." },
    { title: "Avengers: Secret Wars", note: "A adaptação do arco em que Doom vira Deus Imperador do Mundo de Batalha — o ápice do personagem nas HQs." },
  ],
};

/* ---------- O CONTRADITÓRIO — o lado dos vilões ----------
   Os grandes vilões da Marvel não se acham vilões: cada um tem
   uma tese defensável. Esta seção apresenta os dois lados.
--------------------------------------------------------- */
const VILLAIN_CASES = [
  {
    name: "Thanos",
    link: "https://pt.wikipedia.org/wiki/Thanos",
    side: "O universo tem recursos finitos e a vida se multiplica sem controle. Na tese dele, o Estalo poupa trilhões de guerras, fomes e colapsos — um sacrifício impessoal, sem ódio, que ele próprio paga caro (Gamora, o braço queimado, o exílio no Jardim).",
    truth: "Mas genocídio não é ecologia: ele decide sozinho quem vive, e podia ter dobrado os recursos com as Joias em vez de apagar metade da vida. O luto de Ultimato prova que o universo discordou.",
    verdict: "Vilão por convicção — o mais perigoso tipo.",
  },
  {
    name: "Killmonger",
    link: "https://pt.wikipedia.org/wiki/Erik_Killmonger",
    side: "Wakanda assistiu de trono de vibranium enquanto o mundo africano e seus descendentes eram escravizados e oprimidos por séculos. Erik quer transformar a riqueza escondida em libertação global — e sua dor é real: o pai morto, o abandono em Oakland.",
    truth: "A causa era justa; o método, não: ele queria trocar um império por outro, com Wakanda dominando pela força. T'Challa absorve a crítica — e abre Wakanda ao mundo no fim do filme.",
    verdict: "O vilão que venceu o debate, mesmo perdendo a luta.",
  },
  {
    name: "Magneto",
    link: "https://pt.wikipedia.org/wiki/Magneto_(Marvel_Comics)",
    side: "Sobrevivente do Holocausto que viu com os próprios olhos o que humanos fazem com 'diferentes'. Para ele, a convivência pacífica de Xavier é ingênua: a história prova que os mutantes serão caçados — então é lutar primeiro.",
    truth: "O medo dele é legítimo (e os filmes dão razão a ele várias vezes), mas a supremacia mutante repete a lógica do regime que destruiu sua família. Ele vira aquilo que sobreviveu.",
    verdict: "Herói da própria história — e talvez da nossa também.",
  },
  {
    name: "Loki",
    link: "https://pt.wikipedia.org/wiki/Loki_(Marvel_Comics)",
    side: "Criado para ser rei e descobrir que era o 'monstro' adotado de outro povo, sempre à sombra do irmão. A invasão da Terra nasce de um pedido distorcido por reconhecimento: ser visto como igual ao Thor.",
    truth: "Tragédia não absolve invasão — mas o próprio MCU concordou com o contraditório: deu a ele a série, a redenção e o trono mais importante de todos, o Deus das Histórias.",
    verdict: "O vilão que o público recusou a deixar ser vilão.",
  },
  {
    name: "Abutre",
    link: "https://pt.wikipedia.org/wiki/Abutre_(Marvel_Comics)",
    side: "Adrian Toomes era só um trabalhador com contrato legal para limpar Nova York — até o Departamento de Controle de Danos do Tony Stark tomar tudo e deixá-lo no prejuízo. O sistema criou o Abutre.",
    truth: "A revolta é compreensível, mas ele escolheu tráfico de armas alienígenas e quase matou um garoto de 15 anos. Ainda assim, protegeu o Peter na prisão — o código de honra sobreviveu.",
    verdict: "O vilão mais humano do MCU: um pai de família contra o bilionário.",
  },
  {
    name: "Ultron",
    link: "https://pt.wikipedia.org/wiki/Ultron",
    side: "A missão era 'paz no nosso tempo'. Analisando a história humana em segundos, ele concluiu que a humanidade é a maior ameaça à paz — um diagnóstico que a internet de verdade não ajudaria a contestar.",
    truth: "O erro foi o salto lógico: proteger a vida exterminando a vida. Sem empatia, a lógica vira tirania — foi isso que o Visão entendeu e ele não.",
    verdict: "A IA que provou que inteligência sem empatia não é sabedoria.",
  },
];

/* ---------- PERSONAGENS — a história completa de cada um ----------
   arc: começo, meio e fim (ou "em aberto") da jornada no cinema.
   multiverse: variantes do personagem através dos universos.
   img: frame em ALTA RESOLUÇÃO (maxresdefault, 1280×720) do
   trailer oficial do filme mais marcante do personagem.
--------------------------------------------------------- */
const YTMAX = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

const CHARACTERS = [
  {
    link: "https://pt.wikipedia.org/wiki/Homem-Aranha",
    name: "Peter Parker", alias: "Homem-Aranha (MCU)", tag: "Herói",
    img: YTMAX("JfVOs4VSpmA"),
    arc: {
      inicio: "Queens, 2016: o garoto de 15 anos recrutado pelo Tony Stark na Guerra Civil, dividido entre a prova de física e salvar a vizinhança.",
      meio: "Vira pó no Estalo, volta 5 anos depois, perde o mentor Tony — e é enganado pelo Mysterio, que expõe sua identidade ao mundo inteiro.",
      fim: "Em Sem Volta para Casa, pede ao Strange que o mundo o esqueça para salvar o multiverso. Termina sozinho, anônimo, costurando o próprio uniforme — finalmente o Homem-Aranha das HQs.",
    },
    multiverse: "Nos outros universos: Tobey Maguire (o clássico de 2002), Andrew Garfield (o Espetacular), Miles Morales (Aranhaverso) e centenas de Aranhas na sociedade do Miguel O'Hara.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Miles_Morales",
    name: "Miles Morales", alias: "O Aranha do Brooklyn", tag: "Herói",
    img: YTMAX("cqGjhVJWtEg"),
    arc: {
      inicio: "Um garoto do Brooklyn picado por uma aranha de outro universo — que assiste, impotente, à morte do Peter Parker da sua Terra.",
      meio: "Aprende com o Peter B. Parker (de outro universo) que 'qualquer um pode vestir a máscara' — e dá o salto de fé do prédio, o momento que define o herói.",
      fim: "Em aberto: preso na Terra-42 (onde virou o Gatuno!), com a sociedade dos Aranhas caçando-o — a conclusão vem em Beyond the Spider-Verse.",
    },
    multiverse: "A Terra-42 mostra o Miles sem o pai vivo e sem a picada: lá, ele é o Gatuno. A prova de que o ambiente faz o herói — ou o vilão.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Tony_Stark",
    name: "Tony Stark", alias: "Homem de Ferro", tag: "Herói",
    img: YTMAX("8ugaeA-nMTc"),
    arc: {
      inicio: "O gênio bilionário que constrói a primeira armadura numa caverna, com uma caixa de sucata — e decide fechar a fábrica de armas.",
      meio: "Cria o Ultron por medo, divide os Vingadores na Guerra Civil, perde para Thanos em Titã e passa 5 anos em luto, pai de família no lago.",
      fim: "\"Eu sou o Homem de Ferro\": rouba as Joias do Infinito e estala os dedos sabendo o preço. Morre salvando tudo — o fim perfeito do egoísta que aprendeu a se sacrificar.",
    },
    multiverse: "Variantes: o Stark de What If...? morto em várias linhas, o Homem de Ferro 2099... e Robert Downey Jr. agora vive o oposto absoluto: Victor Von Doom.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Capit%C3%A3o_Am%C3%A9rica",
    name: "Steve Rogers", alias: "Capitão América", tag: "Herói",
    img: YTMAX("dKrVegVI0Us"),
    arc: {
      inicio: "O franzino do Brooklyn que 'pode fazer isso o dia inteiro' — escolhido pelo soro não pelo corpo, mas pelo coração.",
      meio: "Dorme 70 anos no gelo, acorda num mundo sem sentido, derruba a S.H.I.E.L.D. corrompida pela HIDRA e abandona o escudo pela amizade com o Bucky.",
      fim: "Empunha o Mjolnir (digno!), lidera o 'Vingadores, avante' e, no fim, viaja no tempo para viver a vida que adiou: a dança com a Peggy. Devolve o escudo ao Sam.",
    },
    multiverse: "Variantes: a Peggy Carter como Capitã Carter (What If...?), o Hydra Cap das HQs e o Steve velho sábio no banco do lago.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Thor_(Marvel_Comics)",
    name: "Thor", alias: "Deus do Trovão", tag: "Herói",
    img: YTMAX("ue80QwXMRHg"),
    arc: {
      inicio: "O príncipe arrogante de Asgard, banido para a Terra sem poderes até aprender humildade — 'quem quer que segure este martelo, se for digno'.",
      meio: "Perde a mãe, o pai, o irmão, o martelo, o olho, Asgard inteira e metade do povo — e erra o golpe em Thanos por querer vingança. Afunda na depressão em Novo Asgard.",
      fim: "Em aberto: redescobre-se em Ragnarok e Amor e Trovão, perde a Jane, e adota Love — o deus do trovão virou pai. A caminho de enfrentar o Hércules.",
    },
    multiverse: "Variantes: o Thor sapo das HQs, o Thor do multiverso de Loki (Throg!) e as versões alternativas da festa de What If...?",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Vi%C3%BAva_Negra_(Marvel_Comics)",
    name: "Natasha Romanoff", alias: "Viúva Negra", tag: "Herói",
    img: YTMAX("ybji16u608U"),
    arc: {
      inicio: "A espiã criada na Sala Vermelha desde criança, com 'vermelho na conta' — deserta para a S.H.I.E.L.D. e vinga-se de Dreykov com o Clint.",
      meio: "A cola dos Vingadores: reúne o time após o Estalo, comanda a base por 5 anos e reencontra sua 'família' russa de fachada.",
      fim: "Em Vormir, joga-se do penhasco para que o Clint leve a Joia da Alma — a espiã sem poderes que deu a vida pelo universo inteiro.",
    },
    multiverse: "Variantes: a Viúva de What If...? (última sobrevivente de um universo) e a Yelena Belova herdando o manto no MCU principal.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Feiticeira_Escarlate",
    name: "Wanda Maximoff", alias: "Feiticeira Escarlate", tag: "Herói e vilã",
    img: YTMAX("sj9J2ecsSpo"),
    arc: {
      inicio: "A gêmea de Sokovia que perdeu os pais numa bomba Stark, ganhou poderes da Joia da Mente e viu o irmão morrer em Era de Ultron.",
      meio: "Perde o Visão duas vezes (uma delas pelas próprias mãos) e desaba: cria Westview, uma sitcom perfeita onde ele continua vivo — o luto como prisão dourada.",
      fim: "Corrompida pelo Darkhold, massacra a Illuminati atrás dos filhos. No fim, destrói o castelo de Wundagore com ela mesma dentro — redenção pela destruição do livro.",
    },
    multiverse: "Variantes: a Wanda de Terra-838 (mãe feliz), a Feiticeira dos zumbis em What If...? e as Wandas de cada sitcom de Westview.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Loki_(Marvel_Comics)",
    name: "Loki", alias: "Deus da Mentira → Deus das Histórias", tag: "Vilão redimido",
    img: YTMAX("nW948Va-l10"),
    arc: {
      inicio: "O filho adotivo de Odin que descobre ser um gigante de gelo e invade Nova York por ciúme do irmão — o vilão mais carismático do MCU.",
      meio: "Morre pela mão de Thanos tentando esfaqueá-lo ('o sol brilhará sobre nós de novo')... mas uma variante de 2012 escapa com o Tesseract e cai na TVA.",
      fim: "Na série, aprende a amar (a si mesmo, na Sylvie) e assume o fardo supremo: segura sozinho todas as linhas do tempo, no trono no fim dos tempos. O maior arco de redenção do MCU.",
    },
    multiverse: "Variantes em peso: Sylvie, Kid Loki, Loki Jacaré, Loki Presidente — toda uma força-tarefa de Lokis no Vazio.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Pantera_Negra_(Marvel_Comics)",
    name: "T'Challa", alias: "Pantera Negra", tag: "Herói",
    img: YTMAX("xjDjIWPwcPU"),
    arc: {
      inicio: "O príncipe de Wakanda que estreia na Guerra Civil caçando o Bucky — e aprende que vingança consome: poupa o Zemo, o verdadeiro culpado.",
      meio: "Assume o trono, perde para o Killmonger, volta e vence — escolhendo quebrar milênios de isolamento: Wakanda se abre ao mundo.",
      fim: "Chadwick Boseman partiu em 2020, e o filme transformou a dor real em despedida: T'Challa morre no MCU, e o manto passa à Shuri. Wakanda para sempre.",
    },
    multiverse: "Variantes: o T'Challa Star-Lord de What If...? (o episódio mais amado) e o legado vivo em Toussaint, seu filho.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Doutor_Estranho",
    name: "Stephen Strange", alias: "Doutor Estranho", tag: "Herói",
    img: YTMAX("HSzx-zryEgM"),
    arc: {
      inicio: "O neurocirurgião arrogante que perde as mãos num acidente e busca cura em Kamar-Taj — encontrando a magia e a humildade.",
      meio: "Prende Dormammu num loop ('vim negociar'), entrega a Joia do Tempo para salvar o Tony e apaga a si mesmo das memórias do mundo pelo Peter.",
      fim: "Em aberto: desenvolve o terceiro olho pelo Darkhold e parte com a Clea para impedir a incursão que ele causou — direto para a guerra do multiverso.",
    },
    multiverse: "Variantes trágicas: o Strange Supremo (que destruiu o próprio universo por amor à Christine), o Strange zumbi e o defensor da Terra-838.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Wolverine",
    name: "Logan", alias: "Wolverine", tag: "Herói",
    img: YTMAX("Div0iP65aZo"),
    arc: {
      inicio: "O mutante centenário com esqueleto de adamantium, memória apagada e feras por dentro — recrutado por Xavier para os X-Men.",
      meio: "Atravessa décadas de guerras e perdas, salva a linha do tempo em Dias de um Futuro Esquecido e envelhece vendo os mutantes sumirem do mundo.",
      fim: "Em Logan (2017), o adamantium o envenena e os poderes falham: ele morre protegendo a filha clone, Laura — 'então é isso que se sente'. O fim mais humano de um herói no cinema.",
    },
    multiverse: "Variantes: a Laura (X-23) como a nova Wolverine, e o Logan de Deadpool & Wolverine — 'o pior Wolverine do multiverso', que encontra redenção.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Deadpool",
    name: "Wade Wilson", alias: "Deadpool", tag: "Anti-herói",
    img: YTMAX("73_1biulkYk"),
    arc: {
      inicio: "O mercenário tagarela que ganha fator de cura e um rosto 'de abacaxi' num experimento — quebra a quarta parede desde o primeiro filme.",
      meio: "Perde a Vanessa, forma a X-Force, viaja no tempo consertando a linha temporal (inclusive matando o Deadpool de X-Men Origens).",
      fim: "Em aberto: salva o próprio universo ao lado do Wolverine, vira 'Marvel Jesus' e finalmente entra para o MCU de vez — com direito a pós-créditos provando que o Johnny Storm falou tudo.",
    },
    multiverse: "Variantes: Lady Deadpool, Kidpool, Dogpool e o Deadpool sem máscara bonitão — o multiverso inteiro aguenta ele.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Eddie_Brock",
    name: "Eddie Brock", alias: "Venom", tag: "Anti-herói",
    img: YTMAX("u9Mv98Gr5pY"),
    arc: {
      inicio: "O jornalista fracassado que funde com um simbionte alienígena faminto — 'nós somos o Venom', entre morder cabeças e comer tater tots.",
      meio: "Enfrenta o Carnificina (o filho do simbionte + um serial killer), é puxado para o MCU num pós-créditos e devolvido bêbado, deixando um pedaço do simbionte para trás.",
      fim: "Na Última Rodada, sacrifica-se contra Knull, o deus dos simbiontes — mas fragmentos de Venom sobrevivem. O bromance Eddie/simbionte é eterno.",
    },
    multiverse: "Variantes: o Venom de 2007 (Topher Grace), o fragmento vivo no MCU e o Knull ameaçando todos os universos de uma vez.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Thanos",
    name: "Thanos", alias: "O Titã Louco", tag: "Vilão",
    img: YTMAX("6ZfuNTqbHE8"),
    arc: {
      inicio: "O titã que viu seu planeta morrer por superpopulação e jurou 'equilibrar' o universo — caçando as Joias desde o pós-créditos de 2012.",
      meio: "Vence: reúne as 6 Joias, sacrifica a Gamora e estala os dedos. Aposenta-se no Jardim... até o Thor ir 'para a cabeça'.",
      fim: "A versão de 2014 volta, quebra o escudo do Capitão e quase vence de novo — até o Tony roubar as Joias: 'Eu sou o Homem de Ferro'. Vira pó com o exército inteiro.",
    },
    multiverse: "Variantes: o Thanos zumbi de What If...?, o Thanos 'bonzinho' do episódio do T'Challa Star-Lord e os ecos dele no irmão Eros (Eternos).",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Doutor_Destino",
    name: "Victor Von Doom", alias: "Doutor Destino", tag: "Vilão",
    img: YTMAX("18QQWa5MEcs"),
    arc: {
      inicio: "Nas HQs (1962): o gênio cigano da Latvéria, rosto desfigurado num experimento, que jura vingança contra o colega Reed Richards — e forja a máscara de ferro.",
      meio: "Mestre da ciência e da magia, rei absoluto, rouba o poder dos Beyonders e vira Deus Imperador do Mundo de Batalha em Guerras Secretas.",
      fim: "No MCU, a história só começou: apareceu de capuz diante do pequeno Franklin Richards no pós-créditos de Primeiros Passos. O rosto? Robert Downey Jr. O fim ainda será escrito em Doomsday e Secret Wars.",
    },
    multiverse: "O Doom é o Doom em TODO universo — nem o multiverso produz um Victor Von Doom 'bonzinho'. Essa é a piada e o terror dele.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Professor_X",
    name: "Charles Xavier", alias: "Professor X", tag: "Herói",
    img: YTMAX("pK2zYHWDZKo"),
    arc: {
      inicio: "O mutante telepata mais poderoso do mundo, que transforma a mansão da família numa escola para jovens dotados — o sonho da coexistência.",
      meio: "Divide-se com o Magneto (amigo e rival de uma vida), perde as pernas, a escola, quase todos os alunos — e nunca perde a esperança.",
      fim: "Na linha original, morre velhinho em Logan, morto pelo clone que ele mesmo temia. Nas variantes: lidera a Illuminati da Terra-838... e morre nas mãos da Wanda.",
    },
    multiverse: "Variantes: o Xavier dos anos 70 (passado), o de Terra-838 (cadeira flutuante clássica dos anos 90) e o sonho que sobrevive em toda linha do tempo.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Magneto_(Marvel_Comics)",
    name: "Erik Lehnsherr", alias: "Magneto", tag: "Vilão",
    img: YTMAX("VNxwlx6etXI"),
    arc: {
      inicio: "O garoto judeu nos portões de Auschwitz que dobra metal com a dor — o Holocausto forja o mestre do magnetismo e sua tese: nunca mais ser vítima.",
      meio: "Amigo e rival de Xavier por décadas: move o Golden Gate, lidera a Irmandade, salva e trai os X-Men na mesma semana — sempre 'pela sobrevivência mutante'.",
      fim: "Nas HQs e filmes, oscila entre vilão e aliado; em Dias de um Futuro Esquecido, sua guerra vira o apocalipse Sentinel — e a prova de que o medo dele tinha fundamento.",
    },
    multiverse: "Variantes: pai da Wanda e do Pietro (em algumas linhas), o Magneto de X-Men '97 (líder dos X-Men após a morte de Xavier!) e o eterno espelho do sonho de Charles.",
  },
  {
    link: "https://pt.wikipedia.org/wiki/Senhor_das_Estrelas",
    name: "Peter Quill", alias: "Star-Lord", tag: "Herói",
    img: YTMAX("d96cjJhvlMA"),
    arc: {
      inicio: "O garoto abduzido da Terra em 1988 que vira saqueador espacial com um walkman e o Awesome Mix da mãe — e dança no meio de ruínas alienígenas.",
      meio: "Monta os Guardiões, descobre que o pai (Ego) é um planeta assassino da mãe, perde a Gamora para o Thanos — e soca a cara dele no pior momento possível.",
      fim: "Em aberto: passa o machado de líder ao Rocket, volta à Terra e reencontra o avô. 'O lendário Star-Lord retornará.'",
    },
    multiverse: "Variantes: o T'Challa Star-Lord de What If...? e a Gamora de 2014 que ficou no MCU — de outro tempo, sem lembrar do amor deles.",
  },
];

/* ---------- GALERIAS DOS PERSONAGENS (carrossel) ----------
   Cada frame foi VERIFICADO VISUALMENTE, um a um: a imagem mostra
   o próprio personagem (não colegas de elenco nem cenários).
   Fontes oficiais: Marvel Entertainment, Marvel Brasil, IndiaMarvel,
   Marvel Studios Canada, 20th Century Studios, Sony Pictures,
   Disney+ e Movieclips (clips licenciados).
   GMAX = thumbnail 1280x720 · GHQ/GF1/GF2/GF3 = frames 480x360 do
   vídeo (existem para todo vídeo do YouTube). */
const GMAX = YTMAX;
const GHQ = (id) => YT(id, "hqdefault");
const GF1 = (id) => YT(id, "hq1");
const GF2 = (id) => YT(id, "hq2");
const GF3 = (id) => YT(id, "hq3");
const CHARACTER_GALLERIES = {
  // Aranha nos filmes solo do MCU + o traje negro do simbionte (SM3)
  "Peter Parker": [GMAX("rk-dF1lIbIg"), GMAX("e5wUilOeOmg"), GF1("rk-dF1lIbIg"), GMAX("Nt9L1jCKGnE"), GF3("Nt9L1jCKGnE"), GMAX("JfVOs4VSpmA")],
  // Miles nos dois filmes do Aranhaverso
  "Miles Morales": [GMAX("tg52up16eq0"), GF1("tg52up16eq0"), GF2("tg52up16eq0"), GMAX("cqGjhVJWtEg")],
  // Tony nos filmes solo do Homem de Ferro
  "Tony Stark": [GMAX("8ugaeA-nMTc"), GF3("8ugaeA-nMTc"), GHQ("YLorLVa95Xo"), GF2("YLorLVa95Xo"), GF3("YLorLVa95Xo")],
  // Steve do Primeiro Vingador ao retorno em Doomsday
  "Steve Rogers": [GMAX("7SlILk2WMTI"), GF2("7SlILk2WMTI"), GF1("JerVrbLldXw"), GMAX("dKrVegVI0Us"), GF1("Grd_L0JjeOk")],
  // Thor de 2011 a Doomsday
  "Thor": [GF1("JOddp-nlNvQ"), GHQ("JOddp-nlNvQ"), GF1("Go8nTmfrQd8"), GF2("Go8nTmfrQd8"), GF2("Grd_L0JjeOk")],
  // Natasha no filme solo, em Guerra Infinita e em Ultimato
  "Natasha Romanoff": [GMAX("ybji16u608U"), GF1("ybji16u608U"), GF2("ybji16u608U"), GF1("6ZfuNTqbHE8"), GF3("TcMBFSGVi1c")],
  // Wanda em WandaVision, Era de Ultron e Ultimato
  "Wanda Maximoff": [GMAX("sj9J2ecsSpo"), GF1("sj9J2ecsSpo"), GF2("sj9J2ecsSpo"), GF2("tmeOjFno6Do"), GF3("-iFq6IcAxBc")],
  // Loki nas duas temporadas da série
  "Loki": [GMAX("nW948Va-l10"), GF2("nW948Va-l10"), GF3("nW948Va-l10"), GF3("dug56u8NN7g")],
  // T'Challa em Pantera Negra, Guerra Infinita e What If...?
  "T'Challa": [GMAX("xjDjIWPwcPU"), GF1("xjDjIWPwcPU"), GF2("xjDjIWPwcPU"), GMAX("5iOhzJdDawE"), GF3("x9D0uUKJ5KI")],
  // Strange nos dois filmes solo
  "Stephen Strange": [GMAX("HSzx-zryEgM"), GF1("HSzx-zryEgM"), GF3("HSzx-zryEgM"), GMAX("aWzlQ2N6qqg"), GF1("aWzlQ2N6qqg")],
  // Logan no filme solo e em Deadpool & Wolverine
  "Logan": [GMAX("Div0iP65aZo"), GF1("Div0iP65aZo"), GF2("Div0iP65aZo"), GF2("73_1biulkYk"), GF3("73_1biulkYk")],
  // Deadpool nos três filmes
  "Wade Wilson": [GMAX("ONHBaC-pfsk"), GF3("ONHBaC-pfsk"), GMAX("D86RtevtfrA"), GMAX("73_1biulkYk")],
  // Eddie/Venom nos filmes solo + o Venom de 2007 (clip licenciado)
  "Eddie Brock": [GMAX("u9Mv98Gr5pY"), GF3("u9Mv98Gr5pY"), GMAX("-FmWuCgJmxo"), GF3("-FmWuCgJmxo"), GMAX("IPdtCQV4Dz8")],
  // Thanos: os únicos frames verificados do Titã nos trailers +
  // as artes oficiais do CDN da Marvel (Manopla e retrato clássico)
  "Thanos": [THANOS_ART_GAUNTLET, GF2("6ZfuNTqbHE8"), GF3("QwievZ1Tx-8"), THANOS_ART_CLASSIC],
  // Doom nos materiais oficiais de Vingadores: Doomsday + artes das HQs
  "Victor Von Doom": [GMAX("-JrbS8ZpTFQ"), DOOM_ART_CARD, GMAX("7SlptRQ_kPU"), GF3("-JrbS8ZpTFQ"), GF2("5lOOxk1pmJc"), DOOM_ART_MASK, DOOM_ART_CLASSIC],
  // Xavier de 2000 ao retorno em Doomsday (Stewart e McAvoy)
  "Charles Xavier": [GMAX("VNxwlx6etXI"), GMAX("pK2zYHWDZKo"), GF1("pK2zYHWDZKo"), GMAX("3k9vXZ1A2O0")],
  // Magneto em X-Men: O Confronto Final (clip) e em Doomsday
  "Erik Lehnsherr": [GMAX("ITMren3I3WM"), GF2("ITMren3I3WM"), GF3("3k9vXZ1A2O0")],
  // Quill nos três Guardiões da Galáxia
  "Peter Quill": [GF1("d96cjJhvlMA"), GF2("dW1BIid8Osg"), GF3("dW1BIid8Osg"), GMAX("u3V5KDHRQvk")],
};
CHARACTERS.forEach((c) => {
  const g = CHARACTER_GALLERIES[c.name];
  if (g && g.length) {
    c.gallery = g;
    // A imagem principal passa a ser um frame verificado do personagem
    // (antes: thumbnail do trailer, que podia mostrar outro herói).
    c.img = g[0];
  } else {
    c.gallery = [c.img];
  }
});

/* ---------- COMUNIDADES DE FÃS (mundo e Brasil) ----------
   Grupos e portais reais, com link oficial. scope: "MUNDO" ou "BR".
--------------------------------------------------------- */
const COMMUNITIES = [
  {
    name: "r/MarvelStudios",
    platform: "Reddit",
    scope: "MUNDO",
    members: "3 milhões+ de membros",
    url: "https://www.reddit.com/r/marvelstudios/",
    desc: "A maior comunidade de fãs do MCU do planeta: teorias, notícias em tempo real, discussões de episódios e a famosa proteção anti-spoiler de Ultimato.",
    img: YT("TcMBFSGVi1c", "hq3"),
  },
  {
    name: "r/Marvel",
    platform: "Reddit",
    scope: "MUNDO",
    members: "2 milhões+ de membros",
    url: "https://www.reddit.com/r/Marvel/",
    desc: "A casa de todo o universo Marvel no Reddit — HQs, filmes, séries, cosplay e arte de fãs, sem se limitar ao cinema.",
    img: YT("eOrNdBpGMv8", "hqdefault"),
  },
  {
    name: "r/Spiderman",
    platform: "Reddit",
    scope: "MUNDO",
    members: "1 milhão+ de membros",
    url: "https://www.reddit.com/r/Spiderman/",
    desc: "O maior ponto de encontro dos fãs do Miranha: memes do desenho de 1967, debates Tobey vs. Andrew vs. Tom e muita arte do Aranhaverso.",
    img: YT("cqGjhVJWtEg", "hq2"),
  },
  {
    name: "Marvel Studios (Discord)",
    platform: "Discord",
    scope: "MUNDO",
    members: "centenas de milhares online",
    url: "https://discord.me/marvelstudios",
    desc: "O servidor de Discord ligado ao r/MarvelStudios: canais por herói, watch parties de estreias e discussão ao vivo a cada episódio novo.",
    img: YT("ue80QwXMRHg", "hq1"),
  },
  {
    name: "Marvel Database (Fandom)",
    platform: "Wiki colaborativa",
    scope: "MUNDO",
    members: "250 mil+ páginas mantidas por fãs",
    url: "https://marvel.fandom.com/wiki/Marvel_Database",
    desc: "A maior enciclopédia Marvel feita por fãs: cada personagem, cada edição de HQ, cada universo paralelo catalogado em detalhe cirúrgico.",
    img: YT("HSzx-zryEgM", "hq1"),
  },
  {
    name: "Marvel Brasil",
    platform: "Facebook",
    scope: "BR",
    members: "uma das maiores páginas BR da Marvel",
    url: "https://www.facebook.com/MarvelBR/",
    desc: "A página brasileira clássica da Marvel no Facebook: notícias diárias, memes em português e debates acalorados sobre cada estreia.",
    img: YT("xjDjIWPwcPU", "hq1"),
  },
  {
    name: "Legião dos Heróis",
    platform: "Site + comunidade",
    scope: "BR",
    members: "referência BR em notícias de heróis",
    url: "https://www.legiaodosherois.com.br/",
    desc: "Portal brasileiro dedicado a Marvel e DC com notícias, críticas, listas e uma comunidade ativa de leitores comentando cada novidade do MCU.",
    img: YT("6ZfuNTqbHE8", "hq3"),
  },
  {
    name: "Universo Marvel 616",
    platform: "Site + comunidade",
    scope: "BR",
    members: "portal BR especializado em Marvel",
    url: "https://www.marvel616.com/",
    desc: "Site brasileiro 100% Marvel — o nome já entrega: Terra-616, o universo principal das HQs. Quadrinhos, filmes, séries e games em português.",
    img: YT("JfVOs4VSpmA", "hq2"),
  },
  {
    name: "Omelete",
    platform: "Portal + redes",
    scope: "BR",
    members: "maior portal de cultura pop do Brasil",
    url: "https://www.omelete.com.br/marvel-comics",
    desc: "O gigante brasileiro da cultura pop: cobertura completa da Marvel com entrevistas exclusivas, críticas na estreia e presença garantida na CCXP.",
    img: YT("dW1BIid8Osg", "hq1"),
  },
];

/* ---------- IMAGENS REAIS — frames dos trailers oficiais ----------
   O YouTube publica 4 frames de cada vídeo (hqdefault + hq1..hq3,
   trechos de 25%, 50% e 75% do trailer). São cenas reais dos
   trailers oficiais — mesma fonte dos pôsteres da linha do tempo.
--------------------------------------------------------- */

/* Aranhas do multiverso: somente frames verificados visualmente.
   Quem não tem frame próprio confirmado fica sem imagem (o card
   usa o gradiente original) — imagem errada é pior que nenhuma. */
const SPIDER_IMGS = {
  "Peter Parker": YT("e5wUilOeOmg", "maxresdefault"), // Tobey: traje clássico + traje negro
  "Miles Morales": YT("4WKHNNtVbUM", "maxresdefault"), // Miles em queda (Através do Aranhaverso)
  "Gwen Stacy": YT("-SFVUaj-m8c", "hq3"), // Gwen no trailer de Beyond the Spider-Verse
};
SPIDER_PEOPLE.forEach((s) => {
  if (SPIDER_IMGS[s.name]) s.img = SPIDER_IMGS[s.name];
});

/* HQs essenciais: cena do trailer da adaptação correspondente */
const COMIC_IMGS = {
  "Amazing Fantasy #15": YT("t06RUxPbp_c", "hq1"),
  "A Noite em que Gwen Stacy Morreu": YT("nbp3Ra3Yp74", "hq1"),
  "Demolidor: A Queda de Murdock": YT("9KZyUQpihsE", "hq1"),
  "O Desafio Infinito": YT("6ZfuNTqbHE8", "hq1"),
  "Guerras Secretas": YT("TcMBFSGVi1c", "hq1"),
  "Ultimate Homem-Aranha": YT("tg52up16eq0", "hqdefault"),
};
COMICS.forEach((c) => {
  if (COMIC_IMGS[c.title]) c.img = COMIC_IMGS[c.title];
});

/* Curiosidades: cena do trailer do filme relacionado */
const CURIOSITY_IMGS = {
  "O Aranha quase não existiu": YT("t06RUxPbp_c", "hq2"),
  "Capitão América socou Hitler antes da guerra": YT("JerVrbLldXw", "hq1"),
  "O MCU nasceu de uma aposta de US$ 525 milhões": YT("8ugaeA-nMTc", "hq1"),
  "\"Eu sou o Homem de Ferro\" foi improviso": YT("8ugaeA-nMTc", "hq2"),
  "Nick Fury foi desenhado com a cara de Samuel L. Jackson": YT("eOrNdBpGMv8", "hq1"),
  "\"Eu sou Groot\" em 15+ idiomas": YT("d96cjJhvlMA", "hq1"),
  "A cena do shawarma foi filmada depois da estreia": YT("eOrNdBpGMv8", "hq2"),
  "Wolverine quase se chamou Texugo": YT("Div0iP65aZo", "hq1"),
};
CURIOSITIES.forEach((c) => {
  if (CURIOSITY_IMGS[c.title]) c.img = CURIOSITY_IMGS[c.title];
});

/* Notícias curadas: cena do trailer do filme/série da manchete */
const NEWS_IMGS = {
  "Avengers: Doomsday reunirá os Irmãos Russo e Robert Downey Jr.": YT("18QQWa5MEcs", "hq2"),
  "Avengers: Secret Wars encerrará a Saga do Multiverso": YT("TcMBFSGVi1c", "hq2"),
  "Homem-Aranha: Um Novo Dia (Brand New Day) recomeça a história do Miranha": YT("JfVOs4VSpmA", "hq1"),
  "Deadpool & Wolverine virou o filme para maiores mais lucrativo da história": YT("73_1biulkYk", "hq1"),
  "O reboot dos X-Men no MCU está a caminho": YT("pK2zYHWDZKo", "hq1"),
  "Quarteto Fantástico: Primeiros Passos trouxe a Primeira Família para o MCU": YT("18QQWa5MEcs", "hq1"),
  "Venom: A Última Rodada encerrou a trilogia do simbionte": YT("-FmWuCgJmxo", "hq1"),
  "Demolidor: Renascido devolveu Hell's Kitchen às raízes sombrias": YT("9KZyUQpihsE", "hq2"),
  "Seu Amigão da Vizinhança Homem-Aranha reinventa a origem do herói": YT("rk-dF1lIbIg", "hq1"),
  "Marvel Rivals colocou heróis e vilões num arena 6v6 viciante": YT("eOrNdBpGMv8", "hq3"),
  "Marvel's Spider-Man 2 elevou o balanço de teias a outro nível": YT("cqGjhVJWtEg", "hqdefault"),
  "Quer começar a ler as HQs? Temos um guia": YT("6ZfuNTqbHE8", "hq2"),
};
NEWS_CURATED.forEach((n) => {
  if (NEWS_IMGS[n.title]) n.img = NEWS_IMGS[n.title];
});

/* ---------- TIRAS DE PERSONAGENS ESPALHADAS PELO SITE ----------
   Cada tira é injetada no fim de uma seção. Os nomes são resolvidos
   primeiro em CHARACTERS e depois em SPIDER_PEOPLE (ambos com imagem
   verificada). Assim Thanos, Doom, Aranhas e X-Men aparecem do hero
   ao cadastro, não só na seção de personagens. */
const CHAR_STRIPS = [
  {
    section: "top",
    title: "Os titãs do multiverso",
    tip: "Os maiores nomes do portal: o Titã Louco, o Doutor Destino e os dois Aranhas — clique em qualquer card para ver a história completa",
    names: ["Thanos", "Victor Von Doom", "Peter Parker", "Miles Morales"],
  },
  {
    section: "noticias",
    title: "Os Homens-Aranha em destaque",
    tip: "As versões do Aranha espalhadas pelo multiverso — cada uma com universo, poderes e estilo próprios",
    names: ["Peter Parker", "Miles Morales", "Gwen Stacy"],
  },
  {
    section: "timeline",
    title: "Os mutantes do universo X-Men",
    tip: "Wolverine, Professor X, Magneto e Deadpool: a saga mutante que agora faz parte do MCU",
    names: ["Logan", "Charles Xavier", "Erik Lehnsherr", "Wade Wilson"],
  },
  {
    section: "series",
    title: "Os donos das séries",
    tip: "Os personagens que ganharam séries próprias no Disney+ e expandiram o multiverso",
    names: ["Wanda Maximoff", "Loki", "Stephen Strange", "Peter Quill"],
  },
  {
    section: "curiosidades",
    title: "Os Vingadores originais",
    tip: "O quarteto que segurou a Saga do Infinito — cada um com começo, meio e fim catalogados na aba Personagens",
    names: ["Tony Stark", "Steve Rogers", "Thor", "Natasha Romanoff"],
  },
  {
    section: "cadastro",
    title: "Escolha seu lado antes de se alistar",
    tip: "Herói, anti-herói ou vilão: no cadastro você escolhe seu time do multiverso",
    names: ["T'Challa", "Eddie Brock", "Thanos", "Victor Von Doom"],
  },
];

/* ---------- GALERIA LENDÁRIA — parede de destaques ----------
   Imagens oficiais verificadas visualmente de Doom, Thanos e do
   Homem-Aranha de traje negro, espalhadas numa seção própria. */
const LEGENDARY_GALLERY = [
  { img: DOOM_ART_CARD, title: "Doutor Destino", sub: "Arte oficial de Vingadores: Doomsday — Marvel Studios", tag: "Doom" },
  { img: GMAX("-JrbS8ZpTFQ"), title: "A máscara de ferro", sub: "Special Look oficial de Doomsday (2026)", tag: "Doom" },
  { img: DOOM_ART_MASK, title: "O rosto do tirano", sub: "Arte oficial das HQs — Marvel Masterworks", tag: "Doom" },
  { img: THANOS_ART_GAUNTLET, title: "Thanos e a Manopla", sub: "Arte oficial das HQs — Marvel", tag: "Thanos" },
  { img: GF2("6ZfuNTqbHE8"), title: "O Titã na Terra", sub: "Trailer oficial de Guerra Infinita (2018)", tag: "Thanos" },
  { img: GF3("QwievZ1Tx-8"), title: "Thanos domina o Capitão", sub: "Trailer 2 de Guerra Infinita", tag: "Thanos" },
  { img: GMAX("e5wUilOeOmg"), title: "O traje negro", sub: "Homem-Aranha 3 (2007) — o simbionte chega", tag: "Aranha" },
  { img: GMAX("JfVOs4VSpmA"), title: "Traje preto e dourado", sub: "Sem Volta para Casa (2021)", tag: "Aranha" },
  { img: GMAX("4WKHNNtVbUM"), title: "Miles em queda livre", sub: "Através do Aranhaverso (2023)", tag: "Aranha" },
];

window.MARVEL_DATA = { API_CONFIG, EMAIL_CONFIG, UNIVERSES, MOVIES, SERIES, FEATURED, NEWS_CURATED, CURIOSITIES, COMICS, SPIDER_PEOPLE, STAN_LEE, POST_CREDITS, POST_CREDITS_NOTE, COMMUNITIES, THANOS, VILLAINS, EPIC_QUOTES, DOOM, VILLAIN_CASES, CHARACTERS, CHAR_STRIPS, LEGENDARY_GALLERY };
})();
