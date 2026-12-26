// Gli incontri che spostano le porte: qui quello che scegli lo ricorda qualcuno, sotto o sopra.
// ago: [porta rossa, porta bianca], in punti. car: solo per chi ha quel punto forte.
import { quale } from './forme.js';
import { caso, uno } from './caso.js';
import { ELITE } from './nemici.js';
import { luogo } from './luoghi.js';
import { male, curati, cresci } from './doti.js';
import { aggiungiExp } from './livelli.js';

export const INCONTRI = {
  mendicante: { n: 'Uno col cappello in mano', porte: 1, t: 'Seduto per terra, il cappello davanti. Dentro ci sono due monete e una mosca. «Non chiedo niente», dice. «Però se cade qualcosa, il cappello è lì.»',
    s: [
      { n: 'Fai cadere 15 monete', ago: [0, 14], puo: P => P.oro >= 15, fa(P) { P.oro -= 15; return { s: '«Le è caduto qualcosa», ti dice. «Lo so», rispondi. Restate zitti un attimo tutti e due, ed è un bel silenzio.' }; } },
      { n: 'Dagli metà di quello che hai', e: P => `${Math.floor(P.oro / 2)} monete. Lui ricambia come può`, ago: [0, 26], puo: P => P.oro >= 50, fa(P) { P.oro -= Math.floor(P.oro / 2); return { s: 'Conta le monete due volte, poi si toglie qualcosa dal collo. «Questo non lo vendevo neanche a morire. Infatti.»', premio: { t: 'cimelio' } }; } },
      { n: 'Prendi il cappello', e: '30 monete, più la mosca', ago: [16, -10], fa(P) { P.oro += 30; return { s: 'Sotto le due monete ce n\'erano altre 28. Lui non dice niente. È il tipo di niente che ti resta addosso.' }; } },
      { car: 'car', n: 'Siediti e chiedi l\'elemosina con lui', e: 'In due rende di più: 40 monete a testa', ago: [0, 12], fa(P) { P.oro += 40; return { s: 'Dieci minuti, una canzone a due voci, e passa gente che non dovrebbe esserci. 40 monete a testa. «Socio», ti chiama.' }; } },
      { car: 'sag', n: 'Guarda le sue scarpe', e: 'Sono nuove. Forse non è un mendicante', ago: [0, 10], fa: () => ({ s: 'Sorride. «Finalmente uno che guarda in basso.» Si alza, si spolvera, e ti lascia scegliere dal cappotto. Poi non c\'è più. Le scarpe non facevano rumore.', premio: { t: 'cimelio' } }) },
      { n: 'Passa oltre', fa: () => ({ s: '«Buona discesa», dice. Senza cattiveria. È peggio.' }) },
    ] },
  ferito: { n: 'Uno che non ce la fa', porte: 1, t: 'Appoggiato a una botte, la testa fasciata male, una mano sulla pancia. È sceso prima di te. «Vai, vai», dice. «Io intanto riposo.» Non sta riposando.',
    s: [
      { n: 'Dagli un sorso dalla fiaschetta', e: 'Tu ne hai uno in meno. Lui si rimette in piedi e ti dà la mappa', ago: [0, 18], puo: P => P.fiasca.n > 0, fa(P) { P.fiasca.n--; P.mappa.visto.fill(1); return { s: 'Tossisce, ride, tossisce. «È aceto.» «È quello che c\'è.» Si alza e, prima di risalire, ti segna tutta la mappa del piano.' }; } },
      { n: 'Dagli un po\' della tua vita', e: P => `Ti costa ${Math.min(P.hp - 1, Math.ceil(P.hpMax * 0.15))} punti vita, e lo porti fino alle scale`, ago: [0, 22], puo: P => P.hp > P.hpMax * 0.2, fa(P) { const v = male(P, Math.ceil(P.hpMax * 0.15)); return { s: `Te lo carichi in spalla per un pezzo. Pesa più di quanto sembrava. Ti costa ${v} punti vita. Lui, in cima alle scale, si volta a guardarti come si guarda una cosa rara.` }; } },
      { n: 'Frugagli nelle tasche', e: '34 monete. Tanto a lui non servono, dici', ago: [18, -12], fa(P) { P.oro += 34; return { s: '34 monete e la foto di qualcuno. Lui ti lascia fare: ti guarda le mani, non la faccia.' }; } },
      { car: 'cos', n: 'Dagli del tuo sangue', e: 'Ne hai da vendere. Non ti costa quasi niente, e lui paga', ago: [0, 20], fa(P) { male(P, 3); P.oro += 30; return { s: 'Un tubicino, un po\' di pazienza. Lui riprende colore, tu perdi 3 punti vita e nemmeno li cerchi. Insiste per lasciarti 30 monete.' }; } },
      { car: 'int', n: 'Rifagli la fasciatura', e: 'Era al contrario. Migliora lui, impari qualcosa tu: vita massima +6', ago: [0, 18], fa(P) { cresci(P, 6); return { s: 'Chi l\'aveva fasciato gli aveva coperto l\'occhio buono. Cinque minuti ed è in piedi. Quello che avanza di garza te lo tieni: vita massima +6.' }; } },
      { n: 'Lasciagli una candela', fa: () => ({ s: 'Non è molto. Ma si vede fino alla curva.' }) },
    ] },
  gabbia: { n: 'La gabbia', porte: 1, t: 'Appesa a una catena, gira piano su sé stessa. Dentro c\'è un ometto vestito di verde, con le mani sulle sbarre. «Sono innocente», dice. Poi ci pensa. «Di questo, almeno.»',
    s: [
      { n: 'Paga il lucchetto', e: '25 monete, nella fessura', ago: [0, 18], puo: P => P.oro >= 25, fa(P) { P.oro -= 25; const n = curati(P, P.hpMax * 0.2); return { s: `Clic. L'ometto scende, ti abbraccia le ginocchia e ti canta una cosa che fa bene. Recuperi ${n} punti vita. Poi corre via, dalla parte giusta.` }; } },
      { n: 'Rompi la catena', e: 'Fa un rumore terribile: arriva chi lo teneva lì. Un nemico duro, con un cimelio in palio', ago: [0, 26], fa: (P, R) => ({ s: 'La gabbia cade, si apre, l\'ometto rotola fuori. «Grazie! Ah, dietro di te.»', scontro: { ids: uno(R, ELITE[luogo(P)]).slice(), tipo: 'elite', premio: { t: 'cimelio' } } }) },
      { n: 'Vendilo a chi passa', e: '55 monete. Passa sempre qualcuno', ago: [24, -14], fa(P) { P.oro += 55; return { s: 'Una mano con troppe dita paga 55 monete senza trattare e se lo porta via, gabbia compresa. L\'ometto non urla. Prende nota.' }; } },
      { car: 'for', n: 'Allarga le sbarre', e: 'A mani nude, senza rumore', ago: [0, 22], fa: (P, R) => ({ s: 'Il ferro fa un verso come di chi si offende. L\'ometto passa, ti tasta il braccio, fischia. Da una tasca verde ti dà quello che aveva nascosto a tutti.', premio: { t: 'spirito', sp: quale(P, R), extra: 2 } }) },
      { car: 'des', n: 'Scassina il lucchetto', e: 'Una forcina, dodici secondi', ago: [0, 20], fa: () => ({ s: 'Clic. «Dodici secondi», dice lui. «Io ci provo da otto mesi.» Ti regala l\'unica cosa che non gli avevano trovato addosso.', premio: { t: 'cimelio' } }) },
      { n: 'Dagli una spinta e lasciala girare', fa: () => ({ s: '«Oh», dice lui. «Così si vede tutto.» Almeno quello.' }) },
    ] },
  debiti: { n: 'Il libro dei debiti', porte: 1, t: 'Un leggio, una candela, una penna già intinta. A sinistra ci sono i nomi di chi deve qualcosa. A destra, quanto. Alla fine della pagina c\'è una riga vuota.',
    s: [
      { n: 'Firma', e: 'Subito 70 monete. Qualcuno, sotto, si sfrega le mani', ago: [26, -8], fa(P) { P.oro += 70; return { s: 'La penna scrive da sola le ultime due lettere. Dal leggio scivolano 70 monete, ancora calde.' }; } },
      { n: 'Paga il debito di uno a caso', e: '30 monete per uno che non saprai mai chi è', ago: [0, 20], puo: P => P.oro >= 30, fa(P) { P.oro -= 30; return { s: 'Un nome si cancella da solo. Da qualche parte, uno che non conosci stanotte dorme.' }; } },
      { n: 'Strappa la pagina', e: 'Tutti liberi. Brucia: 12% della vita', ago: [10, 14], fa(P) { const v = male(P, Math.ceil(P.hpMax * 0.12)); return { s: `La carta urla, ed è una cosa che la carta non dovrebbe fare. Perdi ${v} punti vita. Sotto si arrabbiano, sopra ridono: hai spostato qualcosa da tutte e due le parti.` }; } },
      { car: 'int', n: 'Controlla gli interessi', e: 'Sono calcolati male, e a questo punto ti devono 60 monete', ago: [8, 0], fa(P) { P.oro += 60; return { s: 'Interessi sugli interessi degli interessi. Ma hanno arrotondato per difetto. Correggi in rosso, e il leggio, umiliato, paga: 60 monete.' }; } },
      { car: 'car', n: 'Firma con uno scarabocchio', e: '70 monete, e nessuno saprà mai di chi era', ago: [6, 0], fa(P) { P.oro += 70; return { s: 'Sembra una firma. Sembra anche un cavallo. Il libro ci pensa, decide che è una firma, e sgancia 70 monete.' }; } },
      { n: 'Chiudilo piano', fa: () => ({ s: 'La candela si spegne da sola. Per oggi basta.' }) },
    ] },
  coro: { n: 'Piedi dal soffitto', porte: 1, t: 'Una nuvola piccola, incastrata fra le travi. Ne escono sei piedi nudi e una canzone: tre voci, tre canzoni diverse. Qualcuno, lassù, ha bevuto la parte degli angeli.',
    s: [
      { n: 'Applaudi', e: 'Anche se non se lo meritano', ago: [0, 10], fa(P) { const n = curati(P, 12); return { s: `«Grazie! Grazie!» Un piede fa l'inchino. Ti piove addosso un po' di vino buonissimo: recuperi ${n} punti vita.` }; } },
      { n: 'Offri da bere', e: 'Un sorso dalla fiaschetta. Loro contraccambiano: vita massima +7', ago: [0, 20], puo: P => P.fiasca.n > 0, fa(P) { P.fiasca.n--; cresci(P, 7); return { s: 'Una mano scende, prende, risale. Silenzio. «Ma è ACETO!» Risate. Ti lanciano giù il fondo della loro: vita massima +7.' }; } },
      { n: 'Fai il solletico a un piede', e: 'Cade qualcosa di sicuro', ago: [12, -14], fa: () => ({ s: 'Un urlo in do maggiore. Sei piedi scalciano, la nuvola sbatte contro la trave, e da una tasca celeste cade una cosa che non era per te.', premio: { t: 'cimelio' } }) },
      { car: 'car', n: 'Canta con loro', e: 'Li metti d\'accordo: recuperi metà della vita', ago: [0, 18], fa(P) { const n = curati(P, P.hpMax * 0.5); return { s: `Attacchi tu, loro ti vengono dietro. Per tre minuti buoni sembra un coro vero. Recuperi ${n} punti vita, e da sopra qualcuno tira su col naso.` }; } },
      { car: 'sag', n: 'Digli che ore sono', e: 'Erano di turno', ago: [0, 24], fa: (P, R) => ({ s: '«COSA?» Sei piedi spariscono nella nuvola. Si sente correre, poi una voce: «Non dirlo a nessuno!» E per essere sicuri, ti lasciano un regalo.', premio: { t: 'spirito', sp: quale(P, R), extra: 3 } }) },
      { n: 'Lasciali cantare', fa: () => ({ s: 'Ti segue fino in fondo al corridoio. Alla terza strofa quasi ci prendi gusto.' }) },
    ] },
  resa: { n: 'Qualcuno si arrende', mai: 1, t: 'L\'ultimo rimasto molla tutto per terra e alza una tovaglia su un bastone. È bianca, più o meno. «Io qui ci lavoro e basta», dice.',
    s: [
      { n: 'Lascialo andare', ago: [0, 14], fa: () => ({ s: 'Fa tre passi, si gira, controlla che sia vero. Poi corre. La tovaglia la lascia a te.' }) },
      { n: 'Fatti dare le monete, poi lascialo andare', e: '16 monete', ago: [0, 3], fa(P) { P.oro += 16; return { s: '«Giusto», dice svuotandosi le tasche. 16 monete e una ricevuta. Ti fa firmare.' }; } },
      { n: 'Finiscilo', e: '12 EXP e quello che ha addosso: 10 monete', ago: [15, -10], fa(P) { P.oro += 10; aggiungiExp(P, 12); return { s: 'La bandiera cade per ultima. Da qualche parte, più in basso, qualcuno sorride e fa un segno su un registro.' }; } },
      { car: 'car', n: 'Offrigli un lavoro', e: 'Racconta in giro che sei uno perbene: scopri la mappa', ago: [0, 18], fa(P) { P.mappa.visto.fill(1); return { s: '«Pagato?» «No.» «Mi sembrava.» Però accetta: ti segna sulla mappa tutto quello che sa del piano, e va a cercarsi una giacca.' }; } },
      { car: 'for', n: 'Fagli portare lo zaino per un po\'', e: 'Tu intanto riposi: recuperi 18 punti vita', ago: [0, 10], fa(P) { const n = curati(P, 18); return { s: `Due corridoi, senza fiatare. Alle scale glielo riprendi con una mano, lui ci stava morendo sotto. Recuperi ${n} punti vita.` }; } },
    ] },
};
