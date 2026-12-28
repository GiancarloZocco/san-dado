// Le caratteristiche: ogni personaggio ha due punti forti, e con quelli può fare cose che agli altri non vengono neanche in mente.
import { PERSONAGGI } from './personaggi.js';
import { DONI } from './spiriti.js';
import { quale } from './forme.js';
import { caso, uno, mescola } from './caso.js';
import { REGOLE } from './regole.js';
import { quanto, base, acceso, scelti } from './car.js';

export const DOTI = {
  for: { n: 'Forza', col: '#ff8a5c' }, des: { n: 'Destrezza', col: '#b9e06a' }, cos: { n: 'Costituzione', col: '#ff7a8a' },
  int: { n: 'Intelligenza', col: '#8fb8ff' }, sag: { n: 'Saggezza', col: '#7fe6e0' }, car: { n: 'Carisma', col: '#fbc447' },
};
const RARE = ['for', 'sag', 'car', 'des', 'int', 'cos'], memo = {}; // a parità vince quella che hanno in meno
export const doti = chi => memo[chi] ||= RARE.map(k => [k, (PERSONAGGI[chi] || PERSONAGGI.garzone).car[k]]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
const sue = P => { const l = doti(P.chi || 'garzone'); return acceso(P) ? [...l, ...RARE.filter(k => !l.includes(k) && base(P, k) + scelti(P, k) >= 16)].sort((a, b) => quanto(P, b) - quanto(P, a)) : l; }; // i due punti forti, più quelli che ti sei costruito
export const forte = (P, k) => sue(P).includes(k);

// Essere portati per una cosa non vuol dire che riesca sempre: più alta è la caratteristica, più spesso va bene
export const valore = (P, k) => quanto(P, k);
export const riesce = (P, k) => { const X = REGOLE.prove; return Math.round(Math.max(X.min, Math.min(X.max, X.base + (base(P, k) - 10) * X.punto + scelti(P, k) * X.piu + (P.liv || 1) * X.livello))); }; // su cento
export const tenta = (P, k, R = P.Rb) => caso(R) * 100 < riesce(P, k);
export const migliore = (P, l) => { for (const k of sue(P)) { const x = l.find(o => o.car === k); if (x) return x; } return null; }; // una scelta sola: quella che ti viene meglio
const PERDE = { // quando va male, a seconda di cosa hai provato
  for: P => `Ti si blocca la schiena a metà strada. Resti piegato un minuto buono, a guardarti le scarpe: −${male(P, Math.ceil(P.hpMax * 0.12))} punti vita.`,
  des: P => { const n = Math.min(P.oro, 18), v = male(P, Math.ceil(P.hpMax * 0.07)); P.oro -= n; return `Una mano perfetta, l'altra no. Fai cadere tutto, dita comprese: −${v} punti vita${n ? `, e ${n} monete rotolano via` : ''}.`; },
  cos: P => `Il corpo ascolta la proposta, ci pensa, e dice di no. A voce alta: −${male(P, Math.ceil(P.hpMax * 0.13))} punti vita.`,
  int: P => { const n = Math.min(P.oro, 24); P.oro -= n; return `Il ragionamento filava. Era sbagliata la prima riga. ${n ? `Ci rimetti ${n} monete.` : 'Fortuna che non avevi niente da perdere.'}`; },
  sag: () => 'Aspetti l\'illuminazione. Arriva un crampo. Quando ti rialzi non c\'è più niente da capire.',
  car: P => { const n = Math.min(P.oro, 22); P.oro -= n; return `Attacchi con la battuta migliore che hai. Silenzio. ${n ? `Per uscirne con dignità lasci ${n} monete.` : 'Esci di scena camminando all\'indietro.'}`; },
};
export const sbaglia = (P, k) => ({ s: 'Non ti riesce. ' + PERDE[k](P), storto: 1 });

export const male = (P, n) => { const v = Math.min(n, P.hp - 1); P.hp -= v; return v; };
export const curati = (P, n) => { const v = Math.min(P.hpMax - P.hp, Math.ceil(n)); P.hp += v; return v; };
export const cresci = (P, n) => { P.hpMax += n; P.hp += n; };
const migliora = (P, R) => { const v = P.doni.filter(d => DONI[d.id].v); if (!v.length) return null; const d = uno(R, v); d.l = (d.l || 0) + 1; return DONI[d.id].n; };

// Le scelte in più negli incontri. ago: [porta rossa, porta bianca]
export const SPECIALI = {
  pozzo: [
    { car: 'for', n: 'Tira su il secchio', e: 'Pesa come un cristiano. Dentro c\'è un cimelio', fa: () => ({ s: 'Tiri. La voce gentile smette di essere gentile. Tiri ancora. Alla fine sale il secchio, con dentro tutto quello che non voleva darti.', premio: { t: 'cimelio' } }) },
    { car: 'sag', n: 'Chiedigli cosa vuole davvero', e: 'Vita massima +8', fa(P) { cresci(P, 8); return { s: 'Voleva compagnia. Parlate di umidità per dieci minuti buoni. Ti alzi più leggero: vita massima +8.' }; } },
  ],
  specchio: [
    { car: 'car', n: 'Fatti un complimento', e: 'Uno sincero. Migliora un dono a caso, gratis', puo: P => P.doni.some(d => DONI[d.id].v), fa(P, R) { return { s: `Il riflesso arrossisce prima di te. Poi ti ricambia il favore: ${migliora(P, R)} migliora.` }; } },
    { car: 'des', n: 'Smonta la cornice', e: '45 monete, senza un graffio', fa(P) { P.oro += 45; return { s: 'Quattro viti, un colpo di polso. La cornice viene via intera: 45 monete. Il riflesso ora ha freddo.' }; } },
  ],
  tavola: [
    { car: 'cos', n: 'Mangia anche il bis', e: 'Ti cura parecchio e fa solo bene: vita massima +6', fa(P) { cresci(P, 6); const n = curati(P, P.hpMax * 0.45); return { s: `Primo, secondo, contorno, il pane per la scarpetta. Lo stomaco ringrazia in dialetto: recuperi ${n} punti vita, e vita massima +6.` }; } },
    { car: 'des', n: 'Sfila la tovaglia', e: 'Con tutto apparecchiato sopra. 48 monete', fa(P) { P.oro += 48; return { s: 'Un colpo secco. I bicchieri non fanno neanche una piega. La tovaglia è di lino buono, ricamata: 48 monete.' }; } },
  ],
  alambicco: [
    { car: 'int', n: 'Regola la fiamma', e: 'Un dono a caso diventa di qualità migliore, e resta quello che è', puo: P => P.doni.some(d => (d.r || 0) < 2 && !DONI[d.id].duo && !DONI[d.id].leg), fa(P, R) { const d = uno(R, P.doni.filter(x => (x.r || 0) < 2 && !DONI[x.id].duo && !DONI[x.id].leg)); d.r = (d.r || 0) + 1; return { s: `Un quarto di giro, aspetti, mezzo giro. ${DONI[d.id].n} entra torbido ed esce limpido.` }; } },
    { car: 'cos', n: 'Bevilo tutto', e: 'È sverniciatore. Hai bevuto di peggio: vita massima +9', fa(P) { cresci(P, 9); return { s: 'Sa di mandorla e di decisioni sbagliate. Ti si apre il naso, poi anche le orecchie: vita massima +9.' }; } },
  ],
  cassa: [
    { car: 'for', n: 'Strappa il coperchio e richiudilo in faccia', e: 'Un cimelio, senza combattere', fa: () => ({ s: 'Chi stava dentro fa appena in tempo a dire «finalm». Dalla mano che è rimasta fuori prendi quello che stringeva.', premio: { t: 'cimelio' } }) },
    { car: 'car', n: 'Rispondi con educazione', e: '«Occupato», «prego», «dopo di lei»: 40 monete', fa(P) { P.oro += 40; return { s: 'Parlate per un po\' attraverso il legno. È una persona squisita. Ti passa 40 monete da una fessura, per il disturbo.' }; } },
  ],
  scheletro: [
    { car: 'int', n: 'Conta le carte', e: 'Vinci 45 monete. Non è fortuna, è aritmetica', fa(P) { P.oro += 45; return { s: 'Ventitré, ventiquattro, ecco. Cali l\'asso prima che lui sappia di averlo. +45 monete. Ti guarda come si guarda una calcolatrice.' }; } },
    { car: 'des', n: 'Bara', e: 'Vinci di sicuro: scegli un dono', fa: (P, R) => ({ s: 'La carta giusta era nella manica dall\'inizio. Lui non ha maniche: non ci aveva mai pensato.', premio: { t: 'spirito', sp: quale(P, R), extra: 2 } }) },
  ],
  offerte: [
    { car: 'cos', n: 'Offri il sangue buono', e: 'Il tuo vale doppio: basta il 9% della vita per un dono, più raro del solito', puo: P => P.hp > P.hpMax * 0.2, fa(P, R) { const v = male(P, Math.ceil(P.hpMax * 0.09)); return { s: `Una goccia, due. Il buco si ferma, assaggia, e fa un verso di apprezzamento. Perdi solo ${v} punti vita.`, premio: { t: 'spirito', sp: quale(P, R), extra: 4 } }; } },
    { car: 'sag', n: 'Leggi le lettere piccole', e: 'C\'è scritto cosa vuole davvero: 15 monete', puo: P => P.oro >= 15, fa(P, R) { P.oro -= 15; return { s: '«Si accettano anche monete.» Era scritto lì da sempre. Nessuno legge mai.', premio: { t: 'spirito', sp: quale(P, R), extra: 3 } }; } },
  ],
  registro: [
    { car: 'int', n: 'Trova l\'errore', e: 'C\'è sempre. Scegli una modifica, gratis', fa: () => ({ s: 'Un riporto dimenticato, a pagina quattro. Il quaderno se ne accorge insieme a te, e per farsi perdonare ti dà quello che ti doveva.', premio: { t: 'modifica' } }) },
    { car: 'car', n: 'Firma con il nome di un altro', e: 'Attrezzi nuovi. Li paga lui', fa: () => ({ s: 'Una firma bellissima, piena di svolazzi. Non è la tua. Da sotto il quaderno esce tutto quello che lui aveva ordinato.', premio: { t: 'equip' } }) },
  ],
  cottura: [
    { car: 'cos', n: 'Tienila tu dentro al forno', e: 'Un livello in più alla tua arma, e nemmeno una bruciatura', puo: P => (P.arma.lv || 0) < 3, fa(P) { P.arma = { ...P.arma, lv: (P.arma.lv || 0) + 1 }; return { s: 'Braccio nel forno fino al gomito, espressione di uno che aspetta l\'autobus. La tua arma sale di livello. Il forno è impressionato.' }; } },
    { car: 'int', n: 'Regola il tiraggio', e: 'La Mancina sale di un livello, di sicuro', puo: P => (P.mano.lv || 0) < 2, fa(P) { P.mano = { ...P.mano, lv: (P.mano.lv || 0) + 1 }; return { s: 'Novecentottanta gradi, non uno di più. La tua Mancina sale di livello, con lo smalto che sembra comprato.' }; } },
  ],
  argilla: [
    { car: 'des', n: 'Fallo con mani ferme', e: 'Il vaso viene bene di sicuro: dentro c\'è un cimelio', fa: () => ({ s: 'Le dita sanno la strada. Viene un vaso così bello che sul fondo, per rispetto, compare qualcosa.', premio: { t: 'cimelio' } }) },
    { car: 'for', n: 'Impasta tutto il secchio', e: 'Vita massima +12', fa(P) { cresci(P, 12); return { s: 'Mezz\'ora di schiena. Quando finisci il secchio è vuoto, tu hai le spalle di un altro e nessuno saprà mai a cosa serviva: vita massima +12.' }; } },
  ],
  scaffale: [
    { car: 'sag', n: 'Ascoltali prima', e: 'Uno respira, uno suona, uno è pieno: prendi quello pieno', fa: () => ({ s: 'Appoggi l\'orecchio a tutti e tre. Il terzo ti dice «io», piano. È un regalo anche il fatto che te l\'abbia detto.', premio: { t: 'cimelio' } }) },
    { car: 'car', n: 'Presentati', e: '60 monete. Sono molto sensibili ai modi', fa(P) { P.oro += 60; return { s: 'Nessuno si era mai presentato. Si inchinano tutti e tre, e dal più ricco rotolano 60 monete.' }; } },
  ],
  tiro: [
    { car: 'des', n: 'Centro rosso, a occhi chiusi', e: 'Un dono raro, sicuro', fa: (P, R) => ({ s: 'Toc, toc, toc. Tre tappi nello stesso buco. Le lampadine si accendono, la sirena parte, e il banco abbassa la serranda.', premio: { t: 'spirito', sp: quale(P, R), extra: 5 } }) },
    { car: 'int', n: 'Raddrizza il mirino', e: 'Era storto apposta. Un cimelio e 20 monete', fa(P) { P.oro += 20; return { s: 'Tre gradi a sinistra: ecco perché non vinceva mai nessuno. Il banco tossisce, ti allunga il premio e 20 monete per il silenzio.', premio: { t: 'cimelio' } }; } },
  ],
  papere: [
    { car: 'int', n: 'Studia la corrente', e: 'La papera rosa viene da te: attrezzi nuovi', fa: () => ({ s: 'Un giro ogni undici secondi, con ritardo in curva. Metti giù la canna e aspetti. Arriva lei.', premio: { t: 'equip' } }) },
    { car: 'cos', n: 'Metti il braccio nella vasca', e: 'Fino alla spalla. Sotto c\'è un cimelio che non galleggia', fa: () => ({ s: 'L\'acqua è gelata, tu no. Sul fondo, tra i sassi, c\'è il premio che nessuno ha mai pescato.', premio: { t: 'cimelio' } }) },
  ],
  sedie: [
    { car: 'car', n: 'Sali e presenta la serata', e: 'Una modifica, e un quarto della vita', fa(P) { const n = curati(P, P.hpMax * 0.25); return { s: `«Signore e signori.» Non c'è nessuno, e ridono tutti. Standing ovation: per una sedia è facile. Recuperi ${n} punti vita.`, premio: { t: 'modifica' } }; } },
    { car: 'sag', n: 'Siediti dietro, non davanti', e: 'Recuperi metà della vita', fa(P) { const n = curati(P, P.hpMax * 0.5); return { s: `Dal fondo si sente meglio e nessuno ti chiede niente. Recuperi ${n} punti vita e un po' di pace.` }; } },
  ],
  pallone: [
    { car: 'int', n: 'Calcola la spinta', e: 'Il desiderio parte senza pesi: un dono raro, gratis', fa: (P, R) => ({ s: 'Volume, temperatura, peso della carta. Due conti sul polsino. Va su dritto, e quello che scende è per te.', premio: { t: 'spirito', sp: quale(P, R), extra: 3 } }) },
    { car: 'for', n: 'Tienilo giù', e: 'Ti trascina un po\'. Poi si arrende: vita massima +10', fa(P) { cresci(P, 10); return { s: 'Per un minuto non è chiaro chi porta chi. Poi il pallone sospira e si siede. Vita massima +10, e un rispetto reciproco.' }; } },
  ],
  nido: [
    { car: 'des', n: 'Scambia l\'anello con un tappo', e: 'Un cimelio, e lui non se ne accorge', fa: () => ({ s: 'Il tappo luccica di più, se ci pensi. Ci pensa anche lui, e lo cova subito. L\'anello è tuo.', premio: { t: 'cimelio' } }) },
    { car: 'sag', n: 'Parlaci in piccione', e: 'Sono quattro parole in tutto: 55 monete e un buon consiglio', fa(P) { P.oro += 55; P.mappa.visto.fill(1); return { s: 'Gli dici «gru» con l\'accento giusto. Si commuove. Ti lascia 55 monete e ti disegna tutto il piano con le briciole.' }; } },
  ],
  leva: [
    { car: 'for', n: 'Tira più forte di lei', e: 'Vieni giù tutti e due. Ci vinci tu: attrezzi nuovi', fa: () => ({ s: 'La corda tira, tu tiri. Per un po\' è una questione di principio. Poi dall\'alto viene giù la corda, la campana e tutto quello che c\'era appeso.', premio: { t: 'equip' } }) },
    { car: 'int', n: 'Segui la corda con gli occhi', e: 'Passa per tre carrucole e finisce in un armadio. Un dono, più raro del solito', fa: (P, R) => ({ s: 'Prima carrucola, seconda, terza. L\'armadio era dietro di te. La corda serviva solo a non farti girare.', premio: { t: 'spirito', sp: quale(P, R), extra: 4 } }) },
  ],
  cannocchiale: [
    { car: 'car', n: 'Fai ciao a tutto il paese', e: 'Fanno una colletta: 65 monete', fa(P) { P.oro += 65; return { s: 'Ti riconoscono dal modo di salutare. Mezz\'ora dopo arriva su un cestino legato a una corda: 65 monete e un panino.' }; } },
    { car: 'int', n: 'Mettilo a fuoco', e: 'Vedi la mappa, e pure il boss: comincerà con un quinto di vita in meno', puo: P => !P.cartello, fa(P) { P.mappa.visto.fill(1); P.cartello = 1; return { s: 'Mezzo giro a destra, un quarto indietro. Adesso si legge anche l\'etichetta della sua maglia. E dove tiene il punto debole.' }; } },
  ],
  orologino: [
    { car: 'des', n: 'Rimonta tutto a memoria', e: 'Una modifica di sicuro, e una rotella che vale 25 monete', fa(P) { P.oro += 25; return { s: 'Diciannove rotelle, una molla, un respiro. Parte al primo colpo. Ne avanza una, d\'oro: 25 monete.', premio: { t: 'modifica' } }; } },
    { car: 'cos', n: 'Aspettalo davvero', e: 'Torna. Ci mette sei ore. Tu ne approfitti: recuperi tutta la vita', fa(P) { const n = curati(P, P.hpMax); return { s: `Sei ore, seduto, senza neanche un crampo. Lui arriva col fiatone: «C'era fila». Tu hai dormito benissimo: recuperi ${n} punti vita.` }; } },
  ],
  vena: [
    { car: 'for', n: 'Un colpo solo, ma fatto bene', e: '95 monete, prima che il soffitto se ne accorga', se: P => !P.scavo, fa(P) { P.oro += 95; return { s: 'Il piccone entra fino al manico. Viene via tutto insieme, vena compresa: 95 monete. Il soffitto resta lì a bocca aperta.' }; } },
    { car: 'sag', n: 'Bussa sulla roccia', e: 'Ti dice dove è vuota: un cimelio', se: P => !P.scavo, fa: () => ({ s: 'Toc, toc, tuc. Lì. Dietro un sasso grosso come una testa c\'è la merenda di un minatore, e quello che ci teneva insieme.', premio: { t: 'cimelio' } }) },
  ],
  lago: [
    { car: 'cos', n: 'Tuffati con calma', e: 'Per te l\'acqua gelata è acqua: un cimelio, senza farti male', fa: () => ({ s: 'Entri piano, come al mare. Il riflesso trema al posto tuo. Sul fondo prendi quello che c\'è da prendere e un sasso piatto per dopo.', premio: { t: 'cimelio' } }) },
    { car: 'car', n: 'Convincilo a fare cambio', e: 'Un giorno per uno. Migliora due doni', puo: P => P.doni.some(d => DONI[d.id].v), fa(P, R) { const a = [migliora(P, R), migliora(P, R)]; return { s: `Lui esce, tu entri, vi stringete la mano. Quando torni ha messo in ordine tutto: migliora ${a[0]}, e poi ${a[1]}.` }; } },
  ],
  guardaroba: [
    { car: 'car', n: '«Quello è il mio»', e: 'Lo dici talmente bene che lo è: vita massima +10', fa(P) { cresci(P, 10); return { s: 'La mano d\'ossa controlla il gettone che non hai, e ti aiuta a infilarlo. Con te dentro sta anche meglio: vita massima +10.' }; } },
    { car: 'des', n: 'Passa le mani nelle tasche. Tutte', e: '70 monete, in quattro minuti', fa(P) { P.oro += 70; return { s: 'Destra, sinistra, taschino, fodera. Nella terza tasca c\'era già una mano: vi siete salutati. 70 monete.' }; } },
  ],
  fossa: [
    { car: 'for', n: 'Scava fino in fondo', e: 'Arrivi dove gli altri si fermano: attrezzi nuovi', fa: () => ({ s: 'Un metro, due, tre. L\'inquilino si sposta per non prendersi una palata. Sotto di lui c\'è un baule.', premio: { t: 'equip' } }) },
    { car: 'sag', n: 'Riposa in pace, cinque minuti', e: 'Recuperi tutta la vita', fa(P) { const n = curati(P, P.hpMax); return { s: `L'unico modo di stare comodi in una fossa è non pensare che sia una fossa. Recuperi ${n} punti vita.` }; } },
  ],
};

// Al banco del contrabbandiere, una volta per visita
export const BANCO = [
  { car: 'car', n: 'Contratta', e: 'Il 30% in meno su tutto', fa(P) { for (const v of P.bottega) v.c = Math.round(v.c * 0.7); return '«Mi rovini.» Lo dice ridendo, ma abbassa tutti i cartellini.'; } },
  { car: 'des', n: 'Sfila qualcosa mentre si volta', e: 'La cosa meno cara del banco, gratis', fa(P, G) { const v = P.bottega.filter(x => !x.preso && ammessa(P, x)).sort((a, b) => a.c - b.c)[0]; if (!v) return 'Non c\'è niente che valga la pena.'; v.preso = 1; G.applica(P, v.o); return 'Lui si gira a starnutire. Quando torna, sul banco c\'è un posto vuoto e tu stai guardando il soffitto.'; } },
  { car: 'int', n: 'Rifagli i conti', e: 'Sbaglia sempre a suo favore: 40 monete', fa(P) { P.oro += 40; return 'Glielo spieghi due volte, con le dita. Alla terza ti dà 40 monete purché tu la smetta.'; } },
  { car: 'cos', n: 'Bevi con lui', e: 'Un bicchiere a testa, poi un altro: vita massima +5 e fiaschetta piena', fa(P) { cresci(P, 5); P.fiasca.n = P.fiasca.max; return 'Al quarto giro lui canta. Al sesto dorme. Tu ti riempi la fiaschetta: vita massima +5.'; } },
  { car: 'for', n: 'Scaricagli le casse', e: '45 monete, e la schiena regge', fa(P) { P.oro += 45; return 'Dodici casse. Una ringhiava. Ti dà 45 monete e ti guarda le braccia con invidia.'; } },
  { car: 'sag', n: 'Guardalo negli occhi', e: 'Tira fuori quello che teneva sotto il banco', fa(P, G) { const o = G.offriCimeli(P, 1, true)[0]; P.bottega.push({ o, c: Math.round(P.bottega[0].c * 1.25), sotto: 1 }); return 'Regge tre secondi. Poi sospira, si china e mette sul banco una cosa avvolta in uno straccio.'; } },
];
const ammessa = (P, v) => !(v.o.k === 'cura' && P.hp >= P.hpMax) && !(v.o.k === 'sorso' && P.fiasca.n >= P.fiasca.max);
export const RUBA = { n: 'Arraffa e scappa', e: 'La cosa più cara del banco, senza pagare. Lui chiude, e i prezzi salgono per tutta la discesa. Se ti becca, perdi quasi metà delle monete', car: 'des', ago: [12, -6], fa(P, G) { const v = P.bottega.filter(x => !x.preso && ammessa(P, x)).sort((a, b) => b.c - a.c)[0]; P.ladro = (P.ladro || 0) + 1; P.banco = { ...P.banco, chiuso: 1 }; if (!v) return 'Il banco era già vuoto. Scappi lo stesso, per principio.'; v.preso = 1; G.applica(P, v.o); return 'Un attimo prima eri un cliente. «Ti ho visto in faccia!» urla lui, tirando giù la serranda. Lo dirà a tutti i cugini.'; }, male(P) { const n = Math.floor(P.oro * 0.4), v = male(P, Math.ceil(P.hpMax * 0.12)); P.oro -= n; P.ladro = (P.ladro || 0) + 1; P.banco = { ...P.banco, chiuso: 1 }; return `Ti prende per il colletto prima della porta. Si tiene ${n} monete «per il disturbo», e ti accompagna fuori a modo suo: −${v} punti vita.`; } };
// Alla fontana e dall'arrotino
export const FONTE = [
  { car: 'cos', n: 'Attaccati alla fontana', e: 'Ti curi e riempi la fiaschetta, tutte e due', fa(P) { const n = curati(P, P.hpMax * 0.35); P.fiasca.n = Math.min(P.fiasca.max, P.fiasca.n + 1); return `Bevi per un minuto intero senza respirare. +${n} punti vita, e un sorso per dopo.`; } },
  { car: 'int', n: 'Filtrala come si deve', e: 'Recuperi metà della vita, e vita massima +3', fa(P) { cresci(P, 3); return `Sabbia, carbone, un calzino pulito. Viene limpida: +${curati(P, P.hpMax * 0.5)} punti vita, e vita massima +3.`; } },
  { car: 'sag', n: 'Ascolta da dove arriva', e: 'Ti curi, e scopri tutta la mappa', fa(P) { const n = curati(P, P.hpMax * 0.35); P.mappa.visto.fill(1); return `L'acqua passa sotto tutte le stanze, e racconta. +${n} punti vita, e la mappa è tutta scoperta.`; } },
];
export const MOLA = [
  { car: 'for', n: 'Gira la mola tu', e: 'Lavoro tuo, corrente tua: non paghi niente' },
  { car: 'des', n: 'Affila da te', e: 'Trenta gradi, polso morbido: non paghi niente' },
];
