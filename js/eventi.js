// Incontri senza combattimento. fa(P, R) cambia la partita e restituisce {s: testo, premio?, scontro?}.
import { quale } from './forme.js';
import { caso, uno, intero } from './caso.js';
import { DONI } from './spiriti.js';
import { ELITE } from './nemici.js';
import { zona } from './partita.js';
import { luogo } from './luoghi.js';
import { CIMELI } from './cimeli.js';
import { PERSONAGGI } from './personaggi.js';
import { INCONTRI } from './incontri.js';
import { SPECIALI, forte, migliore, tenta, sbaglia } from './doti.js';
import { sposta } from './patti.js';
import { REGOLE } from './regole.js';
import { incontri as delCampanile } from './campanile.js';
import { incontriI } from './inferno.js';
import { incontriP } from './paradiso.js';
import { incontriR } from './riapertura.js';
import { EVENTI_K } from './coppia_testi.js';
import { EVENTI_S } from './sarta_testi.js';
import { EVENTI_L } from './lampionaio_testi.js';
import { EVENTI_Q } from './custode_testi.js';

const treSpiriti = P => new Set(P.doni.flatMap(d => DONI[d.id].duo || [DONI[d.id].sp])).size >= 3;
const male = (P, n) => { const v = Math.min(n, P.hp - 1); P.hp -= v; return v; };
const VENA = [18, 26, 34, 42, 60], CROLLO = [0, 18, 34, 48, 60]; // la vena d'oro: quanto rende ogni colpo, e quanto si rischia
export const EVENTI = {
  pozzo: { n: 'Il pozzo che chiede', t: 'Dal fondo del pozzo sale una voce gentile. Chiede monete. Le voci gentili, qua sotto, sono un brutto segno.',
    s: [
      { n: 'Butta 25 monete', e: 'Di solito ricambia con un cimelio', puo: P => P.oro >= 25, fa(P, R) { P.oro -= 25; return caso(R) < 0.75 ? { s: 'Qualcosa risale dal pozzo, bagnato e riconoscente.', premio: { t: 'cimelio' } } : { s: '«Grazie», dice il pozzo. E basta.' }; } },
      { n: 'Sputa dentro', e: 'Monete o uno sputo in faccia', fa(P, R) { if (caso(R) < 0.5) { P.oro += 30; return { s: 'Il pozzo sputa a sua volta: 30 monete. Dovevi solo essere sincero.' }; } const v = male(P, 9); return { s: `Il pozzo sputa più forte di te. Perdi ${v} punti vita.` }; } },
      { n: 'Fai finta di niente', fa: () => ({ s: '«Maleducato», dice il pozzo.' }) },
    ] },
  specchio: { n: 'Lo specchio in prestito', t: 'Il tuo riflesso ha l\'aria più in forma di te. Propone uno scambio.',
    s: [
      { n: 'Dagli 8 di vita massima', e: 'In cambio migliora due doni a caso', puo: P => P.hpMax > 30 && P.doni.some(d => DONI[d.id].v), fa(P, R) { P.hpMax -= 8; P.hp = Math.min(P.hp, P.hpMax); const v = P.doni.filter(d => DONI[d.id].v), a = []; for (let k = 0; k < 2 && v.length; k++) { const i = Math.floor(caso(R) * v.length), d = v.splice(i, 1)[0]; d.l = (d.l || 0) + 1; a.push(DONI[d.id].n); } return { s: `Il riflesso si tiene la tua salute. In cambio migliora: ${a.join(' e ')}.` }; } },
      { n: 'Rompilo', e: '20 monete, ma ti tagli', fa(P, R) { const v = male(P, 5); P.oro += 20; return { s: `Sette anni di sfortuna, ${v} punti vita in meno e 20 monete incastrate nella cornice.` }; } },
      { n: 'Saluta e vai', fa: () => ({ s: 'Il riflesso saluta un attimo dopo di te. Meglio non pensarci.' }) },
    ] },
  tavola: { n: 'Tavola apparecchiata', t: 'Una tavola per uno, ancora calda. Nessuno in vista. Il piatto fuma, il pane è fresco.',
    s: [
      { n: 'Mangia tutto', e: 'Ti cura parecchio, ma può restare sullo stomaco', fa(P, R) { const n = Math.ceil(P.hpMax * 0.45); P.hp = Math.min(P.hpMax, P.hp + n); if (caso(R) < 0.35) { P.hpMax -= 4; P.hp = Math.min(P.hp, P.hpMax); return { s: 'Buonissimo. Però ti resta sullo stomaco: vita massima −4.' }; } return { s: 'Buonissimo. Chiunque cucini qui sotto, merita rispetto.' }; } },
      { n: 'Ruba le posate', e: '28 monete sicure', fa(P) { P.oro += 28; return { s: 'Argento vero: 28 monete.' }; } },
      { n: 'Lascia stare', fa: () => ({ s: 'Dietro di te senti qualcuno sedersi e sospirare di sollievo.' }) },
    ] },
  alambicco: { n: "L'alambicco", t: 'Bolle da solo. Un cartello dice: «Dentro uno, fuori un altro. Niente reclami».',
    s: [
      { n: 'Distilla un dono a caso', e: 'Diventa un altro dono, di qualità migliore', puo: P => P.doni.some(d => (d.r || 0) < 3), fa(P, R) {
        const v = P.doni.filter(d => (d.r || 0) < 3), d = uno(R, v), vecchio = DONI[d.id];
        const pos = Object.values(DONI).filter(x => !x.duo && !x.leg && !P.doni.some(q => q.id === x.id) && P.spiriti.includes(x.sp) && x.sp !== vecchio.sp && (x.slot || '') === (vecchio.slot || '') && (x.slot !== 'incanto' || P.incanto));
        if (!pos.length) return { s: 'Gorgoglia, sbuffa e non cambia niente.' };
        const n = uno(R, pos); d.id = n.id; d.r = Math.min(2, (d.r || 0) + 1); return { s: `${vecchio.n} entra. Esce ${n.n}, di qualità migliore.` };
      } },
      { n: 'Assaggia quello che bolle', e: 'Vita massima o una brutta scottatura', fa(P, R) { if (caso(R) < 0.5) { P.hpMax += 8; P.hp += 8; return { s: 'Scende come fuoco e ti lascia in piedi: vita massima +8.' }; } const v = male(P, 12); return { s: `Era sverniciatore. Perdi ${v} punti vita.` }; } },
      { n: 'Mescola tre spiriti diversi', se: P => P.manca?.includes('zolfo'), e: P => treSpiriti(P) ? 'Il cartello dice di non farlo. In grassetto' : 'Ti servono doni di tre spiriti diversi', puo: P => treSpiriti(P), fa: () => ({ s: 'Un goccio di uno, un goccio dell\'altro, un goccio del terzo. L\'alambicco smette di bollire. Silenzio. Poi il tappo parte, e dietro al tappo esce qualcosa che ha tre colori e nessuna pazienza. Da dentro, una voce: «Io l\'avevo detto, di non farlo!»', scontro: { ids: ['cosa'], tipo: 'elite', premio: { t: 'libera', chi: 'zolfo' }, scena: 'lab' } }) },
      { n: 'Non toccare', fa: () => ({ s: 'Saggio. L\'alambicco sembra deluso.' }) },
    ] },
  cassa: { n: 'La cassa che bussa', t: 'Una cassa lunga, inchiodata. Da dentro bussano, con educazione.',
    s: [
      { n: 'Aprila', e: 'Un nemico duro, con un cimelio in palio', fa: (P, R) => ({ s: 'Dentro c\'è qualcuno di molto riposato.', scontro: { ids: uno(R, ELITE[luogo(P)]).slice(), tipo: 'elite', premio: { t: 'cimelio' } } }) },
      { n: 'Bussa anche tu', e: 'Forse ci esce qualche moneta', fa(P, R) { if (caso(R) < 0.6) { P.oro += 18; return { s: 'Silenzio. Poi da una fessura escono 18 monete, come a dire: adesso basta.' }; } return { s: 'Non risponde più nessuno. Forse si è offeso.' }; } },
      { n: 'Vai via piano', fa: () => ({ s: 'I colpi continuano finché non giri l\'angolo.' }) },
    ] },
  scheletro: { n: 'Lo scheletro che gioca', t: 'Seduto a un tavolino, mescola le carte. «Una mano sola. Che hai da perdere?»',
    s: [
      { n: 'Punta 30 monete', e: 'Se vinci, ne prendi 35', puo: P => P.oro >= 30, fa(P, R) { if (caso(R) < 0.52) { P.oro += 35; return { s: 'Vinci. Lui posa le carte e ride senza labbra: +35 monete.' }; } P.oro -= 30; return { s: 'Perdi. Aveva un asso nella cassa toracica.' }; } },
      { n: 'Punta 10 punti vita', e: 'Se vinci, scegli un dono', puo: P => P.hp > 14, fa(P, R) { if (caso(R) < 0.55) return { s: 'Vinci. Fruga nel mantello e ti lascia scegliere.', premio: { t: 'spirito', sp: quale(P, R), extra: 2 } }; male(P, 10); return { s: 'Perdi. Si prende 10 punti vita e ti augura buona serata.' }; } },
      { n: 'Non gioco', fa: () => ({ s: '«Dicono tutti così, la prima volta.»' }) },
    ] },
  offerte: { n: 'La cassetta delle offerte', t: 'Un buco nel muro con scritto «OFFERTE». Il bordo è consumato e un po\' rosso.',
    s: [
      { n: 'Offri il 20% della vita', e: 'In cambio scegli un dono, più raro del solito', puo: P => P.hp > P.hpMax * 0.3, fa(P, R) { const v = male(P, Math.ceil(P.hpMax * 0.2)); return { s: `Perdi ${v} punti vita. Dal buco rotola fuori una bottiglia che trema.`, premio: { t: 'spirito', sp: quale(P, R), extra: 4 } }; } },
      { n: 'Infila la mano', e: 'Monete o un morso', fa(P, R) { if (caso(R) < 0.55) { const n = intero(R, 22, 38); P.oro += n; return { s: `Trovi ${n} monete e qualcosa di morbido che non vuoi identificare.` }; } const v = male(P, 7); return { s: `Qualcosa la stringe. Poi morde. Perdi ${v} punti vita.` }; } },
      { n: 'Tira dritto', fa: () => ({ s: 'Alle tue spalle il buco deglutisce.' }) },
    ] },
  gatto: { n: 'Una gatta che dorme', solo: 'garzone', t: 'Nera, acciambellata su una botte, in un raggio di luce che non viene da nessuna parte.',
    s: [
      { n: 'Falle una carezza', e: 'Recuperi 14 punti vita', fa(P) { const n = Math.min(P.hpMax - P.hp, 14); P.hp += n; return { s: n ? `Fa le fusa. Recuperi ${n} punti vita e un po' di fiducia nel mondo.` : 'Fa le fusa. Stavi già bene, adesso stai meglio.' }; } },
      { n: 'Siediti con lei', e: 'Vita massima +5', fa(P) { P.hpMax += 5; P.hp += 5; if (!P.cerca) return { s: 'Restate lì un quarto d\'ora. Vita massima +5. Poi Nana torna su, dalla sua padrona.' }; P.nana = 1; return { s: 'Restate lì un quarto d\'ora. Vita massima +5. Quando ti alzi, lei ti viene dietro. Sul collare c\'è scritto: Nana.' }; } },
      { n: 'Non svegliarla', fa(P) { P.oro += 15; return { s: 'Passi in punta di piedi. Sotto la botte c\'erano 15 monete: la gatta apre un occhio e approva.' }; } },
    ] },
  muro: { n: 'Nana gratta il muro', mai: 1, t: 'Gratta sempre nello stesso punto, poi ti guarda. Dalla crepa esce luce di candela. Dietro, molto piano, qualcuno applaude.',
    s: [
      { n: 'Dai una spallata', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'Il muro cede. Dietro c\'è un teatro minuscolo, di velluto rosso. Sul palco una ragazza vestita di nero recita con i fili ai polsi e un sorriso dipinto sul viso. In prima fila, un uomo col cilindro applaude da solo.', scontro: { ids: ['impresario'], tipo: 'elite', premio: { t: 'libera', chi: 'diva' }, scena: 'teatro' } }) },
      { n: 'Adesso no', fa: () => ({ s: 'Nana si siede davanti al muro. Aspetta. Ha tutta l\'aria di saperlo fare.', resta: 1 }) },
    ] },
  camerino: { n: 'Il tuo camerino', solo: 'diva', stanza: 1, t: P => P.cimeli.some(c => CIMELI[c].costume) ? 'Di nuovo la porta con la stella. Le candele sono accese, e tu non le avevi accese.' : 'Una porta con la stella. Dentro è tutto come l\'avevi lasciato: le candele, i profumi, il baule dei costumi. Nana si riprende la sedia migliore.',
    s: [
      { n: 'Apri il baule dei costumi', e: 'Scegli un costume: cambia come reciti. Uno alla volta', fa: () => ({ s: 'Sa di lavanda e di applausi vecchi.', premio: { t: 'costume' } }) },
      { n: 'Ripassa la parte', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'La reciti allo specchio finché lo specchio non ti suggerisce una battuta migliore.', premio: { t: 'modifica' } }) },
      { n: 'Accendi una candela e riposati', e: 'Recuperi metà della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.5)); P.hp += n; return { s: `Nana fa le fusa sul copione. Recuperi ${n} punti vita.` }; } },
    ] },
  lettino: { n: 'Il tavolo operatorio', mai: 1, t: 'Una lampada dondola sopra un tavolo di ferro. Legato con le cinghie, un uomo in camice discute da solo. «Tecnicamente è un successo», ripete. Dietro di lui, qualcosa di molto cucito alza la testa.',
    s: [
      { n: 'Taglia le cinghie', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'La prima cinghia salta. La cosa cucita si volta. Ha i denti di uno che hai battuto poco fa, e il braccio di quello prima. «Il Paziente è sveglio», avverte l\'uomo sul tavolo. «Non era previsto.»', scontro: { ids: ['paziente'], tipo: 'elite', premio: { t: 'libera', chi: 'dottore' }, scena: 'sala' } }) },
      { n: 'Torno più tardi', fa: () => ({ s: '«Faccia con comodo», dice l\'uomo. «Io qui ne ho ancora per un po\'.»', resta: 1 }) },
    ] },
  sala: { n: 'La tua sala operatoria', solo: 'dottore', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Di nuovo la porta con la croce. I ferri sono già sul carrello, in ordine di grandezza. Tu non li metti mai in ordine.' : 'Una porta con una croce verde. Dentro è tutto come l\'avevi lasciato: la lampada, i barattoli, un paio di mani che si fanno compagnia da sole.',
    s: [
      { n: 'Apri l\'armadio dei brevetti', e: 'Scegli un\'invenzione tua: resta per tutta la discesa', fa: () => ({ s: 'Sull\'anta c\'è scritto «non ancora approvato». La calligrafia è la tua.', premio: { t: 'costume' } }) },
      { n: 'Metti mano ai ferri', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'Due viti, un colpo di saldatore, un «mah» detto con sicurezza.', premio: { t: 'modifica' } }) },
      { n: 'Operati da solo', e: 'Recuperi metà della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.5)); P.hp += n; return { s: `Ti ricuci davanti allo specchio, quindi al contrario. Recuperi ${n} punti vita.` }; } },
    ] },
  laboratorio: { n: 'Il tuo laboratorio', solo: 'zolfo', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Un\'altra porta annerita. Il laboratorio ti segue, oppure ne hai fatti esplodere più di quanti ricordi.' : 'Una porta annerita con scritto «torno subito». Dentro tutto bolle, e niente dovrebbe. La lavagna è piena di formule cancellate con la manica.',
    s: [
      { n: 'Fruga tra gli appunti', e: 'Scegli un\'idea tua: resta per tutta la discesa', fa: () => ({ s: 'La calligrafia peggiora verso la fine. L\'ultima riga dice solo «ops».', premio: { t: 'costume' } }) },
      { n: 'Aggiusta il becher', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'Un po\' di nastro, un po\' di fiducia.', premio: { t: 'modifica' } }) },
      { n: 'Bevi quello nel boccale', e: 'Recuperi metà della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.5)); P.hp += n; return { s: `Era tè. Freddo, ma tè. Recuperi ${n} punti vita e un po' di fiducia nella scienza.` }; } },
    ] },
  storto: { n: 'Un quadro storto', mai: 1, t: P => (P.quadri || 0) ? 'Un altro quadro, storto dalla stessa parte. La signora del ritratto prima guardava a sinistra. Adesso guarda te, con le sopracciglia di chi aspetta.' : 'In mezzo al muro c\'è un quadro storto. Una signora col pennello, molto seria. Pende a destra, e da come ti guarda la cosa la fa impazzire.',
    s: [
      { n: 'Raddrizzalo', e: P => (P.quadri || 0) ? `Ne hai già raddrizzato ${P.quadri}. Le discese non le dimentica` : 'Ce ne sono altri, si dice. Uno per discesa', fa(P) { P.quadri = (P.quadri || 0) + 1; P.storti = 1; const v = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.25)), k = v >= 8; if (k) P.hp += v; else P.oro += 26; return { s: `Un dito in alto a sinistra, uno in basso a destra. Dritto. La signora sospira di sollievo, giureresti di averla sentita. ${P.quadri >= 2 ? 'Sulla targhetta adesso c\'è scritto «torna presto». ' : ''}${k ? `L'aria sa di trementina e ti senti meglio: recuperi ${v} punti vita.` : 'Da dietro la tela cadono 26 monete: qualcuno ci teneva i risparmi.'}` }; } },
      { n: 'Lascialo storto', e: 'Magari è arte moderna', fa: () => ({ s: 'Ti allontani. Dietro di te, un rumore piccolissimo: qualcuno che batte il piede.', resta: 1 }) },
    ] },
  tela: { n: 'La signora nel quadro', mai: 1, t: 'Il terzo quadro è grande come una porta e non è storto: è appeso al contrario. Dentro, la signora di prima bussa sulla vernice con il manico del pennello. Accanto, un signore alto con un occhio solo sta scrivendo un cartellino: «Opera minore».',
    s: [
      { n: 'Gira il quadro', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'Il signore alza l\'occhio dal foglio. È un occhio molto grande. «Lei», dice, «non è nel catalogo». Tira fuori una penna rossa lunga come una lancia. Da dentro la cornice la signora si rimbocca le maniche: «Era ora».', scontro: { ids: ['critico'], tipo: 'elite', premio: { t: 'libera', chi: 'tempera' }, scena: 'galleria' } }) },
      { n: 'Torno più tardi', fa: () => ({ s: '«La mostra chiude tardi», dice il signore senza guardarti. La signora nel quadro alza gli occhi al cielo. Al soffitto, da come è appesa.', resta: 1 }) },
    ] },
  atelier: { n: 'Il tuo atelier', solo: 'tempera', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Di nuovo le finestre dipinte sul muro. La luce che entra è finta, ma scalda lo stesso.' : 'Una stanza con sei finestre, tutte dipinte. Il cavalletto è dove l\'avevi lasciato, la modella pure: è un manichino, e si lamenta del freddo.',
    s: [
      { n: 'Apri la scatola dei colori', e: 'Scegli un colore tuo: resta per tutta la discesa', fa: () => ({ s: 'I tubetti sono tutti schiacciati nel mezzo. Li riconosceresti a occhi chiusi, dall\'odore.', premio: { t: 'costume' } }) },
      { n: 'Sistema i pennelli', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'Erano a bagno nel tè. Il tè adesso è un\'opera.', premio: { t: 'modifica' } }) },
      { n: 'Riposati davanti alla finestra dipinta', e: 'Recuperi metà della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.5)); P.hp += n; return { s: `Il tramonto l'hai fatto tu, e si vede: dura quanto vuoi. Recuperi ${n} punti vita.` }; } },
    ] },
  glitch: { n: 'Un muro che lampeggia', mai: 1, t: P => (P.glitch || 0) ? 'Eccone un altro. Sfarfalla, salta di lato, torna al suo posto. In un angolo c\'è scritto «immagine non trovata».' : 'Questo pezzo di muro non si è caricato bene. I mattoni saltano di lato, tornano, cambiano colore. Se ci avvicini l\'orecchio senti una ventola.',
    s: [
      { n: 'Tocca il muro', e: P => `Fa «bzz». Ne hai rotti ${P.glitch || 0} su 3`, fa(P) { P.glitch = (P.glitch || 0) + 1; const n = caso(P.Rb) < 0.5; if (n) P.oro += 24; else { P.hpMax += 4; P.hp += 4; } return { s: `Il muro fa «bzz» e non c'è più. Al suo posto, per un attimo, un cartello: «${P.glitch === 1 ? 'Muro 1 di 3 rimosso' : 'Muro 2 di 3 rimosso. Procedere?'}». ${n ? 'Dal buco cadono 24 monete, tutte uguali e tutte col resto già dentro.' : 'Dal buco esce un pezzo di te che non sapevi di aver perso: +4 vita massima.'}` }; } },
      { n: 'Spegni e riaccendi', e: 'Non c\'è un interruttore. Ma provarci è gratis', fa: () => ({ s: 'Chiudi gli occhi, li riapri. Il muro è ancora lì e adesso lampeggia più forte. Con te sta funzionando.', resta: 1 }) },
    ] },
  server: { n: 'La stanza dei server', mai: 1, t: 'Il terzo muro non fa «bzz»: si apre. Dentro fa freddo, tutto ronza e mille lucine ti guardano. Da uno schermo grande come una porta un tizio con la felpa bussa contro il vetro, dalla parte sbagliata. Sotto c\'è scritto: «Premi un tasto per continuare».',
    s: [
      { n: 'Premi un tasto', e: 'Un nemico duro. E forse qualcuno da liberare', fa: () => ({ s: 'Premi il più grosso. Le lucine diventano tutte rosse. Qualcosa con troppe zampe si stacca dal soffitto, e metà di lui arriva mezzo secondo dopo. Il tizio nello schermo si copre gli occhi: «Non quello!»', scontro: { ids: ['bug'], tipo: 'elite', premio: { t: 'libera', chi: 'ctrlz' }, scena: 'server' } }) },
      { n: 'Torno più tardi', fa: () => ({ s: 'Il tizio nello schermo alza un pollice, poi un cartello: «Sono qui da un aggiornamento. Fai con calma».', resta: 1 }) },
    ] },
  ufficio: { n: 'La tua scrivania', solo: 'ctrlz', stanza: 1, t: P => (P.camerini || []).length > 1 ? 'Di nuovo la scrivania. Le tazze di caffè sono due in più dell\'altra volta, e tu non c\'eri.' : 'In mezzo alla cantina c\'è la tua scrivania, con tre schermi accesi e quarantasette schede aperte. In una di queste sta suonando qualcosa.',
    s: [
      { n: 'Guarda tra le schede aperte', e: 'Scegli una patch tua: resta per tutta la discesa', fa: () => ({ s: 'Quarantasei sono domande. Una è la risposta. L\'avevi scritta tu, sei anni fa.', premio: { t: 'costume' } }) },
      { n: 'Pulisci la tastiera', e: 'Scegli una modifica per la tua arma', fa: () => ({ s: 'Ne esce mezzo panino. Ora il tasto Invio non fa più «crunch».', premio: { t: 'modifica' } }) },
      { n: 'Dormi sulla scrivania', e: 'Recuperi metà della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.5)); P.hp += n; return { s: `Ti svegli con «QWERTY» stampato in fronte. Recuperi ${n} punti vita.` }; } },
    ] },
  // ---------- solo nella Fornace ----------
  cottura: { n: 'Un forno ancora caldo', dove: 3, t: 'Lo sportello è aperto e dentro c\'è un vaso che cuoce da quarant\'anni. C\'è posto anche per qualcosa di tuo.',
    s: [
      { n: 'Cuoci la tua arma', e: P => `Un livello in più, cioè il 25% di danni. Ma tirarla fuori scotta: ${Math.min(P.hp - 1, Math.ceil(P.hpMax * 0.14))} punti vita`, puo: P => (P.arma.lv || 0) < 3, fa(P) { P.arma = { ...P.arma, lv: (P.arma.lv || 0) + 1 }; const v = male(P, Math.ceil(P.hpMax * 0.14)); return { s: `Esce rossa, poi grigia, poi migliore: la tua arma sale di livello. Le tue mani no. Perdi ${v} punti vita.` }; } },
      { n: 'Cuoci la Mancina', e: '7 volte su 10 sale di un livello. Se si crepa, 15 monete', puo: P => (P.mano.lv || 0) < 2, fa(P, R) { if (caso(R) < 0.7) { P.mano = { ...P.mano, lv: (P.mano.lv || 0) + 1 }; return { s: 'Cottura perfetta: la tua Mancina sale di livello. Dovresti farlo di mestiere.' }; } P.oro += 15; return { s: 'Si è crepato lo smalto, non la Mancina. Raschi via un po\' di doratura: 15 monete.' }; } },
      { n: 'Lasci stare e ti scaldi le mani', e: 'Recuperi un quarto della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.25)); P.hp += n; return { s: `Per un attimo sembra quasi un posto accogliente. Recuperi ${n} punti vita.` }; } },
    ] },
  argilla: { n: 'Il tornio e il secchio', dove: 3, t: 'Un tornio gira da solo, piano, con un pezzo d\'argilla ancora bagnata sopra. Aspetta due mani.',
    s: [
      { n: 'Fai un vaso', e: 'Se viene bene, dentro trovi qualcosa', fa(P, R) { if (caso(R) < 0.72) return { s: 'Viene un vaso. Un vaso vero. Lo guardi meglio: dentro c\'è già qualcosa.', premio: { t: 'cimelio' } }; P.oro += 14; return { s: 'Viene una cosa. La vendi a te stesso per 14 monete, come arte contemporanea.' }; } },
      { n: 'Fai un piatto', e: 'Vita massima +6', fa(P) { P.hpMax += 6; P.hp += 6; return { s: 'Ti concentri, respiri, rallenti. Il piatto è storto. Tu stai benissimo: vita massima +6.' }; } },
      { n: 'Fai un pumo', e: 'Per il resto della discesa i doni rari escono più spesso', fa(P) { P.naso = (P.naso || 0) + 2; return { s: 'Un bocciolo, quattro foglie, la punta. Porta fortuna, dicono, ma solo se te lo regalano. Allora te lo regali da solo, con il bigliettino e tutto.' }; } },
    ] },
  scaffale: { n: 'Tre pumi in fila', dove: 3, t: 'Uno verde, uno d\'oro, uno blu. Un biglietto: «Uno porta fortuna, uno porta soldi, uno porta pazienza. Non mi ricordo quale».',
    s: [
      ...['Prendi quello verde', 'Prendi quello d\'oro', 'Prendi quello blu'].map(n => ({ n, fa(P, R) {
        const k = caso(R); if (k < 0.36) return { s: 'Pesa più di quanto dovrebbe. Lo apri: dentro c\'era il regalo.', premio: { t: 'cimelio' } };
        if (k < 0.7) { const q = intero(R, 28, 44); P.oro += q; return { s: `Suona. È un salvadanaio: ${q} monete.` }; }
        return { s: 'Apre un occhio. Poi ne apre un altro anche quello vicino. Pazienza, appunto.', scontro: { ids: ['pumo', 'pumo'], tipo: 'normale', premio: { t: 'spirito', sp: quale(P, R) } } };
      } })),
      { n: 'Lasciali dove sono', fa: () => ({ s: 'Alle tue spalle, tre sospiri. Uno era di sollievo.' }) },
    ] },
  // ---------- solo alla Festa ----------
  tiro: { n: 'Il tiro a segno', dove: 4, t: 'Un banco tutto acceso, un fucile a tappi, tre bersagli. Un cartello: «Tre colpi, un premio». Qualcuno ha aggiunto a penna: «forse».',
    s: [
      { n: 'Mira alle lattine', e: 'Quasi sempre riesce: 28 monete', fa(P, R) { if (caso(R) < 0.85) { P.oro += 28; return { s: 'Cadono una alla volta, con educazione. Dal banco rotolano 28 monete.' }; } P.oro += 6; return { s: 'Le lattine si scansano. Tutte e sei. Il banco ti ridà 6 monete e un\'occhiata di scuse.' }; } },
      { n: 'Mira alla papera', e: 'Una volta su due: un cimelio', fa: (P, R) => caso(R) < 0.55 ? { s: 'Toc. La papera fa un giro su se stessa, s\'inchina e indica lo scaffale dei premi.', premio: { t: 'cimelio' } } : { s: 'Il tappo le passa accanto. La papera ti guarda, scuote la testa e ricomincia a girare.' } },
      { n: 'Mira al centro rosso', e: 'Difficile: un dono raro, oppure un tappo in fronte', fa(P, R) { if (caso(R) < 0.42) return { s: 'Centro pieno. Si accendono tutte le lampadine, parte una sirena, e da qualche parte qualcuno perde una scommessa.', premio: { t: 'spirito', sp: quale(P, R), extra: 5 } }; const v = male(P, 8); return { s: `Il tappo rimbalza sul bersaglio e torna a casa: in mezzo alla fronte. Perdi ${v} punti vita.` }; } },
    ] },
  papere: { n: 'La pesca delle papere', dove: 4, t: 'Una vasca, una canna, una decina di papere che girano in tondo. Sotto ognuna c\'è un numero. Il cartello dice: «Si vince sempre». Non dice chi.',
    s: [
      { n: 'Pesca una di quelle gialle', e: 'Un premio piccolo, ma sicuro', fa(P, R) {
        const k = caso(R); if (k < 0.34 && P.fiasca.n < P.fiasca.max) { P.fiasca.n++; return { s: 'Numero 4. Il premio è un sorso di qualcosa: la tua fiaschetta si riempie un po\'.' }; }
        if (k < 0.6 && P.hp < P.hpMax) { const n = Math.min(P.hpMax - P.hp, 16); P.hp += n; return { s: `Numero 9. Vinci un croccante alle mandorle, probabilmente recente. Recuperi ${n} punti vita.` }; }
        const n = intero(R, 20, 34); P.oro += n; return { s: `Numero 7. Il premio sono ${n} monete, tutte bagnate.` };
      } },
      { n: 'Pesca quella rosa', e: 'Ce n\'è una sola: attrezzi nuovi, o un brutto numero', fa: (P, R) => caso(R) < 0.62 ? { s: 'Numero 1. La vasca smette di girare. Da sotto il banco qualcuno ti spinge i premi veri.', premio: { t: 'equip' } } : { s: 'Numero 13. Le papere si fermano tutte insieme, e si girano. Anche quella che non è una papera.', scontro: { ids: ['pesce', 'palloncino'], tipo: 'normale', premio: { t: 'spirito', sp: quale(P, R) } } } },
      { n: 'Liberale tutte', e: 'Vita massima +6', fa(P) { P.hpMax += 6; P.hp += 6; return { s: 'Rovesci la vasca. Escono in fila, senza fretta. L\'ultima si volta e ti fa un cenno con la testa: vita massima +6.' }; } },
    ] },
  sedie: { n: 'Cento sedie vuote', dove: 4, t: 'Davanti al palco della banda ci sono cento sedie in fila, tutte girate dalla parte giusta. Tutte tranne una. Quella guarda te.',
    s: [
      { n: 'Siediti', e: 'Recuperi un terzo della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.33)); P.hp += n; return { s: `La banda non c'è, ma il concerto comincia lo stesso. Quando finisce ti accorgi che stavi battendo il piede. Recuperi ${n} punti vita.` }; } },
      { n: 'Sali sul palco', e: 'Applausi, oppure pomodori', fa(P, R) { if (caso(R) < 0.62) return { s: 'Fai l\'unica cosa che sai fare. Silenzio. Poi novantanove sedie battono i piedi per terra.', premio: { t: 'modifica' } }; const v = male(P, 7); P.oro += 18; return { s: `Pubblico difficile. Qualcuno ti tira 18 monete, ma forte. Perdi ${v} punti vita.` }; } },
      { n: 'Rimetti a posto la sedia', e: 'Qualcuno ci ha lasciato qualcosa', fa(P) { P.oro += 26; return { s: 'Sotto il cuscino c\'erano 26 monete e un programma della serata. L\'ultimo numero in scaletta sei tu.' }; } },
    ] },
  pallone: { n: 'Il pallone di carta', dove: 4, t: 'Un pallone di carta velina alto come te, legato a una sedia. Dentro ha un lumino acceso, e tira la corda come un cane che ha visto il mare.',
    s: [
      { n: 'Lascialo andare', e: 'Da lassù si vede tutto: scopri la mappa del piano', fa(P) { P.mappa.visto.fill(1); return { s: 'Sale piano, e per un minuto fa giorno. Vedi le strade, le porte, chi dorme e chi aspetta. Poi torna la notte, ma ormai lo sai: la mappa è tutta scoperta.' }; } },
      { n: 'Attaccaci un desiderio', e: 'Per il peso servono 25 monete. Scegli un dono, più raro del solito', puo: P => P.oro >= 25, fa(P, R) { P.oro -= 25; return { s: 'Lo scrivi, lo leghi, lo lasci. Il pallone ci pensa un attimo. Poi, da molto in alto, casca una bottiglia.', premio: { t: 'spirito', sp: quale(P, R), extra: 3 } }; } },
      { n: 'Riposati alla sua luce', e: 'Recuperi 14 punti vita', fa(P) { const n = Math.min(P.hpMax - P.hp, 14); P.hp += n; return { s: `È l'unica luce, qui, che non vuole venderti niente. Recuperi ${n} punti vita.` }; } },
    ] },
  // ---------- solo nelle Grotte ----------
  vena: { n: 'La vena d\'oro', dove: 1, t: 'Nella roccia c\'è una vena d\'oro grossa un dito. Il piccone è già piantato dentro, con i guanti attaccati al manico. Nei guanti, per fortuna, non c\'è nessuno.',
    s: [
      { n: 'Un colpo di piccone', e: P => `${VENA[P.scavo || 0]} monete. ${P.scavo ? `Rischio che crolli tutto: ${CROLLO[P.scavo]}%` : 'Il primo colpo è sicuro, gli altri no'}`, fa(P, R) {
        const k = P.scavo || 0; if (caso(R) * 100 < CROLLO[k]) { P.scavo = 0; const v = male(P, Math.ceil(P.hpMax * 0.2)); return { s: `Stavolta il soffitto non fa «crac». Fa «ecco». Ne esci con le tasche piene e la schiena piatta: perdi ${v} punti vita, e la vena resta sotto i sassi.` }; }
        P.oro += VENA[k]; P.scavo = k + 1; if (P.scavo < VENA.length) return { s: `${VENA[k]} monete. ${['Viene via un pezzo grosso come un pugno. Sopra di te qualcosa fa «crac». Piano.', 'Un altro pezzo, più bello. «Crac», di nuovo. Meno piano.', 'Questo pesa. Ti è caduto un sasso sulla spalla, e non era un avvertimento: era il secondo.', 'Ormai il soffitto si vede respirare.'][k]}`, resta: 1, ancora: 1 };
        P.scavo = 0; return { s: `${VENA[k]} monete, e la vena finisce. Il soffitto tira un sospiro di sollievo. Anche tu.` };
      } },
      { n: 'Indora la tua arma', e: 'Sale di livello. Ci vogliono 30 monete, spalmate bene', puo: P => P.oro >= 30 && (P.arma.lv || 0) < 3, fa(P) { P.scavo = 0; P.oro -= 30; P.arma = { ...P.arma, lv: (P.arma.lv || 0) + 1 }; return { s: 'Non è una lavorazione elegante, ma pesa il doppio e luccica: la tua arma sale di livello. Adesso ti vedono arrivare. Peggio per loro.' }; } },
      { n: 'Basta così', fa(P) { const k = P.scavo; P.scavo = 0; return { s: k ? 'Te ne vai con le tasche che tirano giù i pantaloni. Dietro di te il soffitto crolla con calma, adesso che non c\'è più fretta.' : 'Lasci lì il piccone. I guanti sembrano sollevati.' }; } },
    ] },
  lago: { n: 'Il lago fermo', dove: 1, t: 'Un lago piccolo e fermo come un vetro. Ti affacci. Il tuo riflesso ti saluta con la mano. Tu no.',
    s: [
      { n: 'Salutalo anche tu', e: 'Recuperi un terzo della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.33)); P.hp += n; return { s: `Era tanto che non gli rispondeva nessuno. Si sbraccia, ti schizza, ride senza rumore. Recuperi ${n} punti vita, e un po\' ti dispiace andare via.` }; } },
      { n: 'Tuffati', e: 'Sul fondo c\'è un cimelio. L\'acqua è gelata', fa(P) { const v = male(P, Math.ceil(P.hpMax * 0.12)); return { s: `Per un attimo siete in due nello stesso posto. Lui ti indica qualcosa sul fondo, tu lo prendi, e vi scambiate un pollice in su. Perdi ${v} punti vita.`, premio: { t: 'cimelio' } }; } },
      { n: 'Tiragli un sasso', e: 'Sveglia qualcosa di grosso, e di prezioso', fa: () => ({ s: 'Il riflesso si scansa. Il sasso no. Dal fondo sale una cosa bianca, lunga, senza occhi, che dormiva da parecchio.', scontro: { ids: ['proteo'], tipo: 'elite', premio: { t: 'boss' } } }) },
      { n: 'Fai finta di niente', fa: () => ({ s: 'Te ne vai. Lui resta affacciato ancora un po\', con la mano alzata.' }) },
    ] },
  // ---------- solo nelle Fosse ----------
  guardaroba: { n: 'Il guardaroba', dove: 2, t: 'Un bancone, una fila di cappotti e un cartello: «Lasciare qui il superfluo. Si ritira all\'uscita». I cappotti sono tantissimi.',
    s: [
      { n: 'Lascia un cimelio', e: 'Uno a caso dei tuoi. In cambio ne scegli uno dimenticato, di quelli buoni', puo: P => P.cimeli.some(c => !CIMELI[c].costume), fa(P, R) { const c = uno(R, P.cimeli.filter(x => !CIMELI[x].costume)); P.cimeli = P.cimeli.filter(x => x !== c); return { s: `Una mano d'ossa prende ${CIMELI[c].n} e ti dà un gettone. Poi guarda il gettone, guarda te, e apre l'armadio degli oggetti smarriti.`, premio: { t: 'boss' } }; } },
      { n: 'Prendi il cappotto più bello', e: 'Vita massima +9. Se non è di nessuno', fa(P, R) { if (caso(R) < 0.68) { P.hpMax += 9; P.hp += 9; return { s: 'Ti sta benissimo. Pesante, foderato, con il nome di un altro cucito nel collo: vita massima +9.' }; } return { s: 'È occupato.', scontro: { ids: ['ombra'], tipo: 'normale', premio: { t: 'equip' } } }; } },
      { n: 'Fruga nelle tasche', e: 'Monete, di solito', fa(P, R) { if (caso(R) < 0.72) { const n = intero(R, 30, 46); P.oro += n; return { s: `Scontrini, caramelle, un biglietto del tram del 1931 e ${n} monete.` }; } P.oro += 12; const v = male(P, 9); return { s: `Nella terza tasca c'è già una mano. Stringe. Ti lascia 12 monete e ${v} punti vita in meno: la considera una mancia.` }; } },
      { n: 'Tieniti tutto', fa: () => ({ s: 'La mano d\'ossa alza le spalle. Alza solo quelle: sono le uniche che ha.' }) },
    ] },
  fossa: { n: 'La fossa su misura', dove: 2, t: 'È fresca, è della tua altezza e il cartello dice «TUA». C\'è pure la copertina.',
    s: [
      { n: 'Provala un attimo', e: 'Recuperi metà della vita. Poi bisogna uscirne', fa(P, R) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.5)); P.hp += n; if (caso(R) < 0.66) return { s: `Comodissima, purtroppo. Recuperi ${n} punti vita e una certa prospettiva sulle cose.` }; const m = Math.min(P.oro, 25); P.oro -= m; return { s: `Recuperi ${n} punti vita. Ti svegli con la terra fino al collo: qualcuno aveva già cominciato.${m ? ` Per farsi convincere a smettere vuole ${m} monete.` : ' Per fortuna si ferma a fare la pausa.'}` }; } },
      { n: 'Cambia il nome sul cartello', e: 'Ci scrivi quello del prossimo boss: comincerà con un quinto di vita in meno', puo: P => !P.cartello, fa(P) { P.cartello = 1; return { s: 'Giri il cartello, ci scrivi un altro nome, in bella grafia, e te ne vai fischiettando. Da qualche parte, più in fondo, qualcuno molto grosso starnutisce.' }; } },
      { n: 'Scava ancora un po\'', e: 'Attrezzi nuovi, oppure un inquilino', fa: (P, R) => caso(R) < 0.6 ? { s: 'Sotto la tua fossa ce n\'è un\'altra, e dentro c\'è tutto quello che quello prima di te non ha fatto in tempo a usare.', premio: { t: 'equip' } } : { s: 'La terra si muove. Prima da una parte, poi anche dall\'altra.', scontro: { ids: ['verme'], tipo: 'normale', premio: { t: 'spirito', sp: quale(P, R), extra: 3 } } } },
      { n: 'Non adesso', fa: () => ({ s: '«Quando vuole», dice qualcuno con una pala. «Noi siamo aperti anche a Natale.»' }) },
    ] },
  registro: { n: 'Il conto in sospeso', t: 'Un quaderno aperto. C\'è il tuo nome. E una cifra.',
    s: [
      { n: 'Paga 40 monete', e: 'Scegli una modifica per la tua arma', puo: P => P.oro >= 40, fa(P) { P.oro -= 40; return { s: 'La cifra si cancella. Al suo posto compare un ringraziamento.', premio: { t: 'modifica' } }; } },
      { n: 'Strappa la pagina', e: 'Attrezzi nuovi o un taglio', fa(P, R) { if (caso(R) < 0.5) return { s: 'Nessuno se ne accorge. Sotto la pagina c\'era altro.', premio: { t: 'equip' } }; const v = male(P, 10); return { s: `La carta taglia. La carta taglia tantissimo. Perdi ${v} punti vita.` }; } },
      { n: 'Chiudi il quaderno', fa: () => ({ s: 'Il debito resta. Anche la voglia di non saperlo.' }) },
    ] },
};
// Certe scelte di sempre spostano le porte: [rossa, bianca]
const AGO = { offerte: { 0: [8, 0] }, tavola: { 1: [5, 0] }, lago: { 0: [0, 5] } };
Object.assign(EVENTI, INCONTRI, delCampanile({ caso, intero, male, quale }), incontriI({ caso, intero, quale }));
for (const id in AGO) for (const i in AGO[id]) EVENTI[id].s[i].ago = AGO[id][i];
for (const id in SPECIALI) EVENTI[id].s.push(...SPECIALI[id]);
for (const id in EVENTI) for (const o of EVENTI[id].s) { // le scelte di chi ha un punto forte le vede solo lui, e ogni scelta si porta dietro quello che sposta
  if (o.ago) { const f = o.fa; o.ago = o.ago.map(n => Math.round(n * REGOLE.patti.scelte)); o.fa = (P, R) => { const r = f(P, R); sposta(P, o.ago, EVENTI[id].n); return r; }; }
  if (o.car) { const se = o.se, f = o.fa, mie = EVENTI[id].s; o.se = P => forte(P, o.car) && (!se || se(P)) && migliore(P, mie) === o; o.fa = (P, R) => tenta(P, o.car, R) ? f(P, R) : sbaglia(P, o.car); }
}
Object.assign(EVENTI, incontriP({ caso, intero, male, quale }));
Object.assign(EVENTI, EVENTI_K, EVENTI_S);
Object.assign(EVENTI, EVENTI_L);
Object.assign(EVENTI, EVENTI_Q);
Object.assign(EVENTI, incontriR({ caso, intero, male, quale }));
export function scegliEvento(P) {
  P.evFatti = P.evFatti || [];
  const z = zona(P), l = luogo(P), chi = P.chi || 'garzone', tutti = Object.keys(EVENTI).filter(e => !EVENTI[e].mai && (EVENTI[e].dove == null || EVENTI[e].dove === l) && (!EVENTI[e].solo || EVENTI[e].solo === chi) && !EVENTI[e].stanza);
  const S = PERSONAGGI[chi]?.stanza; if (S && !(P.camerini || []).includes(z)) { (P.camerini ||= []).push(z); return S; } // la stanza tutta sua: una per ambiente, sempre la prima
  let v = tutti.filter(e => !P.evFatti.includes(e)); const suoi = v.filter(e => EVENTI[e].dove === l); if (suoi.length && caso(P.Rb) < 0.6) v = suoi; // quello che c'è solo qui esce più spesso
  const porte = tutti.filter(e => EVENTI[e].porte && !P.evFatti.includes(e)); if (porte.length && caso(P.Rb) < REGOLE.patti.incontri) v = porte; // e così quelli che spostano le porte
  if (!v.length) { P.evFatti = []; v = tutti; }
  const e = P.cerca && v.includes('gatto') && P.evFatti.length ? 'gatto' : P.manca?.includes('zolfo') && v.includes('alambicco') && treSpiriti(P) && caso(P.Rb) < 0.6 ? 'alambicco' : uno(P.Rb, v); P.evFatti.push(e); return e; // finché la Primadonna non è libera, la gatta si fa trovare presto
}
