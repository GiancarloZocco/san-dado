// La Cartomante e L'Astrologo: tutte le parole. Voci, incontri, finali, e i due nemici che li tenevano chiusi.

// ================= CHI LI TENEVA CHIUSI =================
const posto = b => b.nVivi() < 3, meta = (b, e) => (e.m.fase || 1) > 1;
const alt = (e, ...v) => { e.m.n = ((e.m.n ?? -1) + 1) % v.length; return v[e.m.n]; }; // una mossa dopo l'altra
const fasi = (e, b, due, tre, poi) => { const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3; if (f === (e.m.fase || 1)) return ''; e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? due[0] : tre[0], d: f === 2 ? due[1] : tre[1] }); return poi; };
export const NEMICI_K = {
  banco: { n: 'Il Banco', z: 1, elite: 1, centro: 1, cresce: [[0.72, 0.95, 1.5], [0.92, 0.95, 1.18]], hp: [166, 166], d: 'Un tavolo verde con sei mani. Vince sempre lui, e la chiama statistica.',
    segno: (b, e) => e.int === 'bluff' ? 'suda' : '',
    mosse: {
      serve: { n: 'Serve le carte', t: 'att', d: 4, x: 4 },
      manata: { n: 'Batte il pugno', t: 'att', d: 15 },
      tassa: { n: 'Trattiene la percentuale', t: 'mal', d: 8, fx(b) { b.prendi('debole', 1); const n = Math.min(4, b.P.oro); if (n) { b.P.oro -= n; b.evento({ t: 'oro', n: -n }); } } },
      bluff: { n: 'Rilancia tutto', t: 'att', d: (b, e) => e.m.scoperto ? 3 : 30, prima(b, e) { e.m.scoperto = 1; }, fx(b, e) { e.m.scoperto = 0; b.dici('Era un bluff.'); } },
      fanti: { n: 'Chiama due fanti', t: 'evo', g: 8, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('fante'); } },
      piatto: { n: 'Alza il piatto', t: 'car', g: 9 },
      incassa: { n: 'Il banco incassa', t: 'att', d: 34 },
      cambia: { n: 'Cambia mazzo', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.crepa = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'piatto') e.m.ult = '-'; },
    scegli(b, e) {
      const f = fasi(e, b, ['«Si raddoppia.»', 'Ha tirato fuori un mazzo nuovo. È ancora più consumato.'], ['«Tutto sul piatto.»', 'Le mani adesso sono sette. Nessuna è tua.'], 'cambia'); if (f) return f;
      if (e.m.ult === 'piatto') return 'incassa'; const q = e.m.fase || 1;
      return q === 1 ? alt(e, 'manata', 'serve', 'tassa', 'bluff') : q === 2 ? alt(e, 'fanti', 'serve', 'piatto', 'tassa', 'bluff', 'manata') : alt(e, 'piatto', 'serve', 'bluff', 'manata', 'fanti');
    } },
  fante: { n: 'Un fante', z: 1, piccolo: 1, hp: [14, 17], d: 'Vale otto. Nove, se lo guardi storto.',
    mosse: { punge: { n: 'Punge di spigolo', t: 'att', d: 6 }, volta: { n: 'Si volta di spalle', t: 'pot', fx(b, e) { e.st.schiva = 1; } } }, scegli: (b, e) => e.m.ult === 'punge' && b.caso() < 0.45 ? 'volta' : 'punge' },
  meteora: { n: 'La Meteora', z: 2, elite: 1, centro: 1, cresce: [[0.9, 1.3, 1.8], [1, 1.22, 1.35]], hp: [172, 172], d: 'È caduta nel pozzo sei anni fa. Dà la colpa all\'Astrologo, che non l\'aveva prevista.',
    mosse: {
      urta: { n: 'Ti viene addosso', t: 'att', d: 16 },
      scia: { n: 'Striscia di fuoco', t: 'mal', d: 8, fx(b) { b.prendi('brucia', 4); } },
      orbita: { n: 'Ti gira intorno', t: 'att', d: 4, x: (b, e) => 3 + (e.m.giri || 0), fx(b, e) { e.m.giri = Math.min(4, (e.m.giri || 0) + 1); } },
      polvere: { n: 'Alza la polvere', t: 'mal', d: 7, fx(b) { b.prendi('buio', 1); b.prendi('crepa', 1); } },
      sassi: { n: 'Perde i pezzi', t: 'evo', g: 8, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('sassolino'); } },
      risale: { n: 'Risale fino in cima al pozzo', t: 'car', g: 10 },
      impatto: { n: 'Cade di nuovo', t: 'att', d: 34 },
      scalda: { n: 'Diventa rossa', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.crepa = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'risale') e.m.ult = '-'; },
    scegli(b, e) {
      const f = fasi(e, b, ['«Sei anni.»', 'Si è scaldata. Adesso l\'acqua del pozzo bolle.'], ['«SEI.»', 'Nessuno ha espresso un desiderio, e lei se l\'è segnato.'], 'scalda'); if (f) return f;
      if (e.m.ult === 'risale') return 'impatto'; const q = e.m.fase || 1;
      return q === 1 ? alt(e, 'urta', 'scia', 'orbita', 'polvere') : q === 2 ? alt(e, 'sassi', 'orbita', 'risale', 'scia', 'urta') : alt(e, 'risale', 'orbita', 'urta', 'sassi');
    } },
  sassolino: { n: 'Un pezzo di Meteora', z: 2, piccolo: 1, hp: [15, 18], d: 'Piccolo, caldo, e convinto di essere lei.',
    mosse: { rotola: { n: 'Rotola addosso', t: 'att', d: 6 }, scotta: { n: 'Scotta', t: 'mal', d: 3, fx(b) { b.prendi('brucia', 2); } } }, scegli: (b, e) => e.m.ult === 'rotola' && b.caso() < 0.5 ? 'scotta' : 'rotola' },
};
export const FORTI_K = { banco: ['Tutto sul piatto', 23, 'debole', 1], fante: ['Taglio di carta', 12], meteora: ['Estinzione di massa', 23, 'brucia', 3], sassolino: ['Sassata', 11] };
export const SCELTE_K = { banco: ['serve', 'manata', 'tassa', 'bluff', ['fanti', posto], ['piatto', meta]], fante: 'punge volta', meteora: ['urta', 'scia', 'orbita', 'polvere', ['sassi', posto], ['risale', meta]], sassolino: 'rotola scotta' };
export const GUSTI_K = { tappo: 'banco', bulloni: 'meteora', passi: 'banco', riccio: 'sassolino', contagio: 'meteora', disco: 'fante' };
export const INDOLI_K = { sciame: 'banco', scudo: 'fante', scotta: 'meteora sassolino' };
export const PEZZI_K = {
  banco: { n: 'La mano di troppo del Banco', t: 'Ogni terzo Colpo di un turno ne tira un altro gratis, a metà forza.', h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && !b.fine && !b.inEco && b.f.colpi === 3) b.ripeti('colpo', i, 0.5); } } },
  meteora: { n: 'Cuore di Meteora', t: 'Il primo nemico che colpisci a ogni turno prende Brucia 4.', h: { colpo(b, v, i) { if (b.f.colpi === 1 && !b.inEco) b.stato(b.ok(i), 'brucia', 4); } } },
};

// ================= GLI INCONTRI =================
const riposa = (P, q) => { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * q)); P.hp += n; return n; };
export const EVENTI_K = {
  tavolino: { n: 'Un tavolino pieghevole', mai: 1, t: 'Un tavolino da mercato, una candela, un mazzo già tagliato. Dietro, una signora con lo scialle ti guarda come si guarda uno in ritardo. Sei mani escono da sotto il panno verde e le tengono fermi i polsi. «Tre di fila senza un graffio», dice lei. «Alla quarta girano le carte.»',
    s: [
      { n: 'Siediti e gioca', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'Ti siedi. Il tavolo si alza. Non era un tavolo: era il Banco, e ha appena deciso che la puntata sei tu. La signora sospira: «L\'avevo detto. Cioè, l\'avrei detto, se mi lasciava parlare».', scontro: { ids: ['banco'], tipo: 'elite', premio: { t: 'libera', chi: 'cartomante' }, scena: 'bisca' } }) },
      { n: 'Torno più tardi', fa: () => ({ s: '«Lo so», dice la signora, senza alzare gli occhi dalle carte.', resta: 1 }) },
    ] },
  fondopozzo: { n: 'In fondo al pozzo', mai: 1, t: 'Un pozzo asciutto. Ti affacci e vedi un signore col cappello a punta seduto sul fondo, il naso all\'insù. «Da qui le stelle si vedono anche di giorno», spiega. «È provato.» Accanto a lui c\'è un sasso grande come una botte. Il sasso è rovente, e ti sta guardando.',
    s: [
      { n: 'Calati con la corda', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'A metà corda il signore ti fa cenno di non fare rumore. Troppo tardi. Il sasso si gira. «SEI ANNI FA», dice, «QUESTO QUI HA SCRITTO: NOTTE SERENA».', scontro: { ids: ['meteora'], tipo: 'elite', premio: { t: 'libera', chi: 'astrologo' }, scena: 'pozzofondo' } }) },
      { n: 'Torno più tardi', fa: () => ({ s: '«Era previsto», dice il signore. Poi controlla sul foglio. «Più o meno.»', resta: 1 }) },
    ] },
  tenda: { n: 'La tua tenda', solo: 'cartomante', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Di nuovo la tenda. Sapevi che c\'era. Lo dici sempre, dopo.' : 'Una tenda bordeaux in mezzo alla cantina, con le frange che si muovono senza vento. Il cartello dice «Aperto». L\'hai scritto tu, domani.',
    s: [
      { n: 'Fruga nella scatola dei portafortuna', e: 'Scegli un portafortuna tuo: resta per tutta la discesa', fa: () => ({ s: 'Dentro ci sono tre cose. Sai già quale prenderai. Fai finta di pensarci.', premio: { t: 'costume' } }) },
      { n: 'Metti in ordine il mazzo', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'Quaranta carte. Le conti: quarantuno. Meglio non chiedere.', premio: { t: 'modifica' } }) },
      { n: 'Leggi i fondi del caffè', e: 'Recuperi metà della vita', fa: P => ({ s: `Prima però bisogna berlo. Il futuro è zuccherato, e recuperi ${riposa(P, 0.5)} punti vita.` }) },
    ] },
  osservatorio: { n: 'Il tuo osservatorio', solo: 'astrologo', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Di nuovo la cupola. Qualcuno ha spostato il telescopio di due gradi. Eri tu.' : 'Una cupola di rame sotto quattro piani di terra, con il telescopio puntato al soffitto. Le stelle le hai attaccate tu, una per una. Quella storta è un ragno.',
    s: [
      { n: 'Apri il cassetto degli strumenti', e: 'Scegli uno strumento tuo: resta per tutta la discesa', fa: () => ({ s: 'Tre strumenti, tutti tarati sullo stesso errore. Così almeno vanno d\'accordo.', premio: { t: 'costume' } }) },
      { n: 'Pulisci le lenti', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'La macchia su Saturno era marmellata. Devi rivedere un paio di teorie.', premio: { t: 'modifica' } }) },
      { n: 'Dormi sotto le stelle', e: 'Recuperi metà della vita', fa: P => ({ s: `Ne cade una sul cuscino. Era la colla. Recuperi ${riposa(P, 0.5)} punti vita.` }) },
    ] },
};
export const SBLOCCHI_K = {
  cartomante: { ev: 'tavolino', quando: P => (P.puliti || 0) >= 3 && P.piano >= 2, avviso: 'Odore di candela e di caffè. Da qualche parte qualcuno sta mescolando un mazzo.' },
  astrologo: { ev: 'fondopozzo', quando: P => P.piano >= 7, avviso: 'Dal basso, una voce: «Notte serena. Più o meno».' },
};

// ================= LE VOCI =================
export const VOCI_K = {
  cartomante: {
    numero: 'Consulto',
    osteria: ['«Lo sapevo che venivi.»', '«Vedo un uomo alto. No, è l\'attaccapanni.»', '«Il futuro costa cinque monete. Il passato è gratis, ma non ti piace.»', '«Le carte non sbagliano. Ogni tanto esagerano.»', '«Non dirmi com\'è andata. Dimmi solo che avevo ragione.»', '«La sfortuna non esiste. Esiste tuo cugino.»'],
    indizi: ['Una signora con lo scialle mi ha detto che stasera avrei rotto un bicchiere. L\'ho rotto per lo spavento.', 'Se laggiù ne vinci tre di fila senza farti toccare, senti mescolare un mazzo. Io mi toccherei lo stesso. Per sicurezza.', 'C\'è un tavolo che gioca a carte da solo e vince sempre. Attorno c\'è seduto qualcuno, ma non per scelta.'],
    persa: ['Dice che lo sapeva. Allora mi chiedo perché sia scesa.', 'È tornata su con una carta sola. Non ha voluto dirmi quale.', 'Ha pagato in anticipo il conto di domani. Mi ha messo un\'ansia.'],
    vinta: ['Ha detto al Re Feccia che avrebbe perso. Lui ci è rimasto così male che ha perso.', 'Ha vinto, e non si è stupita neanche un po\'. È questo che dà fastidio.'],
    spiriti: { brace: 'La candela l\'accendo io. Tu fai la faccia misteriosa.', muffa: 'Nei fondi di quella tazza ci vivo io. Leggi, leggi.', brina: 'Mani fredde, cuore caldo. Ce l\'hai scritto sul palmo.', bottaio: 'Quel tavolino balla. Te lo sistemo io, che mi disturba.', sete: 'Un incontro. Un signore pallido. Stasera. Ciao.', lampo: 'Il tuono lo faccio io, quando dici la parte brutta.', eco: 'La stessa sorte... la stessa sorte... la stessa...', topo: 'Quando peschi il due di coppe, dimmelo. Mi piace, il due di coppe.' },
    cade: ['Lo sapeva', 'Ha girato l\'ultima carta. Era quella.'],
    fine: ['Carta coperta', p => `Al piano −${p} si è fermata, ha guardato il mazzo e ha detto: «Ah, era oggi». Domani lo rimescola.`],
    trionfo: 'La Cartomante dà una carta al Re Feccia. È il due di bastoni. Ne dà una anche alla sedia: due di bastoni. Poi prende a calci la sedia. Il Re crolla con lei. Risale nove piani con la bottiglia. È aceto, e lei lo aveva già scritto sull\'etichetta.',
    grotte: { fine: 'La Cartomante legge la mano a Sua Cecità, che si commuove: è la prima volta che qualcuno gli dice cosa c\'è scritto. C\'è scritto che finisce adesso. Lei risale nove piani al buio con la bottiglia. È aceto. L\'aveva previsto, e si era portata l\'insalata.', dice: ['Ha letto la mano a un cieco. Lui le ha detto: «Mi fido». Ecco, quello è stato l\'errore.'] },
    fini: {
      cristallo: 'La Cartomante guarda dentro il Cuore di cristallo come dentro una sfera. Vede un\'osteria, un oste, una bottiglia di aceto. «Che poca fantasia», dice, e lo spegne con un panno. Poi risale, e succede esattamente quello.',
      colonia: 'La Cartomante dà la stessa carta a mille pipistrelli. Ne tira uno per le orecchie, e gli altri novecentonovantanove dicono «ahi». Risale con la bottiglia nel silenzio. È aceto. I pipistrelli adesso le mandano i parenti.',
      giudice: 'Il Giudice le chiede di giurare sul futuro. Lei gira una carta: assolta. Lui protesta. Lei ne gira un\'altra: anche lui è assolto, e può tornare a casa. Non ci aveva mai pensato. La bottiglia è aceto, in via definitiva.',
      fondo: 'La Cartomante gira l\'ultima carta davanti al Fondo. È bianca. Resta a guardarla parecchio: è la prima volta che non sa come va a finire. Il Fondo si spegne, contento per lei. Nella bottiglia c\'è vino. Vino vero. Non l\'aveva previsto nessuno.',
      pozzo: 'La Cartomante butta una moneta nel pozzo ed esprime un desiderio ad alta voce. Quello del Pozzo, che è superstizioso, non può più farci niente: si deve avverare. Sparisce. Lei risale con la bottiglia. È aceto. Il desiderio era un altro.',
      campanona: 'La Cartomante dà la stessa carta alla Campanona e al silenzio. Da quel momento, quello che sente uno lo sente anche l\'altra. La Campanona tace, sorpresa. Scende duecento gradini con la bottiglia. È aceto. Si sente benissimo.',
      orologio: 'La Cartomante dice all\'Orologio che ore saranno. L\'Orologio, offeso, si ferma per farle dispetto. Così resta quell\'ora per sempre, e lei aveva ragione. Scende con la bottiglia. È aceto, alle sei e venti.',
      temporale: 'La Cartomante aveva l\'ombrello. Nessuno le ha mai visto un ombrello. Il Temporale capisce che lo aspettavano e perde tutta la voglia. Lei scende duecento gradini all\'asciutto, con la bottiglia. È aceto. L\'ombrello non lo si è più rivisto.',
      ostesotto: 'La Cartomante dà la stessa carta all\'Oste di Sotto e al suo conto. Poi strappa il conto. Risale dodici piani con la bottiglia, e l\'Oste di Sopra non le chiede niente: ha letto qualcosa sulla sua faccia. È aceto. È sempre stato aceto.',
      pressa: 'La Cartomante mette sotto la Pressa la carta che la Pressa ha in mano. La Pressa non capisce il problema, e scende. Poi lo capisce. Risale dodici piani con la bottiglia. È aceto. La carta è diventata larghissima.',
      senzafondo: 'La Cartomante legge il fondo della Botte, che non c\'è. Le predice allora un fondo. Dopo tre minuti di silenzio la Botte fa «toc». Risale dodici piani con la bottiglia. È aceto, ma stavolta si vede dove finisce.',
      buttafuori: 'Il Buttafuori cerca il suo nome sulla lista. Lei gli dice: «Terza pagina, in fondo, a matita». C\'è. L\'ha scritto lui, dopo che gliel\'ha detto. Dentro è molto bianco e non si gioca a carte. Riscende. La bottiglia è aceto, ma l\'hanno fatta passare.',
      coro: 'La Cartomante dà la stessa carta a tutti e tre i coristi. Poi pesta un piede a quello in mezzo. La nota che esce è l\'unica giusta da settecento anni, e si fermano per non rovinarla. Riscende con la bottiglia. È aceto, in tre voci.',
      lampadina: 'La Cartomante chiede alla Luce di abbassarsi un po\': così non si crea l\'atmosfera. La Luce si abbassa. Ancora. Ancora un filo. Click. Riscende a tentoni con la bottiglia. È aceto. Al buio, però, sapeva quasi di segreto.',
    },
    libera: { fig: 'cartomante', t: 'Mano vinta', p: 'Il Banco si ribalta e restano quattro gambe di legno e un panno verde. La signora si massaggia i polsi, raccoglie le sue quaranta carte e le conta. Poi ne sfila una dalla tua tasca.', b: 'Lo sapevo che venivi.', n: 'La Cartomante ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lei.', ok: 'Taglia il mazzo', fx: 'carte', premio: ['Dalle sue tasche', '«Prendi. Tanto l\'avresti preso lo stesso.»'] },
  },
  astrologo: {
    numero: 'Previsione',
    osteria: ['«Era previsto. Più o meno.»', '«Le stelle non mentono. Tossiscono.»', '«Domani pioverà. Oppure no: ho scritto tutte e due.»', '«Il mio segno? Punto interrogativo.»', '«Non sono in ritardo. È Mercurio che è avanti.»', '«Ho guardato in alto per quarant\'anni. Il tombino era in basso.»'],
    indizi: ['Un tizio col cappello a punta è sceso dicendo che dal fondo di un pozzo si vedono le stelle. Si è portato la cena.', 'Dal settimo piano in giù, dicono, c\'è un pozzo asciutto. Ogni tanto qualcuno, da dentro, legge l\'oroscopo ad alta voce.', 'Una notte ho visto cadere una stella dritta nel tombino. Ho espresso un desiderio. Era un tavolo libero.'],
    persa: ['Aveva previsto una vittoria. Dice che non aveva specificato di chi.', 'È risalito con il cappello bruciacchiato. «Saturno contro», ha detto. Era un topo.', 'Mi ha lasciato un biglietto: «Non scendere oggi». Era datato ieri, per oggi, e l\'ha scritto lui.'],
    vinta: ['Ha battuto il Re Feccia e poi ha corretto il calendario, che aveva scritto «pareggio».', 'Ha vinto. Adesso dice a tutti che è bravo. La cosa peggiore è che lo aveva previsto.'],
    spiriti: { brace: 'Le stelle sono fuochi lontani. Io sono vicino: approfitta.', muffa: 'Quella macchia sulla lente sono io. Quale nebulosa.', brina: 'Lassù è tutto freddo e vuoto. Ti dico solo: niente male.', bottaio: 'Le orbite sono cerchi. I cerchi li faccio io. Fai i conti.', sete: 'Di notte lavoro anch\'io. Salutami la luna, che non risponde mai.', lampo: 'Tu guardi, io cado. Siamo una bella squadra.', eco: 'La luce che vedi è vecchia... vecchia... vecchia...', topo: 'La luna è formaggio. Tu che ce l\'hai lì davanti: di che tipo?' },
    cade: ['Imprevisto', 'Sul foglio non c\'era.'],
    fine: ['Cielo coperto', p => `Si è spento al piano −${p}, con il naso per aria. Domani rifà i conti: secondo lui era un errore di virgola.`],
    trionfo: 'L\'Astrologo legge al Re Feccia l\'oroscopo del giorno: «Giornata no per i sovrani. Evitate le corone». Il Re si toglie la corona, per prudenza, e così non è più re. Lui risale nove piani con la bottiglia. È aceto. Lo segna: previsione azzeccata al novanta per cento.',
    grotte: { fine: 'L\'Astrologo spiega le costellazioni a Sua Cecità, una per una, indicandogliele col dito. Dopo tre ore lui si addormenta, felice, e non si sveglia più. Risale nove piani al buio, orientandosi con le stelle. Non ci sono stelle. Ci arriva lo stesso. La bottiglia è aceto.', dice: ['Ha raccontato il cielo a uno che non ci vede. Dice che è stato il pubblico migliore che abbia mai avuto.'] },
    fini: {
      cristallo: 'L\'Astrologo misura il Cuore di cristallo e scopre che è una stella caduta dalla parte sbagliata. Le indica l\'uscita. Lei ringrazia e se ne va passando dal soffitto. Lui risale con la bottiglia, attraverso il buco. È aceto. La vista però è splendida.',
      colonia: 'L\'Astrologo prevede uno sciame per mezzanotte. I pipistrelli guardano l\'ora: è mezzanotte e cinque. Imbarazzati, si sciolgono. Risale con la bottiglia e il calendario in mano. È aceto. Sul calendario c\'era scritto.',
      giudice: 'L\'Astrologo si difende da solo: «Non è colpa mia, è colpa di Marte». Il Giudice convoca Marte. Marte non si presenta. Condannato in contumacia un pianeta, l\'udienza è tolta. Risale con la bottiglia. È aceto. Marte farà ricorso.',
      fondo: 'L\'Astrologo guarda il Fondo e il Fondo guarda lui, con sette occhi. Sono messi come le stelle dell\'Orsa. Glielo dice. Nessuno gli aveva mai detto una cosa bella. Il Fondo chiude gli occhi, e per un attimo è notte serena. Nella bottiglia c\'è vino. Vino vero. Lui aveva scritto «aceto»: è la prima volta che è contento di sbagliare.',
      pozzo: 'L\'Astrologo si affaccia, e in fondo all\'acqua vede le stelle. Spiega a Quello del Pozzo che abita nel posto migliore del mondo. Lui non ci aveva mai fatto caso: si gira a guardare in su, e se ne dimentica. La bottiglia è aceto. Le stelle, invece, erano quelle giuste.',
      campanona: 'L\'Astrologo chiede alla Campanona di suonare più piano: Giove dorme. Lei non gli crede. Lui le mostra il foglio. C\'è scritto davvero. Scende duecento gradini in punta di piedi con la bottiglia. È aceto. Shhh.',
      orologio: 'L\'Astrologo e l\'Orologio discutono su che ora sia. Vince l\'Astrologo: aveva la meridiana, e un po\' di sole sul Campanile c\'è. L\'Orologio si ferma, per rifare i conti. Scende con la bottiglia. È aceto, in perfetto orario.',
      temporale: 'L\'Astrologo aveva scritto «sereno». Il Temporale legge, si guarda intorno, e per non far fare brutta figura a un collega se ne va. Scende duecento gradini sotto un cielo pulitissimo. La bottiglia è aceto. Il collega gli deve un favore.',
      ostesotto: 'L\'Astrologo calcola il conto dell\'Oste di Sotto fino all\'ultimo decimale, e scopre che è l\'Oste a dovergli dodici monete e tre secoli. Risale dodici piani con la bottiglia, in acconto. È aceto. Gli interessi maturano.',
      pressa: 'L\'Astrologo spiega alla Pressa che la gravità è una cosa bellissima e che lei è la sua opera più riuscita. La Pressa, commossa, si siede. Non si rialza più: è la gravità. Risale dodici piani con la bottiglia. È aceto, ma pesa meno del previsto.',
      senzafondo: 'L\'Astrologo guarda nella Botte Senza Fondo e la riconosce subito: è un buco nero, solo con le doghe. Le mette un\'etichetta, «non avvicinarsi», e per rispetto lei smette. Risale dodici piani, molto lentamente. La bottiglia è aceto. Per lui sono passati cinque minuti.',
      buttafuori: 'Il Buttafuori gli chiede chi è. L\'Astrologo gli dice il segno, l\'ascendente e il numero di scarpe. Del Buttafuori, non suo. Passa. Dentro è tutto così luminoso che non si vede una stella: orribile. Riscende con la bottiglia. È aceto. Finalmente buio.',
      coro: 'L\'Astrologo annuncia al Coro che la musica delle sfere è in un\'altra tonalità. I tre si guardano. Provano. Non ci arrivano. Vanno a studiare. Riscende con la bottiglia, nel silenzio delle sfere. È aceto, in si bemolle.',
      lampadina: 'L\'Astrologo punta il telescopio sulla Luce e le dice, con tatto, che è una stella di seconda grandezza. Lei si offende e si spegne. Dietro, finalmente, si vedono tutte le altre. Resta lassù un\'ora. Poi riscende con la bottiglia. È aceto. Non gli importa niente.',
    },
    libera: { fig: 'astrologo', t: 'Cielo aperto', p: 'La Meteora si raffredda e diventa un sasso qualunque. Il signore col cappello la tocca con un dito, annuisce, cancella «sereno» dal foglio e scrive «sereno, dopo le sette». Poi guarda la corda, e guarda te. Non sa arrampicarsi.', b: 'Era previsto. Più o meno.', n: 'L\'Astrologo ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lui.', ok: 'Tiralo su', fx: 'stella', premio: ['Dal suo cassetto', '«Prendi. È tarato male, ma con grande precisione.»'] },
  },
};
export const GLOSSARIO_K = {
  coppe: ['Coppe', 'Quando dai questa carta prendi Guardia. Chi ha la stessa carta sente quello che prende l\'altro.'],
  denari: ['Denari', 'Quando dai questa carta il nemico resta Debole. Chi ha la stessa carta sente quello che prende l\'altro.'],
  spade: ['Spade', 'Quando dai questa carta il nemico prende Crepa. Chi ha la stessa carta sente quello che prende l\'altro.'],
  bastoni: ['Bastoni', 'Quando dai questa carta il nemico prende altri danni. Chi ha la stessa carta sente quello che prende l\'altro.'],
  punto: ['A fuoco', 'Più è a fuoco, più danni gli fa il Cannocchiale.'],
  cadente: ['Stelle cadenti', 'All\'inizio del tuo prossimo turno gli cadono addosso.'],
};
