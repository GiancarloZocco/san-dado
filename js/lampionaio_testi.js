// Il Lampionaio: tutte le parole. Voci, incontri, finali, e la Falena che gli ha mangiato la via.

// ================= CHI LO TENEVA FERMO =================
const posto = b => b.nVivi() < 3, meta = (b, e) => (e.m.fase || 1) > 1;
const alt = (e, ...v) => { e.m.n = ((e.m.n ?? -1) + 1) % v.length; return v[e.m.n]; }; // una mossa dopo l'altra
const fasi = (e, b, due, tre, poi) => { const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3; if (f === (e.m.fase || 1)) return ''; e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? due[0] : tre[0], d: f === 2 ? due[1] : tre[1] }); return poi; };
export const NEMICI_L = {
  falenona: { n: 'La Falena', z: 1, elite: 1, centro: 1, cresce: [[0.78, 1.05, 1.55], [0.95, 1.0, 1.2]], hp: [168, 168], d: 'Ha mangiato undici lampioni e la luna di carta della Festa. Dice che era a dieta.',
    mosse: {
      ali: { n: 'Batte le ali', t: 'att', d: 4, x: 4 },
      vetro: { n: 'Sbatte contro il vetro', t: 'att', d: 15 },
      polvere: { n: 'Polvere d\'ali', t: 'mal', d: 7, fx(b) { b.prendi('buio', 1); b.prendi('debole', 1); } },
      assaggia: { n: 'Assaggia la lanterna', t: 'mal', d: 9, fx(b, e) { b.prendi('buio', 2); b.sana(e, Math.round(e.max * 0.05)); } },
      piccole: { n: 'Chiama le piccole', t: 'evo', g: 8, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('falenetta'); } },
      gira: { n: 'Gira intorno alla lampada', t: 'car', g: 9 },
      fiamma: { n: 'Si butta nella fiamma', t: 'att', d: 34 },
      muta: { n: 'Cambia pelle', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.crepa = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'gira') e.m.ult = '-'; },
    scegli(b, e) {
      const f = fasi(e, b, ['Ha ancora fame', 'Si è girata verso la tua lanterna. Si è leccata le antenne.'], ['È rimasta una sola luce', 'È la tua. Lei lo sa.'], 'muta'); if (f) return f;
      if (e.m.ult === 'gira') return 'fiamma'; const q = e.m.fase || 1;
      return q === 1 ? alt(e, 'vetro', 'ali', 'polvere', 'assaggia') : q === 2 ? alt(e, 'piccole', 'ali', 'gira', 'assaggia', 'vetro') : alt(e, 'gira', 'ali', 'vetro', 'piccole');
    } },
  falenetta: { n: 'Una falena piccola', z: 1, piccolo: 1, hp: [13, 16], d: 'Sta imparando. Per ora mangia i cerini.',
    mosse: { sbatte: { n: 'Ti sbatte in faccia', t: 'att', d: 6 }, svolazza: { n: 'Svolazza a caso', t: 'pot', fx(b, e) { e.st.schiva = 1; } } }, scegli: (b, e) => e.m.ult === 'sbatte' && b.caso() < 0.45 ? 'svolazza' : 'sbatte' },
};
export const FORTI_L = { falenona: ['Tutta la luce che resta', 23, 'buio', 1], falenetta: ['Dritta nell\'occhio', 11] };
export const SCELTE_L = { falenona: ['ali', 'vetro', 'polvere', 'assaggia', ['piccole', posto], ['gira', meta]], falenetta: 'sbatte svolazza' };
export const GUSTI_L = { parafulmine: 'falenona', scrolla: 'falenona', passi: 'falenetta' };
export const INDOLI_L = { sciame: 'falenona falenetta' };
export const PEZZI_L = {
  falenona: { n: 'Antenne della Falena', t: 'Ogni volta che un nemico ti ferisce, il tuo prossimo Colpo fa 4 danni in più. Fino a 12.', h: { ferito(b, v, r, g, i) { if (r > 0 && i >= 0) b.g.antenne = Math.min(3, (b.g.antenne || 0) + 1); }, danno: (b, v, n, i, o) => o.f === 'colpo' && b.g.antenne ? n + b.pc(4 * b.g.antenne) : n, dopoAzione(b, v, a) { if (a === 'colpo') b.g.antenne = 0; } } },
};

// ================= GLI INCONTRI =================
const riposa = (P, q) => { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * q)); P.hp += n; return n; };
export const EVENTI_L = {
  viaspenta: { n: 'Una via senza luci', mai: 1, t: 'Una strada, sotto terra. Acciottolato, marciapiede, dodici lampioni in fila. Undici sono spenti, e hanno i segni dei denti. Sotto il dodicesimo c\'è un signore col tabarro, in cima a una scala, che regge la fiamma con le mani a coppa. «Sei tu che spegni le candele?» dice piano. «Bravo. Ma adesso zitto. Sta digerendo.»',
    s: [
      { n: 'Fai un passo nella luce', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'Il ciottolo sotto il piede dice «clac». Sopra i tetti qualcosa di molto grande apre le ali, e la via diventa ancora più scura. «Te l\'avevo detto», sospira il signore. «E c\'era anche un gradino.»', scontro: { ids: ['falenona'], tipo: 'elite', premio: { t: 'libera', chi: 'lampionaio' }, scena: 'viabuia' } }) },
      { n: 'Torno più tardi', fa: () => ({ s: '«Bravo», dice il signore. «Rasente al muro. Attento al gradino.» C\'era davvero.', resta: 1 }) },
    ] },
  guardiola: { n: 'La tua guardiola', solo: 'lampionaio', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Di nuovo la guardiola. La lampada è accesa: l\'hai lasciata così ieri sera, o ce l\'ha messa quello di domani.' : 'Uno stanzino con la stufa, una sedia e quarantadue lampade appese. Le conosci per nome. Quella in fondo si chiama Teresa, e fa i capricci.',
    s: [
      { n: 'Apri l\'armadietto', e: 'Scegli un ferro del mestiere: resta per tutta la discesa', fa: () => ({ s: 'Tre cose, un panino del 1911 e la chiave dell\'armadietto. Che era chiuso.', premio: { t: 'costume' } }) },
      { n: 'Sistema gli attrezzi', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'Olio, straccio, pazienza. In quest\'ordine. Teresa approva con un tremolio.', premio: { t: 'modifica' } }) },
      { n: 'Dormi: tanto è giorno', e: 'Recuperi metà della vita', fa: P => ({ s: `Non è giorno, ma qui sotto non c'è nessuno che possa smentirti. Recuperi ${riposa(P, 0.5)} punti vita.` }) },
    ] },
};
export const SBLOCCHI_L = { lampionaio: { ev: 'viaspenta', quando: P => (P.spente || 0) >= 4 && P.piano >= 3, avviso: 'Da lontano, una voce: «Chi è che spegne tutto?» Poi una scala che si apre.' } };

// ================= LE VOCI =================
export const VOCI_L = {
  lampionaio: {
    numero: 'Giro',
    osteria: ['«Attento, lì c\'è un gradino.»', '«Buonasera. Cioè, per voi buonanotte.»', '«Quella candela pende di due gradi. Non dico niente.»', '«Ho visto cose, in questa città. Male, ma le ho viste.»', '«Di giorno? No, di giorno non saprei. Com\'è?»', '«Chi ha lasciato acceso di là?»'],
    indizi: ['Un tempo la sera passava uno con la scala, e la via si accendeva un pezzo alla volta. Poi ha detto che scendeva a controllare un guasto.', 'Laggiù ci sono candele con le gambe. Spegnine quattro nella stessa discesa e qualcuno se ne accorge. Lui le conta.', 'C\'è qualcosa che mangia i lampioni. Li sputa solo quando sono di quelli nuovi.'],
    persa: ['È risalito spento. L\'ho messo vicino alla stufa.', 'Gli è finito il petrolio, dice. Era un topo grosso così.', 'Ha fatto metà del giro. L\'altra metà adesso è al buio e si lamenta.'],
    vinta: ['Ha acceso la luce al Re Feccia. Al Re non è piaciuto quello che ha visto.', 'È risalito alle sei in punto, ha spento la lanterna ed è andato a dormire. Il Re l\'ha lasciato giù.'],
    spiriti: { brace: 'Io e te, colleghi da una vita. Turno di notte?', muffa: 'Io la luce non la sopporto. Senza offesa. Con rispetto.', brina: 'A novembre i vetri te li pulivo io. Ricamati, te li facevo.', bottaio: 'La scala balla. Dammela qua, che non dormo.', sete: 'Ci vediamo spesso, noi due. Tu di qua dalla luce, io di là.', lampo: 'Faccio in un attimo quello che tu fai in una sera. Però tu lo fai bene.', eco: 'Buonanotte... notte... otte...', topo: 'Quando spegni l\'ultima, i formaggi si sentono di più. È scienza.' },
    cade: ['Spento', 'La fiamma ha tremato una volta sola.'],
    fine: ['Fine del turno', p => `Si è fermato al piano −${p}, ha guardato l'ora e ha chiuso gli occhi un momento. Domani sera la via va accesa lo stesso.`],
    trionfo: 'Il Lampionaio alza la pertica e accende la sala del trono, un lume alla volta. Alla luce, il Re Feccia è un signore basso con una coperta. Si vergogna, chiede scusa e va a cambiarsi. Non torna più. Lui risale nove piani con la bottiglia, spegnendo dietro di sé. È aceto. Alle sei era a letto.',
    grotte: { fine: 'Il Lampionaio accende un fiammifero davanti a Sua Cecità. «Non serve», dice lui, «non ci vedo». «Lo so», risponde, «ma ci vedono gli altri». Gli altri vedono chi li ha comandati per tutto questo tempo, e se ne vanno a casa. La bottiglia è aceto. Il fiammifero era il nono.', dice: ['Ha acceso la luce a uno che non ci vede. Dice che è una questione di principio.'] },
    fini: {
      cristallo: 'Il Lampionaio avvicina la fiamma al Cuore di cristallo, e tutta la grotta si riempie di colori. Il Cuore non si era mai visto da fuori. Resta lì a guardarsi, contento, e smette di fare qualunque altra cosa. Lui risale con la bottiglia. È aceto, ma da una certa angolazione è blu.',
      colonia: 'Il Lampionaio spiega ai mille pipistrelli che tra dieci minuti accende. Ne passano nove. Al decimo non c\'è più nessuno: hanno lasciato anche le ciabatte. Risale con la bottiglia, e la lampada non l\'ha nemmeno tirata fuori. È aceto.',
      giudice: 'Il Giudice vuole fare luce sulla faccenda. Il Lampionaio la fa. Si vede che le carte del processo sono tutte bianche, da sempre. Il Giudice si toglie la parrucca e chiede se cercano qualcuno per il turno di notte. La bottiglia è aceto. Per la scala vedremo.',
      fondo: 'Il Lampionaio cala la lanterna nel Fondo con una corda, piano, come si fa coi pozzi. Il Fondo ha sette occhi, e nessuno gli aveva mai lasciato una luce accesa. Li chiude uno alla volta. Lui la lampada la lascia lì. Nella bottiglia c\'è vino. Vino vero. Per una volta fa tardi, e non gli importa.',
      pozzo: 'Il Lampionaio si affaccia e chiede a Quello del Pozzo se gli serve una luce per la notte. Nessuno gliel\'aveva mai chiesto. La vuole gialla, piccola, e che faccia un po\' di fumo. Si addormenta subito. La bottiglia è aceto. Il pozzo adesso di sera si trova.',
      campanona: 'Il Lampionaio spegne le luci del Campanile, una per piano, e dice «buonanotte» a ogni pianerottolo. In cima la Campanona sbadiglia. Uno sbadiglio di bronzo, si è sentito fino al mare. Scende duecento gradini. Li ha segnalati tutti. È aceto.',
      orologio: 'Il Lampionaio e l\'Orologio si conoscono: hanno lo stesso turno da trecento anni. «Vai a casa», gli dice, «finisco io». L\'Orologio si ferma alle sei. Lui aspetta che siano davvero le sei, per correttezza, e scende con la bottiglia. È aceto.',
      temporale: 'Il Temporale fa un lampo. Il Lampionaio guarda l\'ora e segna su un foglio: «Una luce, gradinata nord, non richiesta». Al quinto lampo il conto è di sessanta monete. Il Temporale non le ha. Se ne va senza tuonare. La bottiglia è aceto, con ricevuta.',
      ostesotto: 'L\'Oste di Sotto gli mette in conto la luce. Il Lampionaio gli spiega che la luce la fa lui. Allora l\'Oste gli mette in conto il buio. Lui prende la scala, sale, svita l\'unica lampadina dell\'Inferno e se la mette in tasca. Risale dodici piani. È aceto. La lampadina funziona.',
      pressa: 'Il Lampionaio infila la scala sotto la Pressa. La Pressa scende e la scala regge: è di quelle di una volta. Restano così tutta la notte. Alle sei la Pressa ammette che la scala è fatta bene. Risale dodici piani a piedi. La bottiglia è aceto. La scala era la migliore delle due.',
      senzafondo: 'Il Lampionaio guarda nella Botte Senza Fondo e accende un cerino, per capire. Il cerino cade. Cade ancora. Tre giorni dopo si vede un puntino, e il puntino è una via, e la via è accesa. La Botte non sapeva di portare da qualche parte. La bottiglia è aceto. Era un bel cerino.',
      buttafuori: 'Il Buttafuori lo fa passare senza guardare la lista: chi porta la luce entra dal retro. Dentro è tutto acceso, dappertutto, giorno e notte. Il Lampionaio resta sulla porta col cappello in mano. Qui per lui non c\'è lavoro. Riscende. La bottiglia è aceto. Fuori, per fortuna, è buio.',
      coro: 'Il Lampionaio aspetta che il Coro finisca la nota, poi spegne le candele del leggio. Senza spartito i tre si accorgono che la sapevano a memoria, e che era una ninna nanna. Funziona anche su di loro. Riscende in punta di piedi. È aceto.',
      lampadina: 'Il Lampionaio guarda la Luce in Fondo come si guarda un lavoro fatto male. «Troppi watt», dice. Sale sulla scala, le dà un quarto di giro, e lei diventa gialla, bassa, giusta. Adesso ci si può anche leggere. Riscende con la bottiglia. È aceto. Quella, la viene a spegnere lui ogni mattina.',
    },
    libera: { fig: 'lampionaio', t: 'Via illuminata', p: 'La Falena scoppia come un cuscino. Dalla polvere escono undici luci, che tornano ognuna al suo lampione, un po\' stordite. Il signore scende dalla scala, le conta e le saluta per nome. Poi vede te, fermo in mezzo alla strada.', b: 'Attento, lì c\'è un gradino.', n: 'Il Lampionaio ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lui.', ok: 'Guarda il gradino', fx: 'lume', premio: ['Dalla sua cintura', '«Prendi. Se fa fumo è normale. Se non fa fumo, corri.»'] },
  },
};
export const GLOSSARIO_L = {
  acceso: ['Alla luce', 'Prende più danni da tutti, finché non va in ombra.'],
  ombra: ['In ombra', 'Tira a caso: il suo prossimo attacco fa molti meno danni.'],
};
