// La Custode delle Chiavi: tutte le parole. Voci, incontri, finali, e il Portone che non la faceva più entrare.

// ================= CHI LA TENEVA FUORI =================
const posto = b => b.nVivi() < 3, meta = (b, e) => (e.m.fase || 1) > 1;
const alt = (e, ...v) => { e.m.n = ((e.m.n ?? -1) + 1) % v.length; return v[e.m.n]; }; // una mossa dopo l'altra
const fasi = (e, b, due, tre, poi) => { const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3; if (f === (e.m.fase || 1)) return ''; e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? due[0] : tre[0], d: f === 2 ? due[1] : tre[1] }); return poi; };
export const NEMICI_Q = {
  portone: { n: 'Il Portone', z: 1, elite: 1, centro: 1, cresce: [[0.78, 1.05, 1.55], [0.95, 1.0, 1.2]], hp: [172, 172], d: 'Quercia massiccia, ferro battuto, nessun rimorso. Si è chiuso da solo nel 1974, da dentro.',
    mosse: {
      sbatte: { n: 'Ti sbatte in faccia', t: 'att', d: 15 },
      spiffero: { n: 'Spiffero gelido', t: 'att', d: 4, x: 4 },
      cigola: { n: 'Cigola', t: 'mal', d: 7, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } },
      dita: { n: 'Ti chiude dentro le dita', t: 'mal', d: 9, fx(b) { b.prendi('appiccico', 1); } },
      sputa: { n: 'Sputa le chiavi sbagliate', t: 'evo', g: 8, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('chiavina'); } },
      scatta: { n: 'Scatta la serratura', t: 'car', g: 10 },
      crolla: { n: 'Esce dai cardini', t: 'att', d: 34 },
      gonfia: { n: 'Si gonfia per l\'umidità', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.crepa = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'scatta') e.m.ult = '-'; },
    scegli(b, e) {
      const f = fasi(e, b, ['Adesso è offeso', 'Dallo spioncino esce un occhio. Ti guarda le scarpe.'], ['Balla sui cardini', 'Uno è già saltato. L\'altro ci sta pensando.'], 'gonfia'); if (f) return f;
      if (e.m.ult === 'scatta') return 'crolla'; const q = e.m.fase || 1;
      return q === 1 ? alt(e, 'sbatte', 'spiffero', 'cigola', 'dita') : q === 2 ? alt(e, 'sputa', 'spiffero', 'scatta', 'cigola', 'sbatte') : alt(e, 'scatta', 'spiffero', 'dita', 'sputa');
    } },
  chiavina: { n: 'Una chiave sbagliata', z: 1, piccolo: 1, hp: [13, 16], d: 'Le ha provate tutte. Non era lei nemmeno stavolta, e se l\'è presa.',
    mosse: { gratta: { n: 'Gratta dove capita', t: 'att', d: 6 }, incastra: { n: 'Si incastra', t: 'dif', g: 6 } }, scegli: (b, e) => e.m.ult === 'gratta' && b.caso() < 0.45 ? 'incastra' : 'gratta' },
};
export const FORTI_Q = { portone: ['Chiuso per sempre', 23, 'debole', 1], chiavina: ['Tutti i denti', 11] };
export const SCELTE_Q = { portone: ['sbatte', 'spiffero', 'cigola', 'dita', ['sputa', posto], ['scatta', meta]], chiavina: 'gratta incastra' };
export const GUSTI_Q = { lucchetto: 'portone', duro: 'portone', passi: 'chiavina' };
export const INDOLI_Q = { sciame: 'portone chiavina' };
export const PEZZI_Q = {
  portone: { n: 'Cardine del Portone', t: 'La prima volta che un nemico ti ferisce, in ogni turno, si chiude un dito: prende Debole 2.', h: { ferito(b, v, r, g, i) { if (r > 0 && i >= 0 && !b.f.cardine && b.foes[i]?.hp > 0) { b.f.cardine = 1; b.stato(i, 'debole', 2); } } } },
};

// ================= GLI INCONTRI =================
const riposa = (P, q) => { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * q)); P.hp += n; return n; };
export const EVENTI_Q = {
  portachiusa: { n: 'Una porta, e una signora', mai: 1, t: 'In fondo al corridoio c\'è un portone alto tre metri. Davanti, coi piedi sullo zerbino, c\'è una signora con novantuno chiavi al fianco e una nei capelli. «Cinque forzieri», dice senza girarsi. «In una sera sola. Ho sentito le serrature da qui.» Prova una chiave. Non è quella. «Tanto vale che ti renda utile.»',
    s: [
      { n: 'Bussa', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'Toc, toc. Silenzio. Poi lo spioncino si apre, e quello che c\'è dentro non è una stanza. «Lo sapevo», dice la signora. «È permaloso.» Il Portone si stacca dal muro.', scontro: { ids: ['portone'], tipo: 'elite', premio: { t: 'libera', chi: 'custode' }, scena: 'corridoione' } }) },
      { n: 'Ripasso dopo', fa: () => ({ s: '«Sì, sì», dice la signora. «Dicono tutti così.» E infila la settantaduesima.', resta: 1 }) },
    ] },
  portineria: { n: 'La tua portineria', solo: 'custode', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Di nuovo la portineria. Il caffè è ancora caldo. Qualcuno ha chiuso a chiave, e ha lasciato la chiave dentro. Tu.' : 'Un gabbiotto col vetro, la radio bassa e un quadro di ganci. Novantuno ganci, novantuno chiavi, un\'etichetta sola: «varie».',
    s: [
      { n: 'Apri il cassetto', e: 'Scegli una cosa di portineria: resta per tutta la discesa', fa: () => ({ s: 'Tre oggetti smarriti. Uno è tuo. Gli altri due, da stasera, pure.', premio: { t: 'costume' } }) },
      { n: 'Olia e lima', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'Due gocce d\'olio, una passata di lima, un\'occhiataccia. Adesso gira che è un piacere.', premio: { t: 'modifica' } }) },
      { n: 'Chiudi il gabbiotto', e: 'Recuperi metà della vita', fa: P => ({ s: `Giri il cartello, «Torno subito», e metti su i piedi. Non torni subito. Recuperi ${riposa(P, 0.5)} punti vita.` }) },
    ] },
};
export const SBLOCCHI_Q = { custode: { ev: 'portachiusa', quando: P => (P.aperti || 0) >= 5, avviso: 'Da qualche parte tintinna un mazzo di chiavi. Qualcuno ha tenuto il conto dei forzieri.' } };

// ================= LE VOCI =================
export const VOCI_Q = {
  custode: {
    numero: 'Mandata',
    osteria: ['«È chiuso. Anche se è aperto.»', '«Chi ha lasciato la porta così? Così come. Così.»', '«Ne ho novantuno. Una non so di cosa sia. È la mia preferita.»', '«Lei è atteso? No. Allora si accomodi, che facciamo prima.»', '«Io non origlio. È la porta che è sottile.»', '«La cantina ha una chiave sola. E chi credi che la porti?»'],
    indizi: ['C\'era una signora che chiudeva tutto, la sera. Una volta è rimasta chiusa fuori lei. Da allora non se ne parla.', 'I forzieri di laggiù hanno una padrona, o almeno una che tiene il conto. Aprine cinque nella stessa discesa e la senti arrivare.', 'Se di notte senti tintinnare, non sono i bicchieri. I bicchieri non contano ad alta voce.'],
    persa: ['È risalita senza una chiave. Ha detto che manca quella e basta, e poi non ha detto più niente.', 'Ha chiuso la porta in faccia a tutti tranne a uno. Era quello sbagliato.', 'L\'hanno riportata su due ossi, con rispetto. Ha chiesto a tutti e due il documento.'],
    vinta: ['Ha chiuso fuori il Re Feccia. Dal suo castello. Con la sua chiave.', 'È risalita, ha appeso il mazzo al chiodo e ha detto: «Fatto». Il Re sta ancora bussando.'],
    spiriti: { brace: 'I tuoi lucchetti si aprono col calore. Lo dico per te.', muffa: 'Una stanza chiusa è una stanza felice. Grazie di tutto.', brina: 'La serratura gela, la chiave si spezza. Ti ricordi? Che risate.', bottaio: 'Due cardini così non li fanno più. Li faccio io.', sete: 'A me le porte non servono. Però quando le chiudi mi sento importante.', lampo: 'Io entro dalla presa. Quella non la chiudi mai.', eco: 'Chi è?... chi è?... sono io... sono io...', topo: 'Sotto ogni porta ci sono due dita di spazio. Ci conto.', pioggia: 'Il legno si gonfia. Quella porta domani non chiude più.', vento: 'Le porte che sbattono di notte? Sempre io. Scusa per il \'74.' },
    cade: ['Chiusa', 'La chiave è girata dall\'altra parte.'],
    fine: ['Orario di chiusura', p => `Si è fermata al piano −${p}. Ha posato il mazzo per terra e ha controllato che la porta fosse chiusa. Lo era. Era dal lato sbagliato.`],
    trionfo: 'La Custode ascolta il Re Feccia parlare per dieci minuti. Poi esce dalla sala del trono, tira la porta e dà quattro mandate. Il Re è dentro, il regno è fuori, e a guardarlo dal corridoio non sembra più un problema. Risale nove piani con la bottiglia e chiude tutto quello che trova. È aceto. La chiave adesso è la novantaduesima.',
    grotte: { fine: 'Sua Cecità le chiede chi è. Lei gli chiede chi è lui. Sono rimasti così un pezzo, tutti e due abituati a fare la domanda. Alla fine il Re dei Talponi firma il registro dei visitatori, al buio, sul tavolo. La bottiglia è aceto. La firma è bellissima, ma è sulla tovaglia.', dice: ['Ha fatto firmare il registro a uno che non ci vede. Dice che è la procedura.'] },
    fini: {
      cristallo: 'Il Cuore di cristallo si chiude in sé stesso, sfaccettatura dopo sfaccettatura. Lei bussa. Nessuno gli aveva mai bussato: avevano sempre preso il piccone. Si apre da solo, un pochino, il tempo di passarle la bottiglia. È aceto. Prima di andare gli ha lasciato il numero della portineria.',
      colonia: 'Mille pipistrelli, una porta sola. La Custode li fa uscire in fila per due e controlla i nomi. Al settecentesimo si accorge che si chiamano tutti Gino. La fila arriva ancora fino al mare. La bottiglia è aceto. Manca un Gino, e ci sta pensando.',
      giudice: 'Il Giudice ordina di chiudere la porta dell\'aula. La Custode la chiude, e la chiave se la tiene. Il Giudice chiede di riaprirla. Lei chiede un modulo. Il modulo è nell\'altra stanza. La bottiglia è aceto, e l\'udienza è rinviata a quando si apre.',
      fondo: 'Il Fondo ha provato tutte le mosse di tutti. Lei gliele ha chiuse una per una, con calma, e alla fine non gliene è rimasta nessuna. Allora ha fatto l\'unica cosa che non aveva mai fatto: ha chiesto permesso. Lei ha aperto. Nella bottiglia c\'è vino. Vino vero. La chiave che non si sapeva di cosa fosse era di questa porta qui.',
      pozzo: 'Un pozzo è una porta sdraiata, dice la Custode, e questa qui l\'hanno lasciata aperta. Gli mette un coperchio, due cardini, un pomello. Quello del Pozzo prova ad aprirlo dall\'interno: cigola. Gli piace moltissimo. Tutta la notte apre e chiude. La bottiglia è aceto.',
      campanona: 'La Campanona suona, e tutte le porte del paese tremano. La Custode sale duecento gradini e le chiede di abbassare: c\'è gente che ha appena chiuso. Nessuno le aveva mai detto che faceva rumore. Adesso suona piano, col guanto. La bottiglia è aceto. Il portone di sotto era aperto da secoli.',
      orologio: 'L\'Orologio segna l\'ora di chiusura e la Custode chiude. L\'Orologio segna l\'ora di apertura e la Custode guarda fuori, ci pensa, e non apre. È la prima volta che qualcuno non lo ascolta. Si ferma a riflettere. La bottiglia è aceto. Sono le sei e un quarto da allora.',
      temporale: 'Il Temporale spalanca tutte le finestre. La Custode le richiude, una alla volta, dalla prima all\'ultima. Quando arriva in fondo la prima è di nuovo aperta. Va avanti fino a mattina. Vince lei: ha pensato di mettere un gancetto. La bottiglia è aceto.',
      ostesotto: 'L\'Oste di Sotto dice che la cantina è sua. Lei gli chiede la chiave. Lui si tocca le tasche, poi il grembiule, poi le altre tasche. Lei la chiave ce l\'ha in mano dall\'inizio. Risale dodici piani e gli chiude dietro. La bottiglia è aceto. Il conto è rimasto dentro.',
      pressa: 'La Pressa scende. La Custode infila la chiave più brutta del mazzo, quella che non si sa di cosa sia, nella fessura della manovella. Entra. Gira. La Pressa sale, si apre in due e dentro c\'è un divano. Ci si siedono. La bottiglia è aceto. La chiave si è storta, ma con dignità.',
      senzafondo: 'La Botte Senza Fondo non ha una porta, e quindi non si può chiudere: per la Custode è una questione personale. Ci torna con un tappo, un lucchetto e una sedia. Al terzo giorno la Botte si arrende per educazione. La bottiglia è aceto. Il tappo è bellissimo.',
      buttafuori: 'Il Buttafuori le chiede se è in lista. Lei gli chiede chi tiene la lista. «Io», dice lui. «E chi tiene te?», dice lei. Dopo un\'ora di silenzio sono seduti vicini, sulla porta, a guardare male la gente. Riscende con la bottiglia. È aceto. Si scrivono.',
      coro: 'Il Coro canta che le porte del cielo sono aperte. La Custode controlla. Sono aperte davvero, con la corrente che c\'è. Le accosta. Il Coro smette di tremare: era freddo, non era vibrato. La bottiglia è aceto. Adesso sono anche intonati.',
      lampadina: 'La Luce in Fondo è dietro una porta di vetro, e la porta è chiusa. La Custode prova novanta chiavi. La novantunesima è quella che non si sa di cosa sia. Apre, guarda, spegne e richiude: così consuma meno. La bottiglia è aceto. Da stanotte si dorme meglio, dappertutto.',
    },
    libera: { fig: 'custode', t: 'Aperto', p: 'Il Portone cade in avanti tutto d\'un pezzo, con un sospiro. Dietro non c\'è un tesoro: c\'è un gabbiotto col vetro, una radio accesa dal 1974 e un caffè. La signora entra, si siede, spegne la radio. Poi si accorge che sei ancora lì.', b: 'È chiuso. Anche se è aperto.', n: 'La Custode delle Chiavi ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lei.', ok: 'Pulisci i piedi', fx: 'mandata', premio: ['Dalla sua crocchia', '«Questa apre quasi tutto. Quello che non apre, spingi.»'] },
  },
};
export const GLOSSARIO_Q = {
  serra: ['Serratura', 'Giri di chiave che mancano. All\'ultimo, la mossa che sta per fare si chiude.'],
  chiusa: ['Chiuse a chiave', 'Mosse che non può più usare. Quando ci riprova sbatte la testa.'],
};
