// Le voci dei personaggi: cosa dicono all'osteria, cosa racconta l'oste di loro, come si liberano, come va a finire.
import { TITOLI_C, FINI_C, DOPO_C } from './campanile.js';
import { TITOLI_I, FINI_I, DOPO_I } from './inferno.js';
import { TITOLI_P, FINI_P, DOPO_P } from './paradiso.js';
import { TITOLI_R, FINI_R, DOPO_R } from './riapertura.js';
import { VOCI_K } from './coppia_testi.js';
import { VOCI_S } from './sarta_testi.js';
import { VOCI_L } from './lampionaio_testi.js';
import { VOCI_M } from './meteo.js';
import { VOCI_Q } from './custode_testi.js';
export const VOCI = {
  diva: {
    numero: 'Replica',
    osteria: ['«Il pubblico di laggiù è morto. Però attento.»', '«Il nero sta bene con tutto. Soprattutto con il buio.»', '«Nana non è cattiva. È esigente.»', '«Se devo morire in scena, che almeno ci sia la luce giusta.»', '«Il segreto è cadere in piedi. Me l\'ha insegnato lei.»', '«Ho recitato per spettri, topi e un impresario. I topi erano i più educati.»'],
    indizi: ['Laggiù gira una gatta nera. Se ti siedi un po\' con lei, non la perdi più.', 'Verso il settimo piano, certe notti, si sente applaudire. Io lì non ci vado.', 'Una volta avevamo un\'attrice. Una sera è scesa a prendere il vino. La gatta l\'aspetta ancora.'],
    persa: ['È risalita dalla botola con lo strascico strappato. Ha detto solo: «Pubblico difficile».', 'La Primadonna dice che era una prova generale. Io non discuto con chi ha un gatto così.', 'Nana è tornata su per prima. Quando fa così, preparo l\'acqua calda.'],
    vinta: ['Ha fatto l\'inchino a una sala vuota. E giuro che qualcuno ha applaudito.', 'Il Re è andato? Peccato. Era l\'unico, laggiù, con un po\' di presenza scenica.'],
    spiriti: { brace: 'Quel vestito è infiammabile, tesoro.', muffa: 'Mangia, che sei pallida.', brina: 'Con quel gatto in braccio stai al caldo, eh.', bottaio: 'Il palco? L\'ho fatto io. Scricchiola apposta.', sete: 'Tutta in nero? Siamo quasi parenti.', lampo: 'Alle luci di scena ci penso io.', eco: 'Bis... bis... bis...', topo: 'Tieni ferma quella bestia. Per favore.' },
    cade: ['Sipario', 'Per stasera basta così.'],
    fine: ['Cala il sipario', p => `È finita al piano −${p}. Nana la tira su per lo strascico, un gradino alla volta. Domani si replica.`],
    trionfo: 'La Primadonna fa l\'inchino a una sala vuota, e Nana risale nove piani con la bottiglia tra i denti. La stappano davanti all\'oste. È aceto. Applausi.',
    grotte: { fine: 'Sua Cecità applaude dalla parte sbagliata, poi crolla con molta classe. La Primadonna fa l\'inchino lo stesso, e Nana risale nove piani al buio con la bottiglia tra i denti. La stappano davanti all\'oste. È aceto. Bis.', dice: ['Ha recitato al buio per uno che non ci vede. Dice che è stato il suo pubblico più attento.'] },
    fini: {
      cristallo: 'Il Cuore si ferma a metà di una battuta. La Primadonna gli chiude la scena con un inchino, e Nana si porta su una scheggia che luccica. La bottiglia la stappano davanti all\'oste. È aceto, però che riflessi.',
      colonia: 'I pipistrelli se ne vanno uno alla volta, come il pubblico quando si accendono le luci. Nana ne tiene in bocca uno e fa l\'indifferente. La bottiglia la stappano davanti all\'oste. È aceto. Sipario.',
      giudice: 'La Primadonna recita l\'arringa della vita. Il Giudice si alza in piedi per applaudire, e così perde la causa. Nana si è già addormentata dentro la sua parrucca. La bottiglia è aceto: l\'accusa non ha altre domande.',
      fondo: 'Il Fondo conosce tutte le sue battute, quindi lei improvvisa. Sette occhi la guardano fino all\'ultima scena, e si chiudono uno per volta. La Primadonna fa un inchino solo, piccolo. Poi risale con Nana in spalla e l\'ultima bottiglia. È vino. Vino vero. Nana annusa il tappo e approva.',
      pozzo: 'Quello del Pozzo affonda con un gorgheggio lunghissimo. La Primadonna, che di acuti se ne intende, gli concede il bis. Nana non si è bagnata nemmeno una zampa. La bottiglia, invece, è aceto.',
    },
    libera: { fig: 'diva_nana', t: 'Libera', p: 'I fili cadono. Il sorriso dipinto le scivola dal viso e si rompe sul palco. Nana le salta in braccio e fa le fusa così forte che tremano le candele.', b: 'Ogni notte lo stesso finale. Tu almeno hai improvvisato.', n: 'La Primadonna ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lei.', ok: 'Sipario', fx: 'applausi', premio: ['Dal baule di scena', '«Prendi quello che vuoi. Tanto qui dentro è tutto finto.»'] },
  },
  dottore: {
    numero: 'Intervento',
    osteria: ['«Tecnicamente è un successo. Praticamente, preferirei non essere ripreso.»', '«Quale braccio è il mio? Bella domanda. Prossima domanda.»', '«La biotecnologia è semplice: prendi una cosa viva e la fai pentire.»', '«Se vedi un orecchio in giro, è mio. O lo diventa.»', '«Ho una laurea. È quella che uso per tenere ferma la porta.»', '«Il topo stava meglio prima? Il topo adesso morde il doppio. Dimmi tu.»'],
    indizi: ['C\'era un dottore, qui. Scendeva a prendere i pezzi. Un giorno i pezzi hanno preso lui.', 'Di notte si sente una sega. Poi qualcuno che dice «ops». Se sotto ne stendi due di quelli grossi, ti avvicini.', 'Un mio cliente è tornato su con un braccio in più. Non si lamenta: porta due boccali per volta.'],
    persa: ['Il dottore è risalito a pezzi. Lui dice che è normale, li ha numerati.', 'Ha chiesto un cacciavite e un amaro. In quest\'ordine.', 'È tornato con una gamba che non era la sua. Ho fatto finta di niente.'],
    vinta: ['Ha battuto il Re e voleva portarsene su un pezzo. Gli ho detto di no. Credo che l\'abbia fatto lo stesso.', 'Dice che il Re Feccia, tecnicamente, era un paziente.'],
    spiriti: { brace: 'Quel braccio lo scaldo o lo saldo?', muffa: 'I punti non bastano. Ci vuole la muffa buona, quella verde.', brina: 'Ghiaccio sulla ferita. E anche sul resto.', bottaio: 'Bei cerchi di ferro, dottore. Li ho riconosciuti: sono miei.', sete: 'Quando opera, mi chiami. Porto il bicchiere.', lampo: 'Libera! ... Scherzavo. No, non scherzavo.', eco: 'Dica trentatré... trentatré... trentatré...', topo: 'Quella coda è di mio cugino. Vabbè, tenetela.' },
    cade: ['Ora del decesso', 'Più o meno adesso.'],
    fine: ['L\'intervento non è riuscito', p => `È finita al piano −${p}. Le braccia tornano su per prime, trascinando il resto. Domani si ricuce.`],
    trionfo: 'Il Dottor Innesto compila il referto: «paziente deceduto, dottore quasi». Risale nove piani su tre gambe, con una bottiglia sotto ogni braccio. Ne ha quattro. È tutto aceto.',
    grotte: { fine: 'Il Dottor Innesto visita Sua Cecità: «ci vede benissimo, è che non vuole». Risale nove piani su tre gambe, con una bottiglia sotto ogni braccio. Ne ha quattro. È tutto aceto.', dice: ['Dice che quello laggiù aveva solo bisogno di un paio di occhiali. Gli ha lasciato il conto.'] },
    fini: {
      cristallo: 'Il Dottor Innesto dichiara l\'arresto cardiaco, poi prova a rianimarlo per abitudine. Risale nove piani su tre gambe, con una bottiglia sotto ogni braccio. È tutto aceto. Però adesso sa come si monta un cuore.',
      colonia: 'Il Dottor Innesto ne conta novecentonovantanove, poi si controlla il camice. Risale nove piani su tre gambe e con due ali nuove, che non sa ancora usare. Le bottiglie sono quattro. È tutto aceto.',
      giudice: 'Il Dottor Innesto deposita una perizia di trecento pagine: il Giudice, tecnicamente, è morto da due secoli. Udienza tolta. Risale nove piani su tre gambe, con quattro bottiglie. È tutto aceto, firmato e timbrato.',
      fondo: 'Il Dottor Innesto cerca il pezzo buono, ma sono tutti pezzi di qualcun altro. Allora gli chiude gli occhi uno per uno, con delicatezza, e per una volta non si tiene niente. Nella bottiglia c\'è vino. Vino vero. Lo assaggia due volte, per la scienza.',
      pozzo: 'Il Dottor Innesto gli stringe tutte e due le mani, poi se ne tiene una. Risale nove piani su tre gambe, con una bottiglia per braccio. Le braccia adesso sono cinque. È tutto aceto.',
    },
    libera: { fig: 'dottore', t: 'Dimesso', p: 'L\'ultima cinghia cede. Lui si alza, si conta le mani, arriva a tre e sembra soddisfatto. Del Paziente raccoglie un bullone e se lo avvita addosso.', b: 'Tecnicamente è un successo.', n: 'Il Dottor Innesto ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lui.', ok: 'Grazie, dottore', fx: 'trapano', premio: ['Dal carrello dei ferri', '«Prenda, prenda. È quasi tutto sterile.»'] },
  },
  zolfo: {
    numero: 'Esperimento',
    osteria: ['«Stavolta non dovrebbe esplodere.»', '«Le istruzioni le leggo sempre. Dopo.»', '«Il blu è per la calma. Il rosso è per quando finisce il blu.»', '«Se fa le bolle è vivo. Se non le fa, lo era.»', '«Le sopracciglia ricrescono. In media.»', '«In chimica non esistono errori. Solo odori nuovi.»'],
    indizi: ['Mastro Zolfo diceva che l\'alambicco là sotto si poteva usare meglio. L\'alambicco non era d\'accordo.', 'Il cartello dice «dentro uno, fuori un altro». Nessuno ha mai provato a buttarci tre spiriti insieme. Quasi nessuno.', 'Ogni tanto dal tombino esce fumo viola. Io ci tengo calda la minestra.'],
    persa: ['È tornato su senza sopracciglia. Dice che erano un prototipo.', 'Il becher è intero. Lui un po\' meno.', 'Ha detto «interessante» ed è svenuto sul bancone.'],
    vinta: ['Ha sciolto il Re Feccia in un bicchiere. Poi voleva farmelo assaggiare.', 'Dice che il Re era acido, pH due. Io l\'avevo sempre sospettato.'],
    spiriti: { brace: 'Collega! Non ti avvicinare. No, sul serio, non ti avvicinare.', muffa: 'La penicillina l\'ho inventata io. Nemmeno un grazie.', brina: 'Versa piano, che si spacca il vetro.', bottaio: 'Nelle mie botti ci metti solo vino. Promettilo.', sete: 'Quello verde si beve? Peccato. L\'ho già bevuto.', lampo: 'Metti il dito lì. No, più in là. Ecco.', eco: 'Bum... bum... bum...', topo: 'Io la cavia non la faccio. Ho un tariffario.' },
    cade: ['Bum', 'Era quella sbagliata.'],
    fine: ['È esploso qualcosa', p => `È finita al piano −${p}. Dal tombino escono una nuvola viola, poi lui, poi una scarpa. Domani si riprova, con meno giallo.`],
    trionfo: 'Mastro Zolfo versa una goccia sul Re Feccia, che si scioglie ringraziando. Risale nove piani con la bottiglia, la analizza davanti a tutti e annuncia il risultato: aceto. Purezza novantanove per cento.',
    grotte: { fine: 'Mastro Zolfo offre a Sua Cecità un collirio di sua invenzione. Funziona per un secondo intero, poi esplode tutto. Risale nove piani con la bottiglia, la analizza davanti a tutti e annuncia il risultato: aceto. Con tracce di talpa.', dice: ['È tornato su con un collirio. Io non gliel\'ho chiesto. Io non lo compro.'] },
    fini: {
      cristallo: 'Mastro Zolfo trova la nota giusta con un bicchiere bagnato, e il Cuore va in mille pezzi. Anche il bicchiere. Anche gli occhiali. Risale nove piani a tentoni e annuncia il risultato: aceto, con un retrogusto di quarzo.',
      colonia: 'Mastro Zolfo accende qualcosa di molto puzzolente, e la Colonia decide all\'unanimità di cambiare casa. Risale nove piani inseguito dall\'odore, analizza la bottiglia e annuncia il risultato: aceto. In confronto, profuma.',
      giudice: 'Mastro Zolfo presenta una prova nuova. La prova esplode. Il Giudice è costretto ad ammetterla. Risale nove piani senza sopracciglia e annuncia il risultato delle analisi: aceto. Stavolta sotto giuramento.',
      fondo: 'Mastro Zolfo lo analizza: tre parti di rancore, due di memoria, una di sughero. Mescola piano, e il Fondo si schiarisce fino a sparire. Nella bottiglia c\'è vino. Rifà l\'analisi sei volte. È proprio vino.',
      pozzo: 'Mastro Zolfo versa nel pozzo una bustina di qualcosa. L\'acqua diventa gelatina, e Quello del Pozzo pure. Gusto menta. Risale nove piani e annuncia il risultato: aceto. La gelatina invece non è male.',
    },
    libera: { fig: 'zolfo', t: 'Distillato', p: 'La Cosa si affloscia. Diventa una pozza, poi un paio di stivali, poi un uomo intero con i capelli che fumano. Era dentro l\'alambicco da chissà quanto.', b: 'Stavolta non dovrebbe esplodere.', n: 'Mastro Zolfo ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lui.', ok: 'Allontanati piano', fx: 'scoppio', premio: ['Dalla sua bandoliera', '«Tieni. Se cambia colore, lancialo.»'] },
  },
  ctrlz: {
    numero: 'Versione',
    osteria: ['«Sul mio computer funziona.»', '«Non è un Bug. È una funzione che nessuno ha chiesto.»', '«Ho spento e riacceso. Adesso sono due.»', '«L\'ho fatto con l\'IA. Lei ha scritto il codice, io ho scritto \"grazie\".»', '«Il cliente voleva il logo più grande. Adesso il sito è solo il logo.»', '«Non dormo. Mi metto in sospensione.»'],
    indizi: ['Da quando qualcuno è arrivato in fondo, certi muri là sotto lampeggiano. Ho chiamato il muratore. Lui ha chiamato l\'assistenza.', 'Un muro ogni tanto non si carica bene. Se lo tocchi fa «bzz». Al terzo, dicono, si apre qualcosa.', 'C\'è uno che bussa da dentro il menù del giorno. Per ora l\'ho girato.'],
    persa: ['È tornato su dicendo che da lui funzionava.', 'Ha chiesto di ricominciare dall\'ultimo salvataggio. Gli ho dato una birra.', 'Dice che il problema stava tra la sedia e la tastiera. La sedia era vuota.'],
    vinta: ['Ha chiuso il Re Feccia con tre tasti. Il tavolo ancora non risponde.', 'Ha vinto, ha fatto un aggiornamento, e adesso il vino sa di lampone. Nessuno sa perché.'],
    spiriti: { brace: 'Ti scaldi in fretta. Hai provato a pulire la ventola?', muffa: 'Ci siamo già visti. Nella tazza dietro il tuo schermo.', brina: 'Si è bloccato tutto. Di solito sono io. Stavolta no.', bottaio: 'Le mie doghe vanno a capo dritte. Le tue righe no.', sete: 'Quanti caffè oggi? No, dimmelo tu: io conto solo in litri.', lampo: 'La presa era quella. Quella lì. Ecco, adesso lo sai.', eco: 'Copia... incolla... incolla... incolla...', topo: 'Ne tieni uno in mano tutto il giorno e gli premi la schiena. Ne dobbiamo parlare.' },
    cade: ['Errore', 'Riprova. Oppure spegni e riaccendi.'],
    fine: ['Non risponde', p => `Si è bloccato al piano −${p}. Dal tombino sale una rotellina che gira. Domani si riavvia: di solito basta.`],
    trionfo: 'Ctrl+Z guarda il Re Feccia, guarda la tastiera, preme due tasti. Il Re Feccia torna com\'era cent\'anni prima: un tappo. Se lo mette in tasca e risale nove piani con la bottiglia. «Era un problema noto», dice.',
    grotte: { fine: 'Ctrl+Z alza la luminosità al massimo. Sua Cecità si copre gli occhi che non ha e si spegne. Lui risale nove piani con la bottiglia e chiude la segnalazione: «Schermo nero. Risolto».', dice: ['Dice che il problema era la luminosità dello schermo. Per lui è sempre quello.'] },
    fini: {
      cristallo: 'Ctrl+Z misura il battito: un colpo al secondo, da diecimila anni. Era l\'orologio di sistema. Lo mette all\'ora legale e risale con la bottiglia. È aceto, ma puntualissimo.',
      colonia: 'Ctrl+Z trova quello che decide per tutti, lo sposta nello spam, e gli altri novecentonovantanove smettono di arrivare. Risale nove piani con la bottiglia e la casella vuota. È aceto.',
      giudice: 'Il Giudice chiede se ha qualcosa da dichiarare. Ctrl+Z gli passa i termini di servizio: quarantamila righe. È ancora lì che legge. Lui intanto è risalito con la bottiglia. È aceto. Accetta tutto.',
      fondo: 'Ctrl+Z trova finalmente dove stavano salvati tutti gli errori. Seleziona tutto, poi ci ripensa: ne tiene uno, per ricordo. Il Fondo si spegne senza chiedere se è sicuro. Nella bottiglia c\'è vino. Vino vero. Fa una copia di riserva.',
      pozzo: 'Ctrl+Z guarda giù e vede subito il problema: una perdita di memoria. Chiude il rubinetto, e Quello del Pozzo si scorda perché era arrabbiato. Lui risale con la bottiglia. È aceto. Se lo scorda anche lui.',
    },
    libera: { fig: 'ctrlz', t: 'Sbloccato', p: 'Il Bug si chiude con un «ding». Lo schermo si apre come una porta e ne esce un tizio con la felpa, la tastiera sotto il braccio e tre giorni di barba. Era dentro da un aggiornamento.', b: 'Sul mio computer funziona.', n: 'Ctrl+Z ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lui.', ok: 'Salva ed esci', fx: 'riavvio', premio: ['Dal suo cestino', '«Prendi. L\'avevo cancellato, ma il cestino chi lo svuota?»'] },
  },
  tempera: {
    numero: 'Opera',
    osteria: ['«Non toccare, è ancora fresco.»', '«Quello non è un errore. È il mio stile.»', '«Ti ho fatto il ritratto. Somiglia più di te.»', '«Il naso arriva. Non mettermi fretta.»', '«Rosso vino. Che domande.»', '«Un quadro non si finisce. Si scappa.»'],
    indizi: ['Ci sono dei quadri storti, là sotto. L\'ultimo che ha lasciato perdere adesso è una natura morta.', 'Ne raddrizzi uno, sospira. Ne raddrizzi due, ti sorride. Al terzo, dicono, ti chiede di aprire.', 'Una signora a olio mi ha ordinato un bicchiere d\'acqua. Era appesa in corridoio.'],
    persa: ['È tornata tutta blu. Dice che è un periodo. Per me sono lividi.', 'La tela è rimasta giù. Lei dice che si finisce da sola.', 'Ha pagato il conto con uno schizzo sul tovagliolo. Il tovagliolo vale più dell\'osteria.'],
    vinta: ['Ha fatto il ritratto al Re Feccia. Lui si è visto ed è svenuto.', 'Il Re Feccia adesso è appeso in salotto. Di profilo, che gli dona.'],
    spiriti: { brace: 'Bel rosso. Se ne vuoi ancora, avvicina la manica.', muffa: 'Quel verde è mio. Nei tubetti non lo trovi.', brina: 'Un quadro tutto bianco. L\'ho fatto io, l\'inverno scorso. Costa un occhio.', bottaio: 'Le cornici te le faccio io. Ma le appendi dritte.', sete: 'Quel bicchiere: è il bianco o l\'acqua dei pennelli? Fa lo stesso.', lampo: 'Fermi tutti, la foto. Ecco. Uno si è bruciato.', eco: 'Una copia... di una copia... di una copia...', topo: 'Il ritratto fammelo di profilo. Le orecchie sono due, contale.' },
    cade: ['Macchia', 'Era ancora fresca.'],
    fine: ['Natura morta', p => `Si è seduta un attimo al piano −${p} e qualcuno l'ha incorniciata. Domani si scrosta e ricomincia, con un'altra luce.`],
    trionfo: 'Madama Tempera finisce il ritratto del Re Feccia con un ultimo tocco sul naso. Il Re si guarda, si trova bellissimo ed entra nel quadro da solo. Lei lo gira contro il muro, prende la bottiglia e risale. Adesso vale tantissimo.',
    grotte: { fine: 'Madama Tempera fa il ritratto a Sua Cecità e glielo descrive a voce. Lui si commuove, ci cammina dentro e non esce più. Lei lo appende al buio, dove sta meglio, prende la bottiglia e risale.', dice: ['Ha fatto il ritratto a uno che non può vederlo. È l\'unico cliente che non si è lamentato del naso.'] },
    fini: {
      cristallo: 'Madama Tempera raccoglie i cristalli, li pesta nel mortaio e ne fa quattro colori che non esistono. Con quelli dipinge l\'etichetta della bottiglia. Dentro c\'è aceto. L\'etichetta, però, è già in un museo.',
      colonia: 'Madama Tempera chiede alla Colonia di stare ferma un minuto. Nessuno ci riesce, e si offendono a morte. Il quadro si intitola «Movimento». La bottiglia sa di aceto, il quadro anche: l\'ha usata per diluire.',
      giudice: 'Madama Tempera gli fa il ritratto durante l\'udienza. Il Giudice chiede che gli si tolga il doppio mento. Respinto. Lei risale nove piani con la bottiglia e il verdetto: aceto, ma di carattere.',
      fondo: 'Madama Tempera gli fa l\'ultimo ritratto: sette occhi, e per la prima volta tutti chiusi. È venuto bene. Lo appende lì sotto, dove non lo vedrà nessuno. Nella bottiglia c\'è vino. Vino vero, rosso scuro. Ci firma il quadro.',
      pozzo: 'Madama Tempera sciacqua i pennelli nel pozzo. Tutti e quaranta. Quello del Pozzo diventa color fango, si guarda, e va a nascondersi. Lei risale con la bottiglia. È aceto: perfetto per pulire le setole.',
    },
    libera: { fig: 'tempera', t: 'Restaurata', p: 'Il Critico si sbriciola in tre puntini di sospensione. La vernice si crepa, e dalla cornice esce una signora con quaranta colori sul grembiule e un pennello più alto di lei. L\'avevano appesa per sbaglio.', b: 'Non toccare, è ancora fresco.', n: 'Madama Tempera ti aspetta all\'osteria: dalla prossima discesa puoi scegliere lei.', ok: 'Pulisciti le scarpe', fx: 'cornice', premio: ['Dalla sua valigetta', '«Prendi. Se qualcuno chiede, è autentico.»'] },
  },
};
export const OSTE = {
  primo: 'Sei quello nuovo? Bene. La scopa è lì. La cantina pure. Se senti masticare, non è il vino.',
  molla: [n => `${n} è risalito coi piedi suoi. Qui dentro fa notizia.`, 'Già su? La cantina ci è rimasta male.', 'Tornare indietro non è vigliaccheria. È che l\'aceto lo paghi lo stesso.'],
  morto: [n => `${n} non è tornato. Peccato, mi doveva due caffè. Avanti il prossimo.`, n => `Ho sentito urlare ${n}. Poi più niente. Tu urla meno, che ho clienti.`, n => `Se laggiù incontri ${n}, digli che è licenziato.`, n => `${n} aveva detto «torno subito». Lo dicono tutti.`, n => `Ho messo la giacca di ${n} tra gli oggetti smarriti. Ti sta?`],
  vinto: ['Ah, sei tornato. Hai preso il vino? No? E allora riscendi.', 'Il Re è andato? Ne arriva sempre un altro. È il problema dei fondi.'],
  grotte: { fine: nome => `Sua Cecità non ha visto arrivare la fine. ${nome} risale nove piani a tentoni, con una bottiglia impolverata sotto il braccio. La stappa davanti all'oste. È aceto.`, dice: ['Hai battuto il Re dei Talponi? E lui lo sa? Perché secondo me non se n\'è accorto.', 'Sei tornato con la terra fin nelle orecchie. Pulisciti, che ho clienti.'] },
  // gli altri quattro finali: dipendono da chi c'era in fondo
  titoli: { cristallo: 'Non batte più', colonia: 'Mille di meno', giudice: 'Assolto', pozzo: 'Il pozzo tace', fondo: 'Hai visto il fondo' },
  fini: {
    cristallo: nome => `Il Cuore dà un ultimo colpo, poi sta zitto. ${nome} risale nove piani con una bottiglia impolverata sotto il braccio e un silenzio nuovo nelle orecchie. La stappa davanti all'oste. È aceto.`,
    colonia: nome => `I mille pipistrelli si guardano, e per la prima volta non sono d'accordo. Se ne vanno in mille direzioni. ${nome} risale nove piani con i capelli dritti e una bottiglia impolverata sotto il braccio. È aceto.`,
    giudice: nome => `Il Giudice batte il martelletto un'ultima volta e, già che c'è, si condanna da solo. ${nome} risale nove piani, libero per mancanza di giudici, con una bottiglia impolverata sotto il braccio. È aceto.`,
    fondo: nome => `Il Fondo si spegne un occhio alla volta. Gli ultimi due ti guardano ancora un po', poi si chiudono anche loro. Adesso lì sotto non si ricorda più niente nessuno. ${nome} risale nove piani con l'ultima bottiglia, e la stappa davanti all'oste. È vino. Vino vero.`,
    pozzo: nome => `Quello del Pozzo va giù, e stavolta il tonfo non arriva mai. ${nome} risale nove piani con un secchio in testa e una bottiglia impolverata sotto il braccio. La stappa davanti all'oste. È aceto.`,
  },
  dopo: {
    cristallo: ['Da stanotte non sento più battere sotto il pavimento. Mi ci ero affezionato.', 'Hai spento il Cuore? E io adesso con che cosa mi sveglio?'],
    colonia: ['Mi sono entrati in cucina mille pipistrelli. Hanno ordinato tutti la stessa cosa.', 'Se ti si muove il cappello, non è il cappello.'],
    giudice: ['Allora sei innocente. Bene. Il conto di ieri però lo paghi lo stesso.', 'Il Giudice? Una volta mi ha multato l\'insegna. Bevi, stasera offre la giustizia.'],
    fondo: ['È vino. Sono trent\'anni che dico «è aceto», e adesso non so cosa dire. Siediti. Offro io.', 'Hai visto il fondo. E com\'era? No, non dirmelo. Preferisco immaginarlo.'],
    pozzo: ['Nel pozzo adesso c\'è silenzio. E un sacco di monete mie. Ci torni?', 'Quello del Pozzo mi deve trent\'anni di monetine. Gliel\'hai detto?'],
  },
  caso: ['Il topo grosso lo conosco. Paga sempre lui.', 'Mio nonno diceva: mai scendere sotto il terzo piano. Mio nonno è al quarto.', 'Se trovi una bottiglia che parla, tu non risponderle subito.', 'Il segreto è non farsi toccare. L\'altro segreto è non dirlo ai clienti.', 'Quando vedi una crepa nel muro, dalle una spallata. Io ci ho trovato mio cognato.', 'La Guardia non fa vincere. Però fa arrivare a domani.', 'Quattro cose della stessa famiglia e uno cambia faccia. L\'ho visto. Era un cliente fisso, adesso è un formaggio.'],
};
for (const k in FINI_C) if (VOCI[k]) Object.assign(VOCI[k].fini, FINI_C[k]); // il Campanile
Object.assign(OSTE.titoli, TITOLI_C); Object.assign(OSTE.fini, FINI_C.oste); Object.assign(OSTE.dopo, DOPO_C);
for (const k in FINI_I) if (VOCI[k]) Object.assign(VOCI[k].fini, FINI_I[k]); // l'Inferno
Object.assign(OSTE.titoli, TITOLI_I); Object.assign(OSTE.fini, FINI_I.oste); Object.assign(OSTE.dopo, DOPO_I);
for (const k in FINI_P) if (VOCI[k]) Object.assign(VOCI[k].fini, FINI_P[k]); // il Paradiso
Object.assign(OSTE.titoli, TITOLI_P); Object.assign(OSTE.fini, FINI_P.oste); Object.assign(OSTE.dopo, DOPO_P);
Object.assign(VOCI, VOCI_K, VOCI_S); // la Cartomante e l'Astrologo
Object.assign(VOCI, VOCI_L); // il Lampionaio
for (const k in VOCI_M) if (VOCI[k]) Object.assign(VOCI[k].spiriti ||= {}, VOCI_M[k]); // la Pioggia e il Vento
Object.assign(VOCI, VOCI_Q); // la Custode delle Chiavi
for (const k in FINI_R) if (VOCI[k]) Object.assign(VOCI[k].fini, FINI_R[k]); // la Riapertura
Object.assign(OSTE.titoli, TITOLI_R); Object.assign(OSTE.fini, FINI_R.oste); Object.assign(OSTE.dopo, DOPO_R);
