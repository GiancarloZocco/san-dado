// La Sarta: tutte le parole. Voci, incontri, finali, e la macchina che la teneva al lavoro.

// ================= CHI LA TENEVA AL LAVORO =================
const posto = b => b.nVivi() < 3, meta = (b, e) => (e.m.fase || 1) > 1;
const alt = (e, ...v) => { e.m.n = ((e.m.n ?? -1) + 1) % v.length; return v[e.m.n]; }; // una mossa dopo l'altra
const fasi = (e, b, due, tre, poi) => { const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3; if (f === (e.m.fase || 1)) return ''; e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? due[0] : tre[0], d: f === 2 ? due[1] : tre[1] }); return poi; };
export const NEMICI_S = {
  cucitrice: { n: 'La Macchina per cucire', z: 1, elite: 1, centro: 1, cresce: [[0.72, 0.95, 1.5], [0.92, 0.95, 1.18]], hp: [164, 164], d: 'Lavora da sola da quarant\'anni. Il pedale lo premono i topi, a turni.',
    mosse: {
      dritto: { n: 'Punto dritto', t: 'att', d: 4, x: 4 },
      pedale: { n: 'Schiaccia il pedale', t: 'att', d: 15 },
      zigzag: { n: 'Zig zag', t: 'mal', d: 8, fx(b) { b.prendi('crepa', 1); } },
      imbastisce: { n: 'Ti imbastisce', t: 'mal', d: 7, fx(b) { b.prendi('debole', 1); } },
      spille: { n: 'Rovescia il puntaspilli', t: 'evo', g: 8, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('spilletto'); } },
      infila: { n: 'Infila l\'ago grosso', t: 'car', g: 9 },
      cuce: { n: 'Cuce tutto insieme', t: 'att', d: 34 },
      riavvolge: { n: 'Riavvolge il filo', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.crepa = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'infila') e.m.ult = '-'; },
    scegli(b, e) {
      const f = fasi(e, b, ['«TACTACTAC.»', 'Ha cambiato velocità. Adesso cuce anche l\'aria.'], ['«TACTACTACTACTAC.»', 'Fuma. Odora di olio e di domenica.'], 'riavvolge'); if (f) return f;
      if (e.m.ult === 'infila') return 'cuce'; const q = e.m.fase || 1;
      return q === 1 ? alt(e, 'pedale', 'dritto', 'zigzag', 'imbastisce') : q === 2 ? alt(e, 'spille', 'dritto', 'infila', 'zigzag', 'pedale') : alt(e, 'infila', 'dritto', 'imbastisce', 'pedale', 'spille');
    } },
  spilletto: { n: 'Un puntaspilli', z: 1, piccolo: 1, hp: [14, 17], d: 'Un pomodoro di stoffa con quaranta spilli. Ti vuole abbracciare.',
    mosse: { punge: { n: 'Ti abbraccia', t: 'att', d: 3, x: 2 }, gonfia: { n: 'Si gonfia', t: 'pot', fx(b, e) { e.guardia += 7; b.evento({ t: 'guardiaN', i: b.foes.indexOf(e), n: 7, tot: e.guardia }); } } }, scegli: (b, e) => e.m.ult === 'punge' && b.caso() < 0.4 ? 'gonfia' : 'punge' },
};
export const FORTI_S = { cucitrice: ['Cucitura eterna', 23, 'crepa', 2], spilletto: ['Quaranta spilli', 11] };
export const SCELTE_S = { cucitrice: ['dritto', 'pedale', 'zigzag', 'imbastisce', ['spille', posto], ['infila', meta]], spilletto: 'punge gonfia' };
export const GUSTI_S = { tarme: 'ratto topo ghiro nottola', tappo: 'cucitrice', bulloni: 'cucitrice', riccio: 'spilletto' };
export const INDOLI_S = { sciame: 'cucitrice', scudo: 'spilletto' };
export const PEZZI_S = {
  cucitrice: { n: 'Ago della Macchina', t: 'La prima Tecnica di ogni turno fa altri due punti: 5 danni l\'uno, che crescono con l\'arma.', h: { dopoAzione(b, v, a, i) { if (a === 'tecnica' && !b.fine && !b.inEco && !b.f.puntiM) { b.f.puntiM = 1; for (let k = 0; k < 2 && !b.fine; k++) b.colpisci(b.foes[i]?.hp > 0 ? i : b.ok(i), b.a(5), { f: 'dono' }); } } } },
};

// ================= GLI INCONTRI =================
const riposa = (P, q) => { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * q)); P.hp += n; return n; };
export const EVENTI_S = {
  macchina: { n: 'Qualcuno cuce', mai: 1, t: 'Tac tac tac. In una stanza piena di stoffe, una signora con gli spilli tra i capelli cuce senza alzare gli occhi. Non può: la manica è rimasta sotto l\'ago, e la macchina non si ferma da quarant\'anni. Ti guarda di sbieco, ti misura con l\'occhio. «Tu sei già cambiato, da quando sei sceso», dice. «Si vede dalle spalle. Quello che hai addosso non ti sta più.»',
    s: [
      { n: 'Stacca la spina', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'Cerchi la spina. Non c\'è mai stata una spina. La macchina si volta verso di te, con calma, e il pedale scende da solo. «Era quello che temevo», dice la signora. «Adesso vuole fare un orlo a te.»', scontro: { ids: ['cucitrice'], tipo: 'elite', premio: { t: 'libera', chi: 'sarta' }, scena: 'stoffe' } }) },
      { n: 'Torno più tardi', fa: () => ({ s: '«Vai, vai», dice la signora. «Io da qui non mi muovo.»', resta: 1 }) },
    ] },
  sartoria: { n: 'La tua sartoria', solo: 'sarta', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Di nuovo la sartoria. Il manichino si è spostato. Fai finta di non averlo visto.' : 'Uno specchio a tre ante, un manichino senza testa, metri di stoffa che non ricordi di aver comprato. Sul tavolo c\'è un biglietto: «Per venerdì». Non dice quale.',
    s: [
      { n: 'Fruga nella merceria', e: 'Scegli una cosa tua: resta per tutta la discesa', fa: () => ({ s: 'Tre cose che cercavi da mesi. Erano tutte dove avevi guardato.', premio: { t: 'costume' } }) },
      { n: 'Fai arrotare i ferri', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'L\'arrotino passa di qui ogni sette anni. È il tuo giorno fortunato, o il suo.', premio: { t: 'modifica' } }) },
      { n: 'Riposa sulle stoffe', e: 'Recuperi metà della vita', fa: P => ({ s: `Ti svegli con una manica cucita al cuscino. Recuperi ${riposa(P, 0.5)} punti vita.` }) },
    ] },
};
export const SBLOCCHI_S = {
  sarta: { ev: 'macchina', quando: P => P.piano >= 3 && (P.forme || []).length > 0, avviso: 'Tac tac tac. Da qualche parte, dietro un muro, qualcuno sta cucendo.' },
};

// ================= LE VOCI =================
export const VOCI_S = {
  sarta: {
    numero: 'Prova',
    osteria: ['«Stai fermo, che ti prendo le misure.»', '«Chi te l\'ha fatto, quell\'orlo? Un nemico?»', '«Con due punti si aggiusta tutto. Con tre, si vede.»', '«Non sei ingrassato. Si è ristretta la discesa.»', '«Il nero sta bene su tutto. Anche sulle macchie.»', '«Per venerdì è pronto. Non ho detto quale venerdì.»'],
    indizi: ['Certe notti, da sotto, si sente una macchina per cucire. Io la mia l\'ho venduta nel settanta.', 'Uno è tornato su mezzo diavolo, e aveva i pantaloni con l\'orlo perfetto. Dice che laggiù c\'è una che apre solo a chi è cambiato.', 'Mi manca un grembiule. È sceso da solo. Ha detto che andava a farsi stringere.'],
    persa: ['È tornata su in sottoveste. Ha chiesto un filo, e basta.', 'Le si è scucito tutto al momento sbagliato. Lei dice che era il momento, a essere tagliato male.', 'Ha perso un bottone. Per lei è peggio che perdere.'],
    vinta: ['Ha battuto il Re Feccia e gli ha pure aggiustato il mantello. Dice che non poteva guardarlo.', 'Ha vinto con un vestito fatto di stracci. Adesso ne vogliono tutti uno uguale.'],
    spiriti: { brace: 'Attenta al ferro da stiro. Cioè, a me.', muffa: 'Quella stoffa verde non l\'hai comprata: sono io.', brina: 'Ti serve un cappotto. Te lo dico io che me ne intendo.', bottaio: 'Io cucio il legno, tu la stoffa. È lo stesso mestiere, ma il mio galleggia.', sete: 'Non c\'è niente di più comodo di un mantello nero. Fidati di me, dal tramonto in poi.', lampo: 'La cerniera l\'ho inventata io. Zac.', eco: 'Un punto... un punto... un punto...', topo: 'Il pedale lo premevamo noi, eh. A turni. Mai visto uno stipendio.' },
    cade: ['Scucita', 'Il filo è finito. Proprio adesso.'],
    fine: ['Orlo da rifare', p => `Al piano −${p} le è scappato un punto, e dietro quello tutti gli altri. Domani ricomincia, da capo e da collo.`],
    trionfo: 'La Sarta guarda il mantello del Re Feccia, sospira, e gli fa cenno di alzare le braccia. Lui le alza. Con un filo solo gliele cuce alle maniche, alla corona, alla sedia. «Fermo così», dice, e se ne va. Risale nove piani con la bottiglia. È aceto. Va benissimo per fissare i colori.',
    grotte: { fine: 'Sua Cecità chiede di che colore è il vestito. La Sarta glielo mette in mano: lui passa le dita su ogni toppa, piano, e riconosce tutti quelli che ha perso. Poi piega il bastone e si siede. Lei risale nove piani al buio con la bottiglia. È aceto. Una toppa l\'ha lasciata a lui.', dice: ['Ha fatto vedere un vestito a uno che non ci vede. È l\'unico che l\'ha guardato davvero.'] },
    fini: {
      cristallo: 'La Sarta prova a cucire il Cuore di cristallo. L\'ago si spezza. Ne prende un altro. Al settimo ago il Cuore si commuove: nessuno aveva mai provato ad aggiustarlo. Si scheggia da solo in tanti bottoni. La bottiglia è aceto. I bottoni sono magnifici.',
      colonia: 'Mille pipistrelli, mille paia d\'ali bucate. La Sarta tira fuori il filo. Ci mette tre giorni. Quando ha finito volano via in fila, molto eleganti, e si dimenticano di essere una cosa sola. La bottiglia è aceto. Due le hanno lasciato la mancia.',
      giudice: 'Il Giudice alza il martello, e dalla manica della toga si vede il gomito. La Sarta non dice niente. Guarda il gomito. Il Giudice abbassa il martello. «Udienza rinviata», mormora, «a quando è pronta». La bottiglia è aceto. La toga, per venerdì.',
      fondo: 'La Sarta cala il metro nel Fondo per prendergli le misure. Il metro finisce. Ne cuce un altro, e un altro, e intanto gli racconta di quando ha imparato. Alla fine il Fondo ha una misura, come tutti, e può chiudersi. Nella bottiglia c\'è vino. Vino vero. Non ne versa neanche una goccia sul vestito.',
      pozzo: 'Quello del Pozzo ha freddo da sempre, e non lo dice a nessuno. La Sarta se ne accorge da come tiene le spalle. Gli cuce un cappotto con le monete al posto dei bottoni. Lui se lo abbottona e va a fare un giro. La bottiglia è aceto. Il pozzo, finalmente, è libero.',
      campanona: 'La Sarta fascia la Campanona con quaranta metri di velluto. Un dong. Mezzo dong. Un «mh». Scende duecento gradini con la bottiglia, in un silenzio foderato. È aceto. La Campanona ci dorme ancora dentro.',
      orologio: 'All\'Orologio la Sarta dice: «È pronto per venerdì». L\'Orologio cerca venerdì. Gira tutte le lancette, avanti e indietro, e non lo trova. Si ferma a pensarci. Lei scende con la bottiglia. È aceto, di giovedì.',
      temporale: 'La Sarta prende le nuvole una per una e le cuce insieme, con il punto largo. Viene una coperta. Il Temporale, sotto la coperta, borbotta un po\' e si addormenta. Lei scende duecento gradini all\'asciutto. La bottiglia è aceto. La coperta, ogni tanto, russa.',
      ostesotto: 'L\'Oste di Sotto le mostra il conto: è lungo sei metri. La Sarta lo misura, annuisce, e ci fa un vestito. Ci sta giusto. Adesso il conto ce l\'ha addosso lei, e nessuno può più chiederle di pagarlo due volte. La bottiglia è aceto. Il vestito le sta d\'incanto.',
      pressa: 'La Sarta conosce le presse: sono ferri da stiro che si sono montati la testa. Le mette sotto una camicia. La Pressa scende, piano, e la stira benissimo. Poi un\'altra. Poi un\'altra. È felice. Lei risale con la bottiglia. È aceto. La piega è perfetta.',
      senzafondo: 'La Botte Senza Fondo non ha bisogno di vino, dice la Sarta. Ha bisogno di un fondo. Taglia un tondo di tela, lo cuce tutto intorno con il filo doppio, e lo prova: tiene. La Botte non ha più niente da chiedere. La bottiglia è aceto. Finalmente resta dentro.',
      buttafuori: 'Il Buttafuori dice che così vestita non si entra. La Sarta lo guarda: ha la giacca di due taglie in meno e un bottone che chiede aiuto. «Siediti», gli dice. Dopo un\'ora la porta è aperta, e lui si specchia. La bottiglia è aceto. Dentro erano tutti in bianco: che noia.',
      coro: 'Il Coro ha tre tuniche e una è più corta. Settecento anni che stonano, ed era l\'orlo: quello in mezzo si vergognava. La Sarta lo allunga con due punti. La nota che esce è così giusta che smettono, per non rovinarla. La bottiglia è aceto. Applausi.',
      lampadina: 'Alla Luce la Sarta cuce un paralume. Con le frange. La Luce si guarda intorno, e per la prima volta la stanza le sembra una casa. Si abbassa da sola, fino a sera. Lei riscende con la bottiglia. È aceto. Le frange sono state un\'idea della Luce.',
    },
    libera: { fig: 'sarta', t: 'Ultimo punto', p: 'La Macchina fa «tac», poi più niente. Dal pedale scendono quattro topi, si stirano la schiena e se ne vanno senza salutare. La signora sfila la manica da sotto l\'ago, la guarda controluce e ci mette una toppa. Poi una anche a te.', b: 'Stai fermo, che ti prendo le misure.', n: 'La Sarta ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lei.', ok: 'Alza le braccia', fx: 'forbici', premio: ['Dal suo cestino', '«Tieni. Era avanzata.»'] },
  },
};
export const GLOSSARIO_S = {
  toppar: ['Toppa rossa', 'La cuce il Colpo. Quando la Sarta strappa il vestito, fa danni in più.'],
  toppav: ['Toppa verde', 'La cuce la Mancina. Quando la Sarta strappa il vestito, dà Guardia.'],
  toppab: ['Toppa blu', 'La cuce l\'Incanto. Quando la Sarta strappa il vestito, tutti i nemici prendono Debole.'],
  toppao: ['Toppa d\'oro', 'La cuce la Tecnica, se non strappa il vestito. Vale come tutte le altre insieme, e cura.'],
};
