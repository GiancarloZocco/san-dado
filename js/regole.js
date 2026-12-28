// TUTTI I NUMERI DEL BILANCIAMENTO, in un posto solo. Per ritoccare la difficoltà o i premi si cambia questo file e basta.
// Prova una variante senza toccarlo:  cd prova/scena && node curva.mjs 60 - garzone,zolfo "exp.normale=12 livello.vita=3"
export const VERSIONE = '28 dicembre, 12:08'; // si legge in fondo alle Impostazioni e nella stanza di prova
export const REGOLE = {
  // i piani: quanti scontri ci sono per forza fino alle scale e quanti in tutto (primo e secondo piano di ogni posto), quanti prima del boss, quanto è lunga la strada (passaggi)
  piano: { minimo: [3, 3], tutto: [4, 4], primaDelBoss: 2, lung: [8, 11], soli: 0.5 }, // "tutto" è quanti scontri mette su un piano (poi spesso ne esce uno in più a guardia di qualcosa): si cambia qui. "soli": quanto escono di meno i nemici da soli
  // gli scontri con uno scopo (solo da soli): da che piano, quanto spesso ce n'è un secondo sullo stesso piano, quanti al piano del boss, quanta EXP in più.
  // Le vite sono in parti della vita di un gruppo normale di quel posto; le monete sono [base, in più ogni tre piani]
  scopi: { daPiano: 2, secondo: 0.6, boss: 1, exp: 1.5,
    capo: { capo: 0.7, suoi: 0.3, danni: 0.75, copre: 0.2, oro: [9, 3] },
    assalto: { vita: 0.3, danni: 0.42, turni: 4, tetto: 12, sorso: 4, premio: 8, da: 'modifica', oro: [2, 1], tutti: [15, 5] },
    rito: { prete: 0.95, guardie: 0.32, danni: 0.85, turni: 3, malconcio: 0.6, premio: 'cimelio', grosso: 'modifica' },
    ladri: { vita: 0.42, danni: 0.55, turni: [1, 2, 3], premio: 'equip', oro: [18, 6] } },
  // quanta EXP dà uno scontro; "piano" è quella in più per ogni piano sotto al primo
  exp: { normale: 7, elite: 17, boss: 34, piano: 1.5 },
  // quanta EXP serve per salire dal livello n al successivo: base + passo x (n - 1), mai più di max
  soglie: { base: 10, passo: 11, max: 140 },
  // cosa dà un livello oltre alla scelta: vita massima, cura (parte della vita massima); ogni quanti livelli la scelta è più rara; quanto l'arma può superare il giro in cui sei
  livello: { vita: 2, cura: 0.06, grande: 5, extra: 1, extraGrande: 3, tetto: 1 },
  // le tre scelte: la prima è della classe ("generica": quanto pesano le armi di tutti rispetto a quelle personali, per il garzone e per gli altri; "daLivello": da che livello escono le armi comuni, rare, epiche e leggendarie), la seconda della famiglia che insegui, la terza è libera. Pesi per tipo di cosa
  classe: { arma: 22, affila: 18, modifica: 18, mancina: 12, suo: 20, sinergia: 12, incanto: 10, generica: [0.4, 0.14], daLivello: [1, 1, 3, 5], garzone: { arma: 14, affila: 28, modifica: 22, sinergia: 20 } }, // il garzone ha le armi di tutti: senza una spinta gli esce sempre un'arma nuova e la sua non cresce mai
  // quando: quanto spesso la seconda scelta è della famiglia che insegui (piani 1-3, 4-6, 7-9, 10-12), se no è libera; tira: quanto una famiglia cominciata chiama altre cose sue; avanti: senza una mutazione su cui punti, quante volte la seconda scelta e una delle cose nel forziere sono della famiglia di cui hai più roba; insiste: lo stesso, quando anche l'ultima cosa di famiglia che hai preso era di quella
  famiglia: { dono: 64, cimelio: 26, attrezzo: 10, quando: [0.9, 0.95, 1, 1], tira: 0.3, mira: 2.5, avanti: 0.35, insiste: 0.9 },
  // quanto pesano comuni, rari, epici e leggendari, zona per zona. presto: quanto contano Naso fino e livelli speciali nei primi piani
  rarita: { pesi: [[1, 0.5, 0.12, 0.02], [1, 0.75, 0.32, 0.1], [1, 0.85, 0.5, 0.26], [1, 0.9, 0.6, 0.4]], presto: [0.35, 0.7, 1, 1] },
  libera: { dono: 34, cimelio: 30, primoIncanto: 34, incanto: 9, mancina: 9, arma: 6, potenzia: 12 },
  // ogni arma: [quanto vale il Colpo, quanto vale la Tecnica]. Il Colpo prepara, la Tecnica incassa. Misurati con prova/scena/armi.mjs
  armi: { caratello: [0.9, 1.25], tavolino: [1.08, 1.45], pezzoluna: [1.28, 1.7], cucitrice: [0.95, 1.5], barattolo: [1.1, 1.3], batacchio: [1.1, 1.4], portachiavi: [1, 1], maestra: [1.05, 1.25], catenaccio: [0.95, 0.98], ultimachiave: [1.25, 1.25], pertica: [1.12, 1.1], lumeolio: [1.18, 1.95], scala: [1.05, 1.15], lampione: [1.1, 1.2], forbici: [1.05, 1], ago: [1.05, 1.25], metro: [1.05, 1], primoballo: [1.05, 1], mazzo: [0.8, 0.9], segnata: [0.85, 1.25], sfera: [0.68, 1.42], ultima: [0.78, 0.95], astrolabio: [1.15, 1.4], lungavista: [1.05, 1.95], effemeridi: [1.15, 2.05], eclissi: [1.1, 1.45], falcetto: [1.2, 1.2], cavatappi: [0.8, 1.6], registro: [1.05, 1.1], scudone: [1, 2], campanaccio: [0.95, 2], mazzuolo: [0.95, 1.5], balestra: [0.9, 1.1], nocche: [1, 1], lancetta: [0.65, 1], dadi: [0.95, 1.9], scopa: [0.85, 1.9], rabdomante: [0.85, 1.5], cassetta: [0.95, 1.8], primo: [0.8, 1.4], maschere: [0.9, 1.6], pugnale: [0.95, 2], bacchetta: [0.95, 1.6], candelabro: [1, 2.2], cucite: [0.95, 1.6], piuma: [0.9, 1.8], tremaschere: [0.65, 2.2], porcellana: [0.85, 2.7], pistoni: [0.65, 1.2], bisturi: [1, 2.6], trapano: [0.75, 2], defibrillatore: [0.8, 2.5], flebo: [1.05, 2.2], vapore: [0.55, 1.9], braccio: [0.75, 1.2], becher: [0.85, 1.5], contagocce: [0.95, 1.6], pentola: [0.65, 1.3], gemelli: [0.95, 1.8], beuta: [0.75, 1.5], alambicco: [0.85, 1.1], athanor: [0.6, 1], terminale: [0.9, 1.1], mouse: [1, 1.4], chiavetta: [1, 1.4], assistente: [0.9, 1], portatile: [0.9, 1.1], rack: [0.85, 1.4], falena: [0.7, 1], pennello: [0.75, 1.1], spatola: [0.85, 1.1], bomboletta: [0.8, 1.1], cavalletto: [0.9, 1.1], carboncino: [0.65, 1.1], dittico: [0.85, 1.1], ignoto: [0.85, 1.2] },
  // i ritratti di Madama Tempera: forza, e quanta ne usano appena scesi dalla tela
  ritratti: { forza: 1.35, subito: 0.5 },
  // la Cartomante: quanta parte del danno sentono i nemici con la stessa carta (normale, con il ventaglio), e quanta ne riprende chi è rimasto solo. L'Astrologo: quanto vale ogni stella accesa. lascia e riparo: danni e Guardia della stella che cade per il compagno, e quanto crescono ogni tre piani
  coppia: { meta: 0.5, largo: 0.7, solo: 0.5, stella: 0.01, due: 2, lascia: [7, 4], riparo: [4, 2],
    legami: { pausa: [4, 1], placebo: 2, figure: 25, naso: [5, 2], diagnosi: 2, botti: [3, 2], cielo: 5 } }, // i loro legami con gli altri, in coppia.js
  // la maestria: quanta esperienza serve in tutto per ogni livello, e quanta se ne prende a fine discesa (per essere scesi, per ogni piano superato, in più a ogni piano, per la vittoria, per difficoltà); quanto diventa più forte la combo al terzo livello; e i numeri delle mosse combo
  maestria: { livelli: [250, 1000, 4000], xp: { scendi: 10, piano: 10, sale: 4, vittoria: 60, diff: [0.8, 1, 1.2, 1.4, 1.6] }, forte: 1.5, straord: [3, 50], vuoto: [24, 80] },
  // il tempo che fa: quanto fanno in più i fulmini su chi è Bagnato, quanta Guardia dà ogni malanno che vola [base, in più ogni tre piani]. Poi le mutazioni e gli oggetti, in meteo.js
  meteo: { fulmine: 1.5, soffio: [1, 0.22], solo: [1, 0.1], impermeabile: 5, zavorra: 5 },
  // da sole valgono poco, insieme tanto (insieme.js). cresce: quanto vale un potere con 1, 2, 3... cose della sua famiglia (con 4 vale quello che c'è scritto in spiriti.js). piena: con quante cose una mutazione impara la seconda cosa. gradi: fino a quante cose oltre la quarta cresce.
  // forme: [di base, in più a ogni piano, in più a ogni piano per ogni cosa oltre la quarta]. passi: [di base, in più per ogni cosa oltre la quarta], senza guardare il piano. peso: quanto conta la crescita per ogni famiglia: meno per quelle che bloccano o proteggono, di più per quelle che fanno solo danni. soffio: quanta parte dei malanni vola con la Folata, con meno di 4 cose di Vento, con 4 e con 7. Misurati con prova/scena/insieme.mjs e famiglie.mjs
  insieme: { cresce: [0.5, 0.7, 0.9, 1.1, 1.3, 1.5, 1.7, 1.9, 2.1, 2.3], piena: 7, gradi: 6, soffio: [0.34, 0.5, 0.67],
    peso: { brace: 1.4, muffa: 0.85, brina: 0.48, bottaio: 0.68, sete: 0.85, lampo: 1.35, eco: 0.7, topo: 0.83, pioggia: 1.25, vento: 0.58 },
    forme: { brace: [3, 2, 1.2], forno: [1, 0.7, 0.45], fornoMax: [3, 1.2, 0.8], muffa: [1, 0.25, 0.16], brina: [1, 0.4, 0.2], bottaio: [2, 0.7, 0.35], sete: [3, 0.2, 0.25], lampo: [1, 2.7, 1.3], presa: [6, 5, 2.6], topo: [1, 0.4, 0.35], nubifragio: [2, 1.4, 0.9], grondaia: [1, 0.4, 0.2], tramontana: [2, 0, 0.1] },
    passi: { penicillina: [1, 0.6], guarisce: [2, 0.7], granita: [6, 3], ghiaccio: [15, 7], barile: [30, 10], spinta: [2, 0.7], sanguisuga: [1, 0.5], eco: [50, 7], ritornello: [50, 7], baffi: [6, 2.5], biblioteca: [2, 0.8], mongolfiera: [1, 0.5] } },
  // le chiavi delle mutazioni, in bivio.js. segue: quanto pesa di più la chiave della strada su cui punti
  bivio: { segue: 3, mattone: 2, canovaccio: 3, punteruolo: 35, cuneo: [10, 3], sacca: 8, metronomo: 40, segnalibro: 30 },
  // la Sarta: quante toppe ci stanno (con il vestito del Primo Ballo), quanta parte dei danni ferma ognuna (con la fodera), quanto fa ogni toppa strappata: [base, in più per ogni toppa]. rossa, verde e oro: danni, Guardia e vita in più di quel colore. lascia e legami: per la discesa in due
  sarta: { tetto: 6, ballo: 8, riparo: 0.03, fodera: 0.05, toppa: [3, 1], rossa: 2, verde: 2, oro: 1, rammendo: [4, 3], lascia: [5, 2], legami: { sutura: 1, stracci: [2, 2], tinta: 10, stelle: [5, 3] } },
  // il Lampionaio. luce e vetro: quanti danni in più prende chi è alla luce (normale, e con il vetro pulito). ombra: quanti ne fa in meno l'attacco di chi è in ombra. Il secondo numero vale in due. legami: i suoi con gli altri, in lampionaio.js
  lampionaio: { luce: [0.3, 0.25], vetro: [0.45, 0.35], ombra: [0.5, 0.45], legami: { locale: [6, 3], sala: 1, gas: 2, tema: 30, chiaro: 20 } },
  // la Custode delle Chiavi. giri: quanti giri di chiave per chiudere una mossa (nemici normali, duri, boss). testa: quanto fa male sbattere contro una mossa chiusa (da sola, in due). forziere: la probabilità che nei suoi forzieri ci sia un cimelio. porte: quanto si aprono più spesso la rossa e la bianca, in punti percentuali. legami: i suoi con gli altri, in custode.js
  custode: { giri: [2, 2, 3], testa: [7, 14], forziere: 0.5, porte: 8, legami: { fermo: 40, visita: 3, gas: [4, 2] } },
  // l'ascensione: a che livello si sceglie il ruolo, e quanto pesa di più la roba del ruolo quando si trova qualcosa
  ascesa: { livello: 5, peso: 2.5 }, // 99: spenta
  // i numeri di ogni ruolo: [base, in più per ogni grado]. Il grado è 1 all'ascensione e cresce di 1 ogni 4 livelli
  ruoli: {
    portinaia: { guardia: [1, 1], meno: [4, 2] }, fabbraia: { testa: [6, 4], piu: [16, 7] }, scassinatrice: { oro: [3, 1], piu: [26, 9] },
    accenditore: { danni: [3, 2], piu: [8, 5] }, notturno: { danni: [6, 4], guardia: [3, 2] }, ladro: { piu: [20, 8], oro: [2, 1] },
    modista: { strappo: [26, 9], guardia: [2, 1] }, rammendatrice: { guardia: [1, 1], cura: [2, 2] }, stilista: { oro: [9, 4], guardia: [4, 2] },
    mazziera: { colpo: [2, 2] }, iettatrice: { male: [4, 4] }, veggente: { meno: [8, 6], guardia: [2, 1] }, oroscopista: { guardia: [2, 1] }, osservatore: { danni: [10, 8] }, lunatico: { piu: [30, 10] },
    derattizzatore: { topi: [1, 0.5], morso: [3, 4] }, rabdomante_r: { colpo: [1.5, 2.3] }, capocantina: { guardia: [0, 1], colpo: [0, 2] },
    strega: { brucia: [5, 5], cura: [4, 2] }, cartomante: { torre: [2, 2], regina: [1, 2], stella: [1, 1] }, gattara: { graffio: [2, 3] },
    meccanico: { guardia: [1, 0.5] }, chirurgo: { crepa: [1, 0.5], cura: [2, 1] }, rianimatore: { fulmine: [7, 8], cura: [20, 0] },
    bombarolo: { scoppio: [14, 13] }, alchimista: { guardia: [1, 0], bis: [40, 12] }, speziale: { brucia: [2, 1], fulmine: [3, 2] },
    sistemista: { guardia: [1, 0], riga: [30, 5] }, hacker: { copia: [110, 25] }, acchiappabug: { bug: [4, 4] },
    ritrattista: { tratti: [1, 0], colpo: [0, 1] }, imbrattamuri: { schizzo: [3, 4] }, falsaria: { copia: [50, 10] },
  },
  // quanta roba si trova oltre ai livelli: probabilità che in un forziere ci sia un cimelio (se no solo monete ed EXP) e che ci sia una stanza segreta, cimeli dal contrabbandiere, prezzi (per tutti e, in più, per ogni giro di tre piani)
  roba: { forziere: 0.25, segreta: 0.45, expForziere: 9, bancone: 1, prezzo: 1.9, prezzoGiro: 0.35 },
  // tappi a fine discesa: per ogni piano superato, nemico duro, boss (di ogni giro), vittoria, e in più per ogni Riserva
  tappi: { piano: 1, elite: 1, boss: [4, 7, 12, 16], vittoria: 16, finale: 20, riserva: 6 },
  // prezzi in tappi: la dispensa di tutti, un livello alla volta, e lo scaffale personale
  prezzi: { vita: [6, 12, 20, 30, 42], fiasca: [12, 32], ripensa: [8, 18, 32], vite: [26, 60], naso: [12, 24, 40], borsa: [6, 16, 28], scaffale: [14, 34] },
  // quanto danno le cose comprate in dispensa: vita massima per ogni livello, e con quanta vita ci si rialza
  dispensa: { vita: 4, vite: 0.3 },
  // le difficoltà. hp e mo moltiplicano vita e danni dei nemici, boss la vita dei boss, tappi quelli che si portano su; sorso: quanta vita ridà la fiaschetta; furia: dopo quanti turni i nemici si infuriano (0: mai)
  furiaTetto: 30, // quanta Forza in tutto può dare la furia a un nemico
  difficolta: [
    { id: 'facile', n: 'Facile', hp: 0.72, mo: 0.7, boss: 0.76, tappi: 0.6, sorso: 0.4, furia: 0 },
    { id: 'normale', n: 'Normale', hp: 1.04, mo: 1.03, boss: 1.04, tappi: 1, sorso: 0.3, furia: 0 },
    { id: 'difficile', n: 'Difficile', hp: 1.28, mo: 1.2, boss: 1.24, tappi: 1.4, sorso: 0.3, furia: 0 },
    { id: 'aceto', n: 'Aceto', hp: 1.45, mo: 1.36, boss: 1.38, tappi: 2, sorso: 0.15, furia: 4 },
    { id: 'feccia', n: 'Feccia', hp: 1.06, mo: 1.06, boss: 1.06, tappi: 3, sorso: 0.2, furia: 6, mente: 1 },
  ],
  // Feccia: quanto devono essere sicuri per aspettarsi una tua mossa, e quanta Guardia prendono se indovinano (parte della vita: normali, duri, boss, e l'ultimo boss che le indovina tutte)
  // mosse: da quante pescano (normali e duri; piani 1-3, 4-6, 7-9; per i duri la contromossa conta). riposo: ogni quanti turni torna la mossa forte. pazienza: quanta parte del colpo deve andare a segno per tirarla, e quanto cala ogni turno d'attesa
  feccia: { sicuri: 0.4, scudo: [0.09, 0.06, 0.03, 0.018], mosse: [[2, 3, 4, 4], [3, 4, 4, 4]], riposo: 4, pazienza: [0.8, 0.12],
    tetto: 0.62, letto: [99, 3, 3, 2] }, // tetto: quanta vita può toglierti al massimo un nemico solo in un turno. letto: dopo quante volte di fila che ci prendono ti fanno perdere Fiato (piani 1-3, 4-6, 7-9, 10-12)
  // le Tecniche dei nemici (tecniche.js). Quattro numeri: piani 1-3, 4-6, 7-9, 10-12. quanti: nemici normali che ne hanno una (duri e boss sempre); insieme: quante ne partono in un turno; riposo: turni di ricarica
  // barriera: quanti colpi para (0: tutto il turno, e allora la ricarica è di 3); scorza: sotto che parte della sua vita un colpo rimbalza; specchio: quanto torna indietro, e il massimo in un turno; rigenera: quanta vita; tetto: quanta vita ti toglie al massimo un turno di Carica
  tecniche: { quanti: [1, 2, 4, 9], insieme: [1, 2, 3, 4], riposo: { carica: 1, provoca: 1, barriera: 2, velo: 1, scorza: 2, furtivo: 1, specchio: 2, rigenera: 2, corsa: 2 }, barriera: [1, 3, 6, 0], scorza: [6, 4, 3, 3], specchio: [15, 20, 25, 30], specchioTetto: 0.15, rigenera: [8, 9, 10, 12], carica: 1.75, tetto: 0.48, rotta: 0.6, rompi: [16, 18, 20, 22] },
  // il gelo. soglia: di quanto cresce dopo ogni volta (normali, boss). fermo: quanti turni deve giocare prima di poter gelare ancora
  gelo: { soglia: [4, 6], fermo: [1, 1] },
  // Le contromosse di Feccia (piani 1-3, 4-6, 7-9): nemici normali (uno solo per scontro), duri, boss e l'ultimo boss. quante: se ne portano dietro; usi: quante volte ognuna; soglia: quanto ti devono dare fastidio per usarle (cala: ogni turno si accontentano di meno).
  // Poi quanto fanno: passi e riccio in parte della tua vita, punte: quante volte al massimo, duro: quanta vita gli toglie al massimo un colpo (duri, boss), testamento: cura e Forza agli altri
  contro: { quante: [[0, 1, 1, 1], [0, 1, 2, 2], [1, 2, 3, 3], [2, 2, 3, 3]], usi: [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 2], [2, 2, 2, 2]], soglia: [3.5, 3, 2.5, 2.5], cala: 0.85, passi: 0.03, riccio: 0.012, punte: 4, duro: [0.14, 0.03], testamento: [0.3, 2.5] },
  // quante mosse e quante discese deve vedere la cantina prima di conoscerti: poi si apre l'ultima difficoltà
  appunti: { mosse: 500, discese: 3 },
  // le porte a fine piano (vedi patti.js). base: da dove partono rossa e bianca, in punti su cento; tetto: quanto possono fare insieme al massimo. Cosa le sposta: uno scontro senza perdere vita (normale, duro o boss), un boss battuto [rossa, bianca],
  // un piano finito senza porte, il no al diavolo, un fioretto mantenuto o rotto. resa: quante volte l'ultimo si arrende. minimo: sotto questa vita massima il diavolo non scende. ladro: quanto salgono i prezzi dopo un furto; incontri: quanti sono di quelli che spostano l'ago; scelte: quanto pesano le loro scelte
  patti: { base: [2, 5], tetto: 60, pulito: 1, pulitoDuro: 3, boss: [4, 4], vuoto: [3, 3], rifiuto: 16, mantenuto: 16, rotto: 6, resa: 0.07, minimo: 24, ladro: 0.35, incontri: 0.25, scelte: 0.45 },
  // LA DISCESA IN DUE. nemici: quanto moltiplicano vita e danni (normali, duri, boss; il boss doppio ha già la vita divisa). folla: quanto spesso ai gruppi piccoli si aggiunge uno. exp: quanta ne prende ognuno rispetto a chi scende da solo.
  // rialza: con quanta vita si rialza chi è caduto, se l'altro vince. fiasca: sorsi in più. tappi: quanti in più. lascia: [base, in più ogni tre piani] o percento.
  // boss: da che turno si passano le mosse, ogni quanti turni, e quanta Forza prende chi resta solo
  due: { nemici: { normale: [[1.6, 1.5], [1.5, 1.35], [1.4, 1.25], [1.3, 1.1]], elite: [[1.8, 1.5], [1.7, 1.35], [1.6, 1.25], [1.5, 1.15]], boss: [[1, 1], [0.8, 0.8], [0.9, 0.95], [0.9, 0.9]] }, folla: 0.5, exp: 0.7, rialza: 0.25, fiasca: 1, tappi: 1.3, lascia: { diva: 50, dottore: [3, 2], zolfo: [3, 2], ctrlz: 50, tempera: [2, 1] }, boss: { dal: 2, ogni: 2, rabbia: 1.5 }, duri: { 'campanona+temporale': 0.85, 'fuochi+maestro': 0.88, 'cecita+colonia': 0.9, 'forno+servizio': 0.92 }, // i boss che insieme erano troppo
    legami: { annulla: 0.2, insieme: 10, dottori: 1, volte: 4, catena: 40, assistenza: [4, 3], gara: 20, anatomia: 12, cure: 50, telo: 6 } }, // i legami tra i personaggi, in due.js
  // le scelte dei punti forti: non riescono sempre. Su cento: da dove si parte con 10, quanto vale ogni punto, quanto ogni livello, minimo e massimo
  prove: { base: 22, punto: 7, piu: 4, livello: 1, min: 15, max: 88 },
  // le caratteristiche negli scontri (car.js). punto: quanto picchia di più l'arma per ogni punto oltre "pari"; minimo: più piano di così no. armi: quanto pesa di più, tra le scelte, trovare un'arma. zaino: quante armi di scorta. oste: ogni quanto compare (piani 1-3, 4-6, 7-9, 10-12), entro quale piano arriva di sicuro, prezzi [base, in più a piano]
  // la velocità, in due: chi agisce prima in ogni giro. Un eroe va veloce quanto la sua Destrezza. Un nemico parte da base, cresce di piano a ogni piano, e più è leggero rispetto a quelli del suo posto più è svelto (scarto, fino a massimo). suoi: chi fa eccezione
  vel: { base: 11, piano: 1.4, scarto: 3, massimo: 4, suoi: { lumacone: -5, pepita: -3, fungo: -2, armatura: -2, lapide: -3, monaco: 2, ombra: 3, occhi: 2, cavallo: 4, autoscontro: 4, ragna: 2, rider: 4, drone: 3, pecora: -2, giostra: 2 } },
  // cosa fa ogni caratteristica da sola, qualunque arma tu abbia: quanto per ogni punto sopra zero (10). La vita conta solo i punti messi e i cimeli. gradini: a quanto cambia la Tecnica dell'arma
  doti: { zero: 10, gradini: [20, 26, 32], for: { colpo: 0.012, vita: 1 }, des: { schiva: 0.005, tetto: 0.15 }, cos: { vita: 4, guardia: 0.012 }, int: { tecnica: 0.012, ricarica: 10 }, sag: { mali: 0.03, tuoi: 0.025, tetto: 0.6 }, car: { critico: 0.007, monete: 0.02, prezzi: 0.008, tetto: 0.25 } },
  car: { on: 1, punto: 0.033, pari: 14, minimo: 0.8, armi: 6, libera: 22, tua: 3, suoi: 2.6, nemici: [[1.03, 1], [1.12, 1.04], [1.2, 1.07], [1.2, 1.07]], due: [[1.03, 1], [1.12, 1.04], [1.2, 1.07], [1.2, 1.07]], // in due (0: spento): quanto crescono i nemici quando si scende in coppia
    oste: { quando: [0.16, 0.45, 0.6, 0.6], entro: 4, reset: [35, 5], punto: [55, 9], arma: [60, 10], fondi: [40, 0] } },
  // monete: da, a, in più per ogni giro di tre piani
  oro: { normale: [9, 14, 3], elite: [26, 34, 5], boss: [60, 60, 15] },
  // ritocchi per posto, sopra a quelli per piano: [vita, danni] di normali, duri e boss
  posti: { riapertura: { normale: [2.35, 1.38], elite: [2.35, 1.38], boss: [2.35, 1.14] }, paradiso: { normale: [2.2, 1.25], elite: [2.2, 1.25], boss: [2.1, 1.02] }, campanile: { normale: [1.12, 1.12], elite: [1.24, 1.2], boss: [1.08, 1.06] }, inferno: { normale: [2.2, 1.25], elite: [2.2, 1.25], boss: [2.1, 1.02] } },
  // vita (hp) e danni (mo) dei nemici, piano per piano
  tara: {
    normale: { hp: [1.87, 2.46, 0, 4.4, 5.5, 0, 9.5, 11.4, 0, 12.6, 14.2, 0], mo: [1.2, 1.47, 0, 1.87, 2.15, 0, 3.12, 3.66, 0, 3.8, 4.2, 0] },
    elite: { hp: [1.99, 2.81, 2.81, 4.5, 5.3, 5.9, 9.3, 10.4, 10.7, 11.4, 12.4, 12.8], mo: [1.53, 1.8, 1.8, 2.34, 2.59, 2.88, 3.71, 4.22, 4.39, 4.5, 4.9, 5.1] },
    boss: { hp: [0, 0, 2.7, 0, 0, 5.7, 0, 0, 9.1, 0, 0, 11], mo: [0, 0, 1.62, 0, 0, 3.08, 0, 0, 5.2, 0, 0, 5.9] },
  },
};
