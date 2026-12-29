// Le scelte che restano: ogni cosa fatta in ospedale cambia qualcosa piu' avanti. Idee mie e di Muse.
// b: che cosa cambia nei boss. hp e morso moltiplicano; dorme: turni persi all'inizio; prima: comincia lui; extra: chi gli sta accanto; scoperto: niente paravento; dritto: non ribalta i dadi; cieco: sbaglia spesso.
export const FATTI = {
  firmato: { n: 'Avete firmato il registro', buono: 'Le porte chiuse a chiave si aprono senza tirare: siete del personale.', male: 'Nell\'ultimo scontro il Primario comincia per primo: «siete in servizio».', b: { primario: { prima: 1 } } },
  strappato: { n: 'Avete strappato la pagina del registro', buono: 'Il Primario non sa i vostri nomi: telefona meno spesso.', male: 'In Mensa non vi conosce nessuno: la Gelatina è più dura.', b: { gelatina: { hp: 1.2 } } },
  ignorato: { n: 'Avete lasciato stare il registro', male: 'Dopo il secondo boss si compila da solo, coi vostri nomi. Da lì il telefono squilla più spesso.' },
  orario: { n: 'Avete rimesso l\'orologio', buono: 'I boss rispettano i turni: il primo lo saltano.', male: 'Il Primario è puntuale: telefona più spesso.', b: { caposala: { dorme: 1 }, gelatina: { dorme: 1 }, drago: { dorme: 1 } } },
  fermo: { n: 'Avete fermato l\'orologio', buono: 'Il telefono squilla meno spesso.', male: 'Il Primario non invecchia: più vita nell\'ultimo scontro.', b: { primario: { hp: 1.2 } } },
  campanella: { n: 'Vi siete portati via la campanella', buono: 'Il Drago si distrae a sentirla: perde due turni.', male: 'La Corsia aspetta una risposta: la Caposala picchia più forte.', b: { drago: { dorme: 2 }, caposala: { morso: 1.2 } } },
  acqua: { n: 'Avete portato l\'acqua a chi suonava', buono: 'In Mensa qualcuno vi avvisa: lì cominciate sempre voi.' },
  suona: { n: 'La campanella suona ancora', male: 'La Caposala non sarà sola: arriva un camice ad aiutarla.', b: { caposala: { extra: ['camice'] } } },
  camici: { n: 'Avete messo i camici', buono: 'In Corsia passate davanti ai nemici senza tirare.', male: 'Nell\'ultimo scontro cominciate con 1 Fiato in meno.', b: { primario: { servizio: 1 } } },
  bruciati: { n: 'Avete bruciato i camici', buono: 'Neanche il Primario ha più dove nascondersi: vedrete le sue mosse.', male: 'La Caposala non l\'ha presa bene: ha più vita.', b: { primario: { scoperto: 1 }, caposala: { hp: 1.2 } } },
  finestra: { n: 'Avete buttato giù la finestra murata', buono: 'In Corsia il telefono non prende più.', male: 'Il freddo fa arrabbiare il Drago: picchia più forte.', b: { drago: { morso: 1.2 } } },
  fuori: { n: 'Qualcuno aspetta fuori', buono: 'Il portone d\'ingresso adesso si apre: potete andarvene quando volete.' },
  filo: { n: 'Avete staccato il centralino', buono: 'Il telefono non squilla più.', male: 'Il Primario passa all\'altoparlante: parla più di rado, ma sceglie lui a chi.' },
  deviate: { n: 'Avete girato le chiamate in Mensa', buono: 'Le prossime tre telefonate le prende la Gelatina: a ogni squillo perde vita. Poi il Primario se ne accorge.' },
  spenta: { n: 'Avete spento il fuoco sotto la pentola', buono: 'La Gelatina si indebolisce: meno vita.', male: 'La pressione sale in Caldaie: il Drago comincia per primo.', b: { gelatina: { hp: 0.7 }, drago: { prima: 1 } } },
  sale: { n: 'Avete aggiunto il sale', buono: 'La Gelatina si ferma ad assaggiare: perde due turni.', b: { gelatina: { dorme: 2 } } },
  chiusa: { n: 'La Mensa è chiusa', buono: 'I nemici rimasti in Mensa se ne sono andati.', male: 'La Gelatina è rimasta sola, e ha mangiato tutto lei: più vita.', b: { gelatina: { hp: 1.3 } } },
  caldo: { n: 'Riscaldamento al massimo', buono: 'La Gelatina si scioglie: molta meno vita.', male: 'Il Drago è in forma: picchia più forte.', b: { gelatina: { hp: 0.6 }, drago: { morso: 1.25 } } },
  freddo: { n: 'Riscaldamento spento', buono: 'Il Drago è mezzo spento: molta meno vita.', male: 'La Gelatina col freddo si rassoda: più vita.', b: { drago: { hp: 0.6 }, gelatina: { hp: 1.25 } } },
  carbone: { n: 'Avete dato il carbone alla caldaia', buono: 'Vi tiene al caldo: dopo ogni scontro recuperate più vita.', male: 'Il calore sveglia la Corsia: un gruppo di nemici è tornato.' },
  sbarra: { n: 'Avete sbarrato la bocca della caldaia', buono: 'Il Drago combatte al buio: sbaglia spesso.', male: 'Si gela: dopo gli scontri non recuperate vita.', b: { drago: { cieco: 1 } } },
  tubi: { n: 'Avete sentito il Primario provare il discorso', buono: 'Sapete già come va a finire: nell\'ultimo scontro non potrà girare i dadi.', b: { primario: { dritto: 1 } } },
  urlo: { n: 'Avete gridato nei tubi', buono: 'In ogni reparto un gruppo di nemici è scappato.', male: 'Il Primario ha imparato le vostre voci: resistergli al telefono è più difficile.' },
  tappati: { n: 'Avete tappato i tubi', buono: 'Al telefono si sente male: resistere è più facile.', male: 'Non sentite più arrivare nessuno: i nemici cominciano più spesso.' },
  sedie: { n: 'Avete messo in fila le sedie', buono: 'Il Primario non chiama chi sta seduto in ordine: nei Dormitori riposate il doppio.' },
  bussano: { n: 'Avete bussato alla stanza 7', buono: 'Adesso i nemici bussano prima di entrare: cominciate voi più spesso.' },
  consegne: { n: 'Avete letto il quaderno delle consegne', buono: 'Sapete quando dorme: il prossimo boss lo trovate addormentato, per due turni.' },
  falsa: { n: 'Avete scritto una consegna falsa', buono: 'I nemici dei reparti sono di meno: uno in meno per gruppo.', male: 'Il Primario riconosce la calligrafia: nell\'ultimo scontro picchia più forte.', b: { primario: { morso: 1.15 } } },
  carrello: { n: 'Avete rovesciato il carrello', buono: 'Nei corridoi le trappole sono bloccate.', male: 'La Mensa ha sentito il rumore: la Gelatina comincia per prima.', b: { gelatina: { prima: 1 } } },
  musica: { n: 'Avete suonato col pianoforte', buono: 'Il Primario resta ad ascoltare: telefona molto meno.', male: 'Ha sentito la musica anche la Gelatina: è in forma, e comincia lei.', b: { gelatina: { prima: 1 } } },
  posta: { n: 'Avete spedito una lettera', buono: 'Qualcuno la riceverà: davanti al Primario potrete far entrare una visita.' },
  consegnate: { n: 'Avete consegnato la posta', buono: 'I pazienti vi conoscono: chi esce vi lascia anche un attrezzo.' },
  offerte: { n: 'Avete svuotato la cassetta delle offerte', male: 'La Caposala l\'ha saputo: picchia più forte.', b: { caposala: { morso: 1.2 } } },
  candela: { n: 'Avete acceso una candela', buono: 'Nelle prove la Fortuna vale 20 in più, per tutti.', pr: { fort: 20 } },
  nomi: { n: 'Avete letto i nomi sul muro', buono: 'Il posto si è calmato: in Corsia cominciate sempre voi.' },
  scritti: { n: 'I vostri nomi sono sul muro', buono: 'Chi passa dalla parte del Primario si ricorda di voi: combatte a metà.', male: 'Adesso il posto sa come vi chiamate: il Primario comincia per primo.', b: { primario: { prima: 1 } } },
  guardia: { n: 'Un camice vi fa la guardia', buono: 'La Caposala prima sgrida lui: perde due turni.', b: { caposala: { dorme: 2 } } },
  scolo: { n: 'Avete svuotato il refettorio', buono: 'L\'acqua è finita in Caldaie: il Drago ha molta meno vita.', male: 'Con l\'acqua è sceso anche qualcos\'altro: il Drago non è solo.', b: { drago: { hp: 0.65, extra: ['sugo'] } } },
  cena: { n: 'Avete mandato su la cena', buono: 'Il Primario dorme come un sasso: nell\'ultimo scontro perde due turni.', b: { primario: { dorme: 2 } } },
  luce: { n: 'Avete riacceso le luci', buono: 'Le trappole le riconoscete sempre: due dadi in ogni prova.', male: 'Anche il Primario vi vede meglio: telefona più spesso.' },
  buio: { n: 'Avete staccato la corrente', buono: 'Al buio girare intorno ai nemici è molto più facile: due dadi, vale il migliore.', male: 'Le trappole si vedono solo quando ci siete davanti.' },
  bagno: { n: 'Vi siete fatti il bagno', buono: 'Puliti e pettinati: nelle prove il Carisma vale 15 in più, per tutti.', pr: { car: 15 } },
  cartelle: { n: 'Avete bruciato le vostre cartelle', buono: 'Il Primario non sa più come combattete: picchia meno.', b: { primario: { morso: 0.82 } } },
  venti: { n: 'Avete girato il dado grande', buono: 'Contro il prossimo boss il primo colpo di ognuno è un venti.' },
  turni: { n: 'Sapete gli orari dei cambi turno', buono: 'Arrivate nel momento giusto: la Caposala e il Primario perdono un turno.', b: { caposala: { dorme: 1 }, primario: { dorme: 1 } } },
  interruttore: { n: 'Avete spento la luce in Corsia', buono: 'La Caposala vi cerca al buio: sbaglia spesso.', b: { caposala: { cieco: 1 } } },
  inventario: { n: 'Avete scritto «chiuso per inventario»', buono: 'In Mensa un gruppo di nemici ci ha creduto, e se n\'è andato.', male: 'L\'inventario lo fa la Gelatina, assaggiando: ha un po\' di vita in più.', b: { gelatina: { hp: 1.1 } } },
  ombrello: { n: 'Avete l\'ombrello col manico caldo', buono: 'Ripara dal vapore: il Drago picchia più piano.', b: { drago: { morso: 0.8 } } },
  sonno: { n: 'Sapete quale letto non toccare', buono: 'Quando vi accampate non vi sorprende più nessuno.' },
  riparo: { n: 'Vi portate dietro il paravento', buono: 'Il Primario non è più l\'unico ad averne uno: picchia più piano.', b: { primario: { morso: 0.9 } } },
  lenzuolo: { n: 'Avete un lenzuolo pulito', buono: 'Coprirà i pulsanti: i tre boss piccoli se ne accorgono tardi, e perdono un turno.' },
  vassoio: { n: 'Avete un vassoio caldo', buono: 'È per la Gelatina: mentre mangia perde due turni.', b: { gelatina: { dorme: 2 } } },
  data: { n: 'Sapete il giorno della chiusura', buono: 'Se leggete al Primario la lettera dell\'archivio, vi ascolta più volentieri.' },
  corrente: { n: 'La dispensa è rimasta aperta', buono: 'L\'aria fredda arriva in Caldaie: il Drago ha meno vita.', male: 'La Gelatina al fresco si rassoda: ha più vita.', b: { drago: { hp: 0.85 }, gelatina: { hp: 1.12 } } },
  quarto: { n: 'C\'è un quarto posto a tavola', buono: 'È per il Primario. Quando gli direte chi è, vi ascolterà più volentieri.' },
  badile: { n: 'Avete il badile', buono: 'Fa leva su tutto: nelle prove la Forza vale 15 in più, per tutti.', pr: { for: 15 } },
  secchio: { n: 'Vi portate un secchio d\'acqua', buono: 'È per il Drago: comincia con meno vita.', b: { drago: { hp: 0.8 } } },
  ritmo: { n: 'Sapete quando squilla', buono: 'Vi fate trovare altrove: il telefono squilla più di rado.' },
  debito: { n: 'Avete un conto aperto in Mensa', male: 'La Gelatina vuole essere pagata: ha un po\' di vita in più.', b: { gelatina: { hp: 1.1 } } },
  saldato: { n: 'Avete pagato il conto della Mensa', buono: 'La Gelatina apprezza i clienti puntuali: meno vita, e picchia più piano.', b: { gelatina: { hp: 0.8, morso: 0.85 } } },
  bombole: { n: 'Avete spostato le bombole', buono: 'Il Drago non trova più da bere: picchia più piano.', b: { drago: { morso: 0.8 } } },
  aspira: { n: 'La ventola gira al contrario', buono: 'In Caldaie tira aria contraria: lì i nemici sono Deboli al primo turno.' },
  // chi cade per primo cambia il resto dell'ospedale
  morta_caposala: { n: 'La Caposala è caduta', buono: 'Le celle sono aperte: i pazienti vi lasciano due gettoni invece di uno.', male: 'Nessuno rifà i letti: nei Dormitori non si riposa più.' },
  morta_gelatina: { n: 'La Gelatina è caduta', buono: 'Qui non si mangia più: i nemici sono Deboli al primo turno.', male: 'I distributori sono vuoti.' },
  morta_drago: { n: 'Il Drago è caduto', buono: 'Senza corrente le serrature si aprono: le porte chiuse a chiave non ci sono più.', male: 'Si spengono anche le luci: le trappole si vedono solo quando ci siete davanti.' }
};
// Le scelte. dove: atrio, corsia, mensa, caldaie, oppure tutti. Ogni via: t, s (che cosa succede, in breve), q (caratteristica del dado), si/no (testo e conseguenze)
// Le conseguenze: f (un fatto qui sopra), vita, tutti (vita a tutti), oro, gett, paz, xp, indizio, chiave, lotta, premio, squilla, orologio, mappa
export const SCELTE = {
  registro: { dove: 'inizio', n: 'Il registro delle presenze', fig: 'ev_registro', t: 'È aperto alla pagina di oggi. L\'ultima firma è del Primario, con l\'inchiostro ancora fresco. Sotto c\'è ancora spazio per i vostri nomi.', v: [
    { t: 'Firmate', si: { s: 'Firmate tutti. La pagina si asciuga da sola.', f: 'firmato' } },
    { t: 'Strappate la pagina', q: 'des', si: { s: 'Un colpo solo, senza rumore.', f: 'strappato' }, no: { s: 'Si strappa a metà. E da qualche parte comincia a squillare un telefono.', f: 'ignorato', orologio: 4 } },
    { t: 'Lasciate stare', si: { s: 'Non si firma niente senza leggere. Il registro resta aperto.', f: 'ignorato' } }] },
  orologio: { dove: 'atrio', n: 'L\'orologio del corridoio', fig: 'o_orologio', t: 'Segna le sei meno cinque. La lancetta dei secondi va all\'indietro, piano.', v: [
    { t: 'Lo rimettete a posto', q: 'int', si: { s: 'Fa tic. Da qualche parte tre porte si chiudono a chiave: è finito un turno.', f: 'orario' }, no: { s: 'Riparte, ma corre. Il Primario è già in ritardo e chiama subito.', orologio: 4 } },
    { t: 'Lo fermate del tutto', q: 'des', si: { s: 'Silenzio. È la prima volta dal 1978.', f: 'fermo' }, no: { s: 'La lancetta vi pizzica un dito.', vita: -7 } },
    { t: 'Lo lasciate così', si: { s: 'Due volte al giorno avrà ragione.' } },
    { solo: 'ctrlz', t: 'Lo riporta a cinque minuti fa', si: { s: 'Ctrl+Z, tenuto premuto. L\'orologio torna indietro, e il Primario deve ancora alzarsi dalla sedia.', orologio: -3, gett: 1 } }] },
  quaderno: { dove: 'atrio', n: 'Il quaderno delle consegne', fig: 'o_quaderno', t: 'Compilato fino a ieri. L\'ultima riga dice: «Non svegliare il Primario».', v: [
    { t: 'Lo leggete tutto', q: 'int', si: { s: 'Ci sono gli orari in cui i boss dormono. Lo rimettete esattamente com\'era.', f: 'consegne' }, no: { s: 'Le righe si spostano mentre leggete. A qualcuno gira la testa.', paz: 1 } },
    { t: 'Scrivete una consegna falsa', q: 'car', si: { s: '«Oggi riposo per metà del personale. Firmato: il Primario.» Ci credono.', f: 'falsa' }, no: { s: 'La penna perde. Resta una macchia che somiglia a voi.', orologio: 2 } },
    { t: 'Lo chiudete', si: { s: 'Lui si riapre. Voi no.' } },
    { solo: 'dottore', t: 'Imita la calligrafia di un collega', si: { s: '«Personale a riposo. Firmato: illeggibile.» È la firma più credibile di tutte.', f: 'falsa' } }] },
  campanella: { dove: 'corsia', n: 'La campanella', fig: 'o_campanella', t: 'Un letto vuoto, le lenzuola tirate, una campanella sul comodino. Ogni tanto suona da sola, piano.', v: [
    { t: 'Rispondete', q: 'car', si: { s: 'Una voce educata chiede un bicchiere d\'acqua. Glielo lasciate sul comodino. Il bicchiere si svuota. «Grazie. In Mensa sto attento io.»', f: 'acqua' }, no: { s: 'Rispondete. Rispondono anche i camici.', lotta: ['camice', 'camice'], f: 'suona' } },
    { t: 'La portate via', q: 'des', si: { s: 'In tasca, col batacchio fasciato. In Caldaie farà comodo.', f: 'campanella' }, no: { s: 'Suona come una sirena, poi si rompe.', orologio: 3 } },
    { t: 'La ignorate', si: { s: 'Dietro di voi suona un po\' più forte.', f: 'suona' } },
    { solo: 'garzone', t: 'Grida «arrivo!», e arriva davvero', si: { s: 'Tre bicchieri d\'acqua, un cuscino, un giornale. Mancia: la parola giusta al momento giusto.', f: 'acqua' } }] },
  armadio: { dove: 'corsia', n: 'L\'armadio dei camici', fig: 'armadietto', t: 'Camici puliti, con la targhetta già cucita. Ci sono anche i vostri nomi.', v: [
    { t: 'Li mettete', si: { s: 'Vi stanno benissimo. È questo che preoccupa.', f: 'camici' } },
    { t: 'Li bruciate', q: 'fort', si: { s: 'Una fiammata, e l\'armadio è vuoto. Adesso ognuno è quello che è.', f: 'bruciati' }, no: { s: 'Prendono fuoco. Anche qualcuno di voi.', vita: -10 } },
    { t: 'Chiudete l\'armadio', si: { s: 'Da dentro, qualcuno appende una gruccia in più.' } }] },
  finestra: { dove: 'corsia', n: 'La finestra murata', fig: 'o_finestra', t: 'Mattoni nuovi su una finestra vecchia. Tra un mattone e l\'altro passa della luce vera.', v: [
    { t: 'La buttate giù', q: 'for', si: { s: 'Aria. Aria vera. Chi sentiva le voci, per un po\', sente solo il vento.', f: 'finestra', pazTutti: -1 }, no: { s: 'I mattoni sono nuovi. Le vostre spalle no.', vita: -9 } },
    { t: 'Ascoltate', q: 'sag', si: { s: 'Dall\'altra parte qualcuno aspetta da molto. «Il portone lo tengo aperto io. Quando volete.»', f: 'fuori' }, no: { s: 'Sentite solo il vostro respiro. In quattro.', paz: 1 } },
    { t: 'La lasciate murata', si: { s: 'La luce resta lì. È già qualcosa.' } },
    { solo: 'zolfo', t: 'La scioglie, un mattone alla volta', si: { s: 'Fa le bolle, poi un buco, poi entra il vento. Non chiedetegli con che cosa.', f: 'finestra', pazTutti: -1 } }] },
  pentola: { dove: 'mensa', n: 'La pentola che bolle da sola', fig: 'o_pentola', t: 'È sul fuoco da chissà quando. Dentro c\'è qualcosa che profuma di buono.', v: [
    { t: 'Assaggiate', q: 'cos', si: { s: 'È buona. È davvero buona. Fate il bis.', tutti: 22 }, no: { s: 'Era buona nel 1978.', vita: -9 } },
    { t: 'Spegnete il fuoco', q: 'int', si: { s: 'La valvola giusta era quella blu. In fondo alla Mensa qualcosa si affloscia.', f: 'spenta' }, no: { s: 'Era quella rossa. Uno sbuffo di vapore in faccia.', vita: -9 } },
    { t: 'Aggiungete sale', q: 'fort', si: { s: 'Una manciata, non di più. Da lontano arriva un rumore di cucchiaio.', f: 'sale' }, no: { s: 'Troppo. La pentola si offende e si rovescia.', orologio: 2 } },
    { solo: 'garzone', t: 'La porta via di peso, e serve lui', si: { s: 'Tre piatti fondi, e il bis. Un cameriere resta un cameriere.', tutti: 28 } }] },
  menu: { dove: 'mensa', n: 'Il menù del giorno', fig: 'o_lavagna', t: 'Una lavagna, la data di oggi, tre portate. La terza è stata cancellata e riscritta tante volte.', v: [
    { t: 'Leggete la terza portata', q: 'int', si: { s: 'Sono i vostri nomi, scritti bene. La calligrafia è quella del Primario.', indizio: 1 }, no: { s: 'Più la guardate e più ha senso. Brutto segno.', paz: 1 } },
    { t: 'Cancellate e scrivete «chiuso»', q: 'des', si: { s: 'In tutta la Mensa si sente un sospiro, poi delle sedie sui tavoli.', f: 'chiusa' }, no: { s: 'Il gesso stride. Arriva qualcuno a protestare.', lotta: ['sugo', 'macedonia'] } },
    { t: 'Ordinate il primo', si: { s: 'Arriva. È minestrone. Lo mangiate lo stesso.', tutti: 6 } },
    { solo: 'ctrlz', t: 'Annulla l\'ultima cancellatura', si: { s: 'Sotto la terza portata ce n\'era un\'altra, e sotto un\'altra ancora. In fondo c\'è la verità, scritta piccola.', indizio: 1 } }] },
  valvola: { dove: 'caldaie', n: 'La manopola del riscaldamento', fig: 'o_valvola', t: 'Va da «poco» a «troppo». Comanda tutto l\'ospedale.', v: [
    { t: 'Su «troppo»', q: 'for', si: { s: 'Gira. Dalla Mensa arriva il rumore di qualcosa che cola.', f: 'caldo' }, no: { s: 'Scotta. Molto.', vita: -10 } },
    { t: 'Spegnete tutto', q: 'int', si: { s: 'Un colpo di tosse, poi più niente. Il Drago starnutisce.', f: 'freddo' }, no: { s: 'Avete spento la luce. Non il riscaldamento.', orologio: 2 } },
    { t: 'La lasciate dov\'è', si: { s: 'Segna «giusto». Dal 1978.' } }] },
  bocca: { dove: 'caldaie', n: 'La caldaia che chiede carbone', fig: 'o_bocca', t: 'La bocca si apre e si chiude, piano. Accanto c\'è una pala, e un mucchio di carbone che non cala mai.', v: [
    { t: 'Le date da mangiare', q: 'for', si: { s: 'Mastica. Ringrazia. Dai tubi scende un caldo buono.', f: 'carbone' }, no: { s: 'Voleva la pala. Se l\'è presa.', vita: -8 } },
    { t: 'Le parlate', q: 'car', si: { s: 'Racconta di chi le portava il carbone, prima. Era un tipo strano: rispondeva sempre al telefono.', indizio: 1 }, no: { s: 'È permalosa. Vi sbuffa in faccia.', vita: -8 } },
    { t: 'Le mettete la sbarra', q: 'int', si: { s: 'Silenzio. Il fuoco adesso non vede dove va.', f: 'sbarra' }, no: { s: 'Se l\'è mangiata.', orologio: 2 } },
    { solo: 'garzone', t: 'La pulisce: non lo faceva nessuno dal 1978', si: { s: 'Mezza tonnellata di cenere. La caldaia fa un rutto, e poi un sospiro.', f: 'carbone' } }] },
  tubi: { dove: 'caldaie', n: 'I tubi che ripetono', fig: 'o_tubi', t: 'Portano le voci da un reparto all\'altro, in ritardo e con qualche parola cambiata.', v: [
    { t: 'Ascoltate', q: 'sag', si: { s: 'È il Primario. Prova il discorso per quando arriverete. Lo prova da ore. Si emoziona sempre nello stesso punto.', f: 'tubi' }, no: { s: 'Ascoltate troppo. I tubi vi chiamano per nome.', paz: 1 } },
    { t: 'Gridate dentro', q: 'car', si: { s: '«ISPEZIONE!» In tutti i reparti si sentono dei passi che scappano.', f: 'urlo' }, no: { s: 'Risponde l\'eco. Risponde anche qualcun altro.', lotta: ['fuochista'] } },
    { t: 'Li tappate', q: 'des', si: { s: 'Con uno straccio e un po\' di pazienza. Pace.', f: 'tappati' }, no: { s: 'Lo straccio torna indietro. Con gli interessi.', vita: -7 } },
    { solo: 'diva', t: 'Ci fa dentro un acuto', si: { s: 'L\'acuto fa il giro di tre reparti, e torna più forte. Qualcuno scappa. Qualcuno chiede il bis.', f: 'urlo' } }] },
  centralino: { dove: 'atrio', n: 'Il centralino', fig: 'o_centralino', t: 'Da qui passano tutte le telefonate del Primario. La sedia è consumata da un lato, e ci sono quarantotto anni di tazze di caffè.', v: [
    { t: 'Staccate i fili', q: 'for', si: { s: 'Tutti insieme, come le erbacce. Nel silenzio si sente uno che dice «pronto?».', f: 'filo' }, no: { s: 'Erano attaccati alla corrente. Adesso lo siete anche voi.', vita: -11 } },
    { t: 'Girate le chiamate in Mensa', q: 'int', si: { s: 'Interno tre. D\'ora in poi il Primario parlerà con la Gelatina.', f: 'deviate' }, no: { s: 'Interno sbagliato. Era il suo.', orologio: 5 } },
    { t: 'Guardate le ricevute', q: 'sag', si: { s: 'Le chiamate in partenza e quelle in arrivo hanno la stessa calligrafia.', indizio: 1 }, no: { s: 'Numeri, numeri, numeri. A un certo punto vi rispondono.', paz: 1 } },
    { solo: 'ctrlz', t: 'Annulla l\'ultima chiamata', si: { s: 'L\'ultima chiamata non è mai avvenuta. E la prossima il Primario crede di averla già fatta.', salva: 1, gett: 1 } }] },
  stanza7: { dove: 'corsia', n: 'La stanza 7', fig: 'o_sedie', t: 'La chiave è nella serratura, dal vostro lato. Dentro qualcuno sta mettendo le sedie in fila.', v: [
    { t: 'Date una mano', si: { s: 'Dodici sedie, tutte dritte. Alla fine vi fanno accomodare.', f: 'sedie', tutti: 8 } },
    { t: 'Chiudete e tenete la chiave', q: 'des', si: { s: 'Clic. La chiave apre anche un armadietto lì accanto.', premio: 'cimelio' }, no: { s: 'La sedia più vicina non è d\'accordo.', vita: -8 } },
    { t: 'Bussate e andate via', si: { s: 'Da dentro ribussano. Per educazione.', f: 'bussano' } }] },
  sedia: { dove: 'corsia', n: 'La sedia a rotelle', fig: 'o_rotelle', t: 'Va da sola, lentamente, sempre dalla stessa parte.', v: [
    { t: 'La seguite', q: 'des', si: { s: 'Si ferma davanti a un muro, e aspetta. È il muro sbagliato: quello giusto è accanto, e suona vuoto.', passaggio: 1, gett: 1 }, no: { s: 'Accelera. La perdete, e sbattete contro il muro.', vita: -7 } },
    { t: 'Vi sedete', q: 'cos', si: { s: 'Per un attimo è il 1978: le luci accese, i corridoi pieni. E un uomo solo, che corre a rispondere al telefono.', indizio: 1, mappa: 1 }, no: { s: 'Non vi lascia più scendere. Ci vuole mezz\'ora.', orologio: 3 } },
    { t: 'La lasciate passare', si: { s: 'Vi fa un cenno. O era una ruota storta.' } }] },
  carrello: { dove: 'corsia', n: 'Il carrello delle medicine', fig: 'o_carrello', t: 'Bicchierini numerati, uno per letto. Uno è ancora caldo.', v: [
    { t: 'Assaggiate', q: 'cos', si: { s: 'Acqua e zucchero. Solo acqua e zucchero. Chi ci credeva, adesso ci crede un po\' meno.', pazTutti: -1, tutti: 5 }, no: { s: 'Questo non era zucchero.', vita: -10 } },
    { t: 'Rovesciate tutto', q: 'for', si: { s: 'Un fracasso. I bicchierini finiscono dappertutto, anche dentro le trappole.', f: 'carrello' }, no: { s: 'Il carrello ha le ruote. Voi no.', vita: -8 } },
    { t: 'Lo lasciate dov\'è', si: { s: 'Quando vi girate, i bicchierini sono uno in più.' } }] },
  // --- le altre: con queste, due partite di fila non hanno mai le stesse stanze
  piano: { dove: 'atrio', n: 'Il pianoforte', fig: 'o_piano', t: 'Suona da solo, piano, sempre lo stesso pezzo. Quando arriva alla fine aspetta l\'applauso.', v: [
    { t: 'Suonate con lui', q: 'des', si: { s: 'A quattro mani. In tutto l\'ospedale qualcuno smette di fare quello che stava facendo.', f: 'musica' }, no: { s: 'Una stecca. Il coperchio si chiude, con le dita dentro.', vita: -8 } },
    { t: 'Guardate lo spartito', q: 'int', si: { s: 'Dietro la musica ci sono degli appunti. Parlano del Primario.', indizio: 1 }, no: { s: 'Le note si spostano. Una vi fischia in un orecchio e non esce più.', paz: 1 } },
    { t: 'Applaudite', si: { s: 'Fa un inchino, per quanto può un pianoforte.', tutti: 8 } },
    { solo: 'diva', t: 'Canta lei, e lui accompagna', si: { s: 'Il pianoforte sbaglia apposta, per farla brillare. Applausi da tre reparti.', f: 'musica' } }] },
  posta: { dove: 'atrio', n: 'La cassetta della posta', fig: 'o_posta', t: 'Piena di lettere mai partite. La prima è del 1971, l\'ultima è di ieri.', v: [
    { t: 'Ne spedite una vostra', q: 'car', si: { s: '«Siamo qui. Venite a prenderci.» La buca la inghiotte, e da lontano si sente un motorino che parte.', f: 'posta' }, no: { s: 'Torna indietro subito: destinatario sconosciuto.', orologio: 3 } },
    { t: 'Leggete le altre', q: 'sag', si: { s: 'Quasi tutte dicono: sto bene. Una dice un\'altra cosa.', indizio: 1 }, no: { s: 'A metà della terza vi accorgete che è indirizzata a voi.', paz: 1 } },
    { t: 'Le consegnate a mano', si: { s: 'Ci vuole un po\', ma ogni lettera trova la sua stanza. Qualcuno vi dà la mancia.', oro: 15, orologio: 2, f: 'consegnate' } }] },
  cappella: { dove: 'corsia', n: 'La cappella', fig: 'o_altare', t: 'La porta era gonfia d\'umidità, ma dentro è asciutto. Due candele, una cassetta per le offerte. Qualcuno le tiene accese.', v: [
    { t: 'Aprite la cassetta', q: 'for', si: { s: 'Quarantotto anni di offerte, quasi tutti bottoni. Quasi.', oro: 40, f: 'offerte' }, no: { s: 'Il lucchetto resiste. Il vostro dito no.', vita: -9 } },
    { t: 'Accendete una candela', q: 'sag', si: { s: 'Per chi c\'era. La fiamma sta dritta anche con la corrente.', f: 'candela' }, no: { s: 'Si spegne. Un\'altra. Si spegne. Alla terza si spegne anche la luce nel corridoio.', orologio: 3 } },
    { t: 'Vi sedete un momento', si: { s: 'Dieci minuti di silenzio vero.', tutti: 10 } }] },
  muro: { dove: 'corsia', n: 'I nomi sul muro', fig: 'o_muro', t: 'Nomi e date, uno sopra l\'altro, scritti con quello che c\'era. Sotto, qualcuno ha aggiunto delle frecce.', v: [
    { t: 'Li leggete ad alta voce', q: 'car', si: { s: 'Tutti, uno per uno. Quando finite, il corridoio è un po\' meno stretto.', f: 'nomi' }, no: { s: 'Sbagliate un cognome. Da qualche parte sbatte una porta.', orologio: 3 } },
    { t: 'Seguite le frecce', q: 'sag', si: { s: 'Quelle giuste le ha fatte qualcuno che voleva aiutare.', chiave: 1 }, no: { s: 'Quelle sbagliate le ha aggiunte il posto.', lotta: ['inserviente', 'camice'] } },
    { t: 'Aggiungete i vostri', si: { s: 'I vostri nomi, in fila con gli altri. Fa uno strano effetto, ma almeno sono scritti giusti.', f: 'scritti' } },
    { solo: 'tempera', t: 'Ripassa i nomi sbiaditi', si: { s: 'Uno per uno, col pennello sottile. Adesso si leggono dal fondo del corridoio.', f: 'nomi' } }] },
  guardia: { dove: 'corsia', n: 'Un camice davanti alla porta', fig: 'camice', t: 'È vuoto, ma sta in piedi. Non attacca. Aspetta che qualcuno gli dica che cosa fare.', v: [
    { t: 'Gli parlate come a un infermiere di notte', q: 'car', si: { s: '«Tutto tranquillo?» Fa di sì con le spalle. Poi si mette dietro di voi, a distanza.', f: 'guardia' }, no: { s: 'Ha capito un\'altra cosa.', lotta: ['camice', 'camice'] } },
    { t: 'Gli frugate nelle tasche', q: 'des', si: { s: 'Due cose utili e una caramella. La caramella gliela lasciate.', att: 2 }, no: { s: 'Le tasche si chiudono. Con la mano dentro.', vita: -8 } },
    { t: 'Gli date la notte libera', si: { s: 'Si appende da solo a un gancio. Dalla manica cade un gettone.', gett: 1 } },
    { solo: 'dottore', t: 'Lo saluta da collega', si: { s: '«Turno lungo?» Il camice allarga le maniche. Poi si mette dietro di voi, a distanza.', f: 'guardia' } }] },
  tavoli: { dove: 'mensa', n: 'Il refettorio allagato', fig: 'o_tavoli', t: 'Acqua scura, e i tavoli in fila come un ponte. Sopra, è ancora tutto apparecchiato.', v: [
    { t: 'Passate sui tavoli', q: 'des', si: { s: 'Da lassù si vede tutto il reparto. E sull\'ultimo tavolo c\'è del pane buono.', mappa: 1, tutti: 8 }, no: { s: 'Un tavolo si ribalta. L\'acqua si tiene le monete.', oro: -15 } },
    { t: 'Cercate il tappo', q: 'for', si: { s: 'Glu. Glu. Gluuu. Va tutto di sotto, in Caldaie.', f: 'scolo' }, no: { s: 'Lì sotto qualcuno cercava il tappo anche lui.', lotta: ['minestrone'] } },
    { t: 'Sparecchiate', si: { s: 'Piatti, posate, tovaglioli. In fondo al cassetto c\'era una cosa utile.', att: 1, orologio: 1 } }] },
  montacarichi: { dove: 'mensa', n: 'Il montacarichi', fig: 'o_montacarichi', t: 'È fermo a metà, carico di coperte. La pulsantiera ha due bottoni: Su, e Il Primario.', v: [
    { t: 'Lo tirate su a mano', q: 'for', si: { s: 'Coperte pulite, ancora tiepide.', tutti: 16, att: 'coperta' }, no: { s: 'La corda scorre. Anche sulle mani.', vita: -9 } },
    { t: 'Gli mandate su la cena', q: 'int', si: { s: 'Camomilla, doppia. Il vassoio torna giù vuoto, con un biglietto: «Buona».', f: 'cena' }, no: { s: 'Il vassoio torna giù pieno. «Fredda», dice il biglietto.', orologio: 4 } },
    { t: 'Non premete niente', si: { s: 'Il montacarichi sospira e riparte da solo.' } }] },
  quadro: { dove: 'caldaie', n: 'Il quadro elettrico', fig: 'o_quadro', t: 'Tre leve. Sopra c\'è scritto: Luci, Tutto, Non questa.', v: [
    { t: 'Riaccendete le luci', q: 'int', si: { s: 'Un corridoio alla volta, fino in fondo. Si vede anche la polvere.', f: 'luce' }, no: { s: 'Fanno tutte e tre la stessa cosa: la scossa.', vita: -11 } },
    { t: 'Staccate tutto', q: 'des', si: { s: 'Buio. Adesso siete voi quelli che fanno rumore nell\'ombra.', f: 'buio' }, no: { s: 'Buio. Ma qualcuno aveva già acceso una torcia.', lotta: ['fuochista'] } },
    { t: 'Abbassate «Non questa»', q: 'fort', si: { s: 'Si apre uno sportellino. Dentro c\'è un regalo per chi non sa leggere.', premio: 'cimelio' }, no: { s: 'C\'era scritto.', vita: -9, orologio: 2 } },
    { solo: 'zolfo', t: 'Collega due fili che non dovrebbe', si: { s: 'Una botta, un lampo, poi tutte le luci. Le sopracciglia ricresceranno.', f: 'luce' } }] },
  vasca: { dove: 'caldaie', n: 'La vasca del bagno lungo', fig: 'o_vasca', t: 'L\'acqua è calda e nessuno ha aperto i rubinetti. C\'è anche una papera.', v: [
    { t: 'Fate il bagno', q: 'cos', si: { s: 'Mezz\'ora. Quando uscite, il mondo sembra una cosa gestibile.', tutti: 18, pazTutti: -1, f: 'bagno' }, no: { s: 'Dal rubinetto esce acqua a dieci gradi. Dicevano che faceva bene.', vita: -10 } },
    { t: 'Cercate sul fondo', q: 'sag', si: { s: 'Un tappo, una catenella, e due cose che qualcuno voleva nascondere.', att: 2 }, no: { s: 'Sul fondo c\'è la vostra faccia. Vi fa l\'occhiolino in ritardo.', paz: 1 } },
    { t: 'Vi portate via la papera', si: { s: 'Non serve a niente. Vi sentite meglio lo stesso.', gett: 1 } },
    { solo: 'diva', t: 'Pretende i sali da bagno', si: { s: 'I sali arrivano. Non si sa da dove, non si sa portati da chi.', f: 'bagno', tutti: 14 } }] },
  grata: { dove: 'caldaie', n: 'Qualcosa luccica nella grata', fig: 'o_grata', t: 'È in fondo, nell\'acqua. Potrebbe essere una chiave. Potrebbe essere un occhio.', v: [
    { t: 'La pescate', q: 'des', si: { s: 'Una chiave piccola, da armadietto. L\'armadietto è proprio lì.', premio: 'equip' }, no: { s: 'Scivola più giù. La grata vi lascia un ricordo sulla mano.', vita: -7 } },
    { t: 'Sollevate la grata', q: 'for', si: { s: 'Sotto c\'è mezzo secolo di cose cadute.', oro: 25, att: 1 }, no: { s: 'Si solleva. Poi si riabbassa. Nel mezzo c\'era un piede.', vita: -10 } },
    { t: 'Ci buttate una moneta', si: { s: 'Esprimete un desiderio. Da sotto qualcuno dice: «Accettato».', oro: -5, gett: 1 } },
    { solo: 'tempera', t: 'Dipinge un amo, e pesca', si: { s: 'L\'amo è dipinto. Quello che tira su, no.', premio: 'equip' } }] },
  cartelle: { dove: 'atrio', n: 'Le vostre cartelle', fig: 'o_cartelle', t: 'Cartelle cliniche, coi vostri nomi. Dentro c\'è scritto quello che avete fatto oggi, stanza per stanza.', v: [
    { t: 'Le correggete', q: 'int', si: { s: '«Forte, sveglio, di bell\'aspetto.» Se è scritto, è vero.', car: 8, letta: 1 }, no: { s: 'L\'inchiostro si cancella da solo e riscrive: «Tende a mentire».', paz: 1, letta: 1 } },
    { t: 'Le bruciate', q: 'des', si: { s: 'Il Primario studiava queste, la notte. Adesso dovrà improvvisare.', f: 'cartelle' }, no: { s: 'Sono ignifughe. La manica no.', vita: -9 } },
    { t: 'Leggete l\'ultima pagina', q: 'sag', si: { s: 'C\'è scritto anche quello che farete dopo. Con la piantina.', mappa: 1, gett: 1, letta: 1 }, no: { s: 'L\'ultima pagina è bianca. È peggio.', orologio: 3, letta: 1 } },
    { solo: 'dottore', t: 'Le ricompila da medico', si: { s: '«Condizioni generali: ottime. Prognosi: esagerata.» Con la sua firma vale doppio.', car: 10, letta: 1 } }] },
  dado: { dove: 'atrio', n: 'Il dado grande', fig: 'o_dado', t: 'Un dado da venti, alto come voi. È fermo sull\'uno. Qualcuno ci ha lasciato sopra una tazza di caffè.', v: [
    { t: 'Lo girate sul venti', q: 'for', si: { s: 'Pesa, ma gira. Da qualche parte qualcuno impreca dietro un paravento.', f: 'venti' }, no: { s: 'Gira. Poi torna sull\'uno, passando sui vostri piedi.', vita: -9 } },
    { t: 'Lo spingete giù per le scale', q: 'fort', si: { s: 'Rotola, rotola, rotola. Venti. Piovono gettoni.', gett: 3 }, no: { s: 'Rotola, rotola, e sveglia qualcuno.', lotta: ['barella'] } },
    { t: 'Non si tocca il dado degli altri', si: { s: 'Buona educazione. Sotto la tazza c\'era un gettone.', gett: 1 } },
    { solo: 'tempera', t: 'Ridipinge l\'uno: adesso è un venti', si: { s: 'Due pennellate e uno zero. Il dado non se n\'è accorto.', f: 'venti' } }] },
  // --- la seconda tornata di Muse: tre stanze per zona
  panca: { dove: 'atrio', n: 'La panca delle visite', fig: 'o_panca', t: 'È vuota, ma il legno è caldo in tre punti precisi. Un cartello dice: «Le visite finiscono alle cinque».', v: [
    { t: 'Vi sedete e aspettate', q: 'sag', si: { s: 'Dei passi, fuori, si fermano. Qualcuno ha capito che siete dentro.', f: 'fuori' }, no: { s: 'Aspettate troppo. Un telefono squilla, e la voce sa già dove siete.', orologio: 5 } },
    { t: 'La spostate', q: 'for', si: { s: 'Sotto c\'è un\'etichetta da portachiavi, con un nastro sbiadito e un numero di stanza.', chiave: 1 }, no: { s: 'Stride. Da tre reparti arriva lo stesso rumore, in ritardo.', orologio: 3 } },
    { t: 'Ci lasciate un biglietto', si: { s: 'Scrivete solo l\'ora. Più tardi qualcuno correggerà il minuto, e intanto non telefona.', orologio: -4 } }] },
  bacheca: { dove: 'atrio', n: 'La bacheca scaduta', fig: 'o_bacheca', t: 'Avvisi scaduti da anni. Uno solo ha la data di domani, e nessuna firma: «Non rispondere dopo il terzo squillo».', v: [
    { t: 'Leggete tutto', q: 'int', si: { s: 'Tra le righe ci sono gli orari veri dei cambi turno.', f: 'turni' }, no: { s: 'Un avviso vi cade in mano. Da adesso il Primario conosce un vostro nome.', paz: 1 } },
    { t: 'Staccate l\'avviso di domani', q: 'des', si: { s: 'Dietro c\'è un interruttore. In Corsia si spegne una luce.', f: 'interruttore' }, no: { s: 'La puntina resta nel dito. Ogni telefono sembra squillare più vicino.', vita: -5, orologio: 2 } },
    { t: 'Ne aggiungete uno vostro', si: { s: '«Chiuso per inventario.» Qualcuno lo prenderà sul serio.', f: 'inventario' } }] },
  ombrelli: { dove: 'atrio', n: 'Il portaombrelli', fig: 'o_ombrelli', t: 'Non piove da giorni, forse da anni. Eppure gocciolano, piano, in tre ritmi diversi. Uno ha il manico caldo.', v: [
    { t: 'Prendete quello caldo', q: 'fort', si: { s: 'Si apre senza fare storie. Ripara dal vapore, e anche un po\' dal resto.', f: 'ombrello' }, no: { s: 'Si apre dentro. Per un po\' ogni porta vi sembra più stretta.', vita: -6, orologio: 1 } },
    { t: 'Ascoltate le gocce', q: 'sag', si: { s: 'Una delle tre cade nel vuoto. Dietro il muro c\'è un passaggio.', passaggio: 1 }, no: { s: 'Contate male, e ricominciate. E ricominciate.', orologio: 3 } },
    { t: 'Li chiudete tutti', si: { s: 'Il gocciolio smette. L\'ospedale sembra accorgersi del silenzio.', orologio: -3 } }] },
  paravento: { dove: 'corsia', n: 'Il paravento', fig: 'o_paravento', t: 'Dietro qualcuno respira piano, o è il muro che fa quel rumore. A terra ci sono due impronte, rivolte verso di voi.', v: [
    { t: 'Guardate dietro', q: 'des', si: { s: 'Non c\'è nessuno. Solo una sedia, e un bicchiere ancora freddo.', tutti: 14 }, no: { s: 'Il paravento cade. Il rumore sveglia qualcosa.', lotta: ['camice', 'inserviente'] } },
    { t: 'Parlate senza guardare', q: 'car', si: { s: 'Una voce educata vi dice quale letto non toccare mai.', f: 'sonno' }, no: { s: 'Vi risponde il telefono. È staccato dal muro.', paz: 1 } },
    { t: 'Lo piegate e lo portate via', si: { s: 'Leggero, e fa la sua figura. Da dietro nessuno protesta.', f: 'riparo' } }] },
  lenzuola: { dove: 'corsia', n: 'Lo scaffale delle lenzuola', fig: 'o_lenzuola', t: 'Piegate tutte uguali, tranne una. Quella è annodata agli angoli, come per portare qualcosa di pesante.', v: [
    { t: 'Sciogliete i nodi', q: 'des', si: { s: 'Dentro c\'è roba da lavoro, pulita e messa in ordine.', att: 2 }, no: { s: 'I nodi cedono insieme. Cade tutto, e fa troppo rumore.', lotta: ['camice'] } },
    { t: 'Le contate', q: 'int', si: { s: 'Ne manca una per ogni stanza occupata. Adesso sapete quali.', mappa: 1 }, no: { s: 'Il conto cambia a ogni giro. Intanto passa il tempo.', orologio: 3 } },
    { t: 'Ne prendete una pulita', si: { s: 'Fredda e asciutta. Può coprire, legare, o spegnere una fiamma.', f: 'lenzuolo' } }] },
  balcone: { dove: 'corsia', n: 'Il balcone chiuso', fig: 'o_balcone', t: 'Oltre il vetro c\'è una ringhiera arrugginita. Lo spago sulla maniglia è annodato con cura. Non per paura: per abitudine.', v: [
    { t: 'Sciogliete lo spago', q: 'des', si: { s: 'Aria vera. Per un po\' le telefonate arrivano disturbate.', pazTutti: -1, orologio: -4 }, no: { s: 'Lo spago si spezza e la porta sbatte. L\'hanno sentita in tutti i reparti.', orologio: 4 } },
    { t: 'Guardate fuori senza aprire', q: 'sag', si: { s: 'Da qui si vedono le finestre di tutto il reparto. In qualcuna, delle ombre che passeggiano.', svela: 'lotta' }, no: { s: 'Nel vetro vi vedete seduti fuori, in attesa. Poi passa.', paz: 1 } },
    { t: 'Rinforzate il nodo', si: { s: 'La porta resta chiusa. Da fuori qualcuno smette di bussare.', tutti: 6 } }] },
  passavivande: { dove: 'mensa', n: 'Il passavivande', fig: 'o_passavivande', t: 'Lo sportello è socchiuso. Arriva odore di pane, e un tintinnio regolare: posate contate una a una.', v: [
    { t: 'Bussate due volte', q: 'car', si: { s: 'Lo sportello si apre: un vassoio caldo, senza biglietto. Non sembra per voi.', f: 'vassoio' }, no: { s: 'Dall\'altra parte bussano tre volte. Poi squilla il telefono.', orologio: 6 } },
    { t: 'Guardate dalla fessura', q: 'des', si: { s: 'Due mani apparecchiano per voi, sempre per voi. Sul tovagliolo del capotavola c\'è scritto qualcosa.', indizio: 1 }, no: { s: 'Un occhio guarda voi. Lo sportello si chiude, piano.', paz: 1 } },
    { t: 'Chiudete lo sportello', si: { s: 'Il tintinnio si ferma. La Mensa diventa più tranquilla.', orologio: -3 } }] },
  dispensa: { dove: 'mensa', n: 'La dispensa fredda', fig: 'o_dispensa', t: 'Esce aria pulita, di montagna. Dentro, barattoli senza etichetta in fila per altezza, dal più basso al più alto.', v: [
    { t: 'Entrate e cercate', q: 'cos', si: { s: 'Cibo vero. E dietro il ghiaccio, una targhetta con un numero di stanza.', tutti: 12, chiave: 1 }, no: { s: 'Il freddo entra nelle ossa, e si mette comodo.', vita: -10 } },
    { t: 'Leggete i barattoli', q: 'int', si: { s: 'Le altezze formano una data: il giorno della chiusura.', f: 'data' }, no: { s: 'Ne spostate uno. Da qualche parte una campana si muove.', lotta: ['macedonia', 'sugo'] } },
    { t: 'Lasciate la porta aperta', si: { s: 'L\'aria fredda scende lungo i muri, fino in Caldaie.', f: 'corrente' } },
    { solo: 'zolfo', t: 'Trova tre cose che non sono da mangiare', si: { s: 'Mescolate, fanno un rumore molto promettente.', prossimo: { botto: 0.25 } } }] },
  tavolo: { dove: 'mensa', n: 'Il tavolo apparecchiato', fig: 'o_tavolo', t: 'I posti contati per voi, i bicchieri pieni a metà. Le sedie sono tutte sotto il tavolo, tranne una, girata verso la porta.', v: [
    { t: 'Vi sedete a quella girata', q: 'sag', si: { s: 'Capite chi manca all\'appello, e perché la sedia è girata.', indizio: 1 }, no: { s: 'Appena seduti, il telefono chiama il vostro numero di posto.', orologio: 6 } },
    { t: 'Spostate un bicchiere', q: 'des', si: { s: 'Sotto c\'è una freccia incisa nel legno. Indica un muro.', passaggio: 1 }, no: { s: 'L\'acqua si versa senza bagnare. Resta una macchia fredda, sulla mano.', vita: -8 } },
    { t: 'Apparecchiate un quarto posto', si: { s: 'Adesso il tavolo sembra completo. Da qualche parte un telefono fa mezzo squillo, e smette.', f: 'quarto' } }] },
  badile: { dove: 'caldaie', n: 'Il badile nel carbone', fig: 'o_badile', t: 'Il carbone è lucido, troppo pulito per essere vecchio. Il badile è piantato dritto, come una bandiera senza stoffa.', v: [
    { t: 'Prendete il badile', q: 'for', si: { s: 'Pesante, ben bilanciato. Fa leva su qualunque cosa.', f: 'badile' }, no: { s: 'Il mucchio frana. Il rumore rotola fino in fondo al reparto.', lotta: ['fuochista'] } },
    { t: 'Cercate nel carbone', q: 'fort', si: { s: 'Una moneta calda. E non è sola.', oro: 35 }, no: { s: 'Vi sporcate le mani. Le impronte restano su ogni porta.', orologio: 3 } },
    { t: 'Livellate il mucchio', si: { s: 'Adesso si passa senza scivolare. Sotto c\'era un gettone, tiepido.', gett: 1 } }] },
  morsa: { dove: 'caldaie', n: 'La morsa da banco', fig: 'o_morsa', t: 'Tiene una chiave già girata a metà. Sul banco, segni di lima e un panno piegato, come se il lavoro fosse appena finito.', v: [
    { t: 'Girate la chiave', q: 'for', si: { s: 'Si libera, e resta dritta. È quella dell\'armadietto accanto.', premio: 'equip' }, no: { s: 'La morsa si stringe. Il metallo canta, e chiama qualcuno.', lotta: ['candelotto', 'candelotto'] } },
    { t: 'Studiate i segni', q: 'int', si: { s: 'Dicono quale serratura è stata rifatta da poco.', chiave: 1 }, no: { s: 'Ne leggete male uno. La prossima mezz\'ora la passate a limare la chiave sbagliata.', orologio: 3 } },
    { t: 'Lasciate il panno in ordine', si: { s: 'Dentro il panno c\'era un attrezzo. Chi lavora bene lascia sempre qualcosa per chi viene dopo.', att: 1 } }] },
  secchio: { dove: 'caldaie', n: 'Il secchio sotto il tubo', fig: 'o_secchio', t: 'È quasi pieno, e l\'acqua è limpida. Ogni goccia cade con lo stesso intervallo, come un metronomo stanco.', v: [
    { t: 'Lo portate via', q: 'cos', si: { s: 'Acqua fredda e pulita. Può spegnere, lavare, svegliare.', f: 'secchio' }, no: { s: 'È più pesante del previsto. Vi bagnate, e lasciate una scia.', vita: -7, orologio: 1 } },
    { t: 'Contate le gocce', q: 'sag', si: { s: 'È il ritmo delle telefonate. Adesso sapete quando arrivano.', f: 'ritmo' }, no: { s: 'Perdete il conto. La prossima chiamata vi prende alla sprovvista.', orologio: 6 } },
    { t: 'Lo spostate un po\' più in là', si: { s: 'La goccia cade sul pavimento, sempre nello stesso punto. Suona vuoto: c\'è una mattonella che si alza.', oro: 14 } }] },
  // --- la terza tornata: ogni reparto ha le sue, e fanno cose che negli altri non succedono
  flebo: { dove: 'corsia', n: 'La sacca che gocciola', fig: 'o_flebo', t: 'Un\'asta, due sacche, un tubicino che non porta da nessuna parte. Sull\'etichetta c\'è scritto: «per chi ne ha bisogno».', v: [
    { t: 'Uno dona, gli altri bevono', q: 'cos', si: { s: 'Uno si sdraia, due si rialzano. Alla fine offrono anche un biscotto.', dona: [9, 20] }, no: { s: 'L\'ago aveva già cambiato idea. Due volte.', vita: -11 } },
    { t: 'Leggete l\'etichetta', q: 'int', si: { s: 'Gruppo sanguigno: aranciata. Ne avanza abbastanza per le fiaschette.', fiasca: 1 }, no: { s: 'L\'etichetta dice anche: «agitare chi legge».', orologio: 3 } },
    { t: 'Portate via il trespolo', si: { s: 'Con le ruote, con le sacche, e con quello che c\'era appeso.', att: 1, orologio: 1 } },
    { solo: 'dottore', t: 'Cambia le sacche con le sue', si: { s: 'Roba buona, dice. Sua, dice. Nessuno chiede altro.', maxT: 6 } }] },
  bilancia: { dove: 'corsia', n: 'La sala visite', fig: 'o_bilancia', t: 'Una bilancia, un metro, un tabellone con le lettere. Sulla porta c\'è scritto: «Avanti il prossimo». Siete voi.', v: [
    { t: 'Uno si fa misurare', q: 'sag', si: { s: 'Secondo la scheda era tarato male. Lo ritarano.', scambio: [14, -5] }, no: { s: 'Secondo la scheda sta peggio di com\'è entrato. E adesso ci crede anche lui.', calo: 6 } },
    { t: 'Ritoccate la scheda', q: 'car', si: { s: '«Alto, simpatico, digerisce bene.» Timbrata. Da oggi è ufficiale.', dote: { car: 10 } }, no: { s: 'Serve la marca da bollo. Anche per mentire.', oro: -14 } },
    { t: 'Leggete il tabellone, fino in fondo', q: 'int', si: { s: 'Non sono lettere: è la pianta del reparto, vista da lontano. Le più piccole camminano.', svela: 'lotta' }, no: { s: 'La penultima riga dice «vi vedo». L\'ultima, chi.', vita: -6 } },
    { solo: 'diva', t: 'Si fa prendere le misure per il costume', si: { s: 'Spalle, vita, ego. Il metro non è bastato.', dote: { car: 12, des: 6 } } }] },
  gesso: { dove: 'corsia', n: 'La sala gessi', fig: 'o_gesso', t: 'Un secchio di gesso che non si è mai asciugato, e una gamba in prova. Vuota, sembrerebbe.', v: [
    { t: 'Vi fate un\'armatura', q: 'cos', si: { s: 'Dura, bianca, un po\' stretta sotto le braccia. Reggerà uno scontro.', prossimo: { guardia: 16 } }, no: { s: 'Si è asciugata prima del previsto. Con lui dentro.', dote: { des: -5 } } },
    { t: 'Fate il calco della serratura del boss', q: 'des', piu: 1, si: { s: 'La chiave viene bianca e un po\' molle, ma la porta non noterà la differenza.', calco: 1 }, no: { s: 'È venuto il calco del vostro pollice. Due volte.', orologio: 3 } },
    { t: 'Firmate la gamba', si: { s: '«Guarisci presto.» La gamba si commuove, e lascia cadere una cosa.', gett: 1 } },
    { solo: 'tempera', t: 'La trasforma in una scultura', si: { s: 'Titolo: «Attesa». Mano ferma, finitura opaca.', dote: { des: 12 } } }] },
  cuoco: { dove: 'mensa', n: 'Il cuoco che cerca un assaggiatore', fig: 'o_cuoco', t: 'Un cappello alto, un grembiule, nessuno in mezzo. Vi porge un cucchiaio. Non è una domanda.', v: [
    { t: 'Assaggiate il piatto rosso', q: 'cos', si: { s: 'Piccante. A tutti viene voglia di menare qualcuno.', prossimo: { forza: 3 } }, no: { s: 'Piccante. Troppo. Si vede anche da fuori.', vita: -11 } },
    { t: 'Assaggiate il piatto verde', q: 'fort', si: { s: 'Verdura. Vera. Il corpo ringrazia, sorpreso.', max: 9 }, no: { s: 'Non era verdura. Una volta, forse.', vita: -9 } },
    { t: 'Gli fate i complimenti', q: 'car', si: { s: 'Il grembiule si gonfia. Porzione doppia per tutti.', tutti: 18 }, no: { s: '«Interessante» era la parola sbagliata.', lotta: ['minestrone'] } },
    { solo: 'zolfo', t: 'Corregge la ricetta', si: { s: 'Un pizzico di qualcosa. Il cucchiaio si scioglie, il cuoco prende appunti.', prossimo: { forza: 3, brucia: 5 } } }] },
  cassa: { dove: 'mensa', n: 'Il registratore di cassa', fig: 'o_cassa', t: 'Il cassetto è aperto di un dito. Lo scontrino in uscita è lungo tre metri, e non ha ancora finito.', v: [
    { t: 'Infilate le dita nel cassetto', q: 'des', si: { s: 'Clin. Quarantotto anni di resti sbagliati, tutti a vostro favore.', oro: 45 }, no: { s: 'Clac.', vita: -8, orologio: 1 } },
    { t: 'Pagate il conto di tutti', si: { s: 'Venti monete, e una stretta di mano al cassetto. In fondo alla Mensa qualcosa si rilassa.', oro: -20, f: 'saldato' }, serve: 20 },
    { t: 'Leggete lo scontrino', q: 'int', si: { s: 'C\'è l\'elenco di tutto quello che è rimasto in reparto. E di dove sta.', svela: 'premio' }, no: { s: 'Al secondo metro vi accorgete che è la lista degli assenti. Ci siete voi.', orologio: 3 } },
    { solo: 'garzone', t: 'Fa il resto a memoria', si: { s: 'Dodici anni di bancone. Il cassetto si apre da solo, per rispetto.', oro: 30, gett: 1 } }] },
  forno: { dove: 'mensa', n: 'Il forno per il pane', fig: 'o_forno', t: 'È acceso. Dentro c\'è una pagnotta con la vostra forma. Con tutte quante.', v: [
    { t: 'Ci scaldate le armi', q: 'for', si: { s: 'Escono rosse. Il primo che le tocca se ne accorge.', prossimo: { brucia: 7 } }, no: { s: 'Escono rosse. Il primo che le ha toccate se n\'è accorto.', vita: -10 } },
    { t: 'Tirate fuori il pane', q: 'cos', si: { s: 'Crosta vera. Quello con la faccia sua se lo mangia un altro: è più educato.', tutti: 24 }, no: { s: 'A mani nude. Era meglio pensarci prima.', vita: -12 } },
    { t: 'Chiudete lo sportello, piano', si: { s: 'Dal camino smette di uscire fumo. Il Primario perde il filo del discorso.', orologio: -3 } }] },
  vassoi: { dove: 'mensa', n: 'La partita dei vassoi', fig: 'o_vassoi', t: 'Tre vassoi coperti, e una mano guantata che li scambia. Sul tavolo ci sono già le monete. Alcune erano vostre.', v: [
    { t: 'Seguite la mano', q: 'sag', si: { s: 'Quello d\'oro. Era ovvio, a guardare il polso.', oro: 32 }, no: { s: 'Sotto c\'era una foglia di lattuga. Vi guarda.', oro: -16 } },
    { t: 'Barate', q: 'des', piu: 1, si: { s: 'La mano se ne accorge, e applaude. Per quanto può una mano sola.', oro: 30, gett: 2 }, no: { s: 'La mano fischia. Non chiedetevi come.', lotta: ['sugo', 'sugo', 'macedonia'] } },
    { t: 'Le stringete la mano', si: { s: 'Presa salda. Vi lascia nel palmo una cosa che non era nel gioco.', ripensa: 1 } },
    { solo: 'ctrlz', t: 'Gioca, perde, annulla. Gioca, perde, annulla', si: { s: 'Alla quarta vince. La mano sospetta qualcosa, ma non ha gli occhi.', oro: 32, ripensa: 1 } }] },
  cella: { dove: 'mensa', n: 'La cella frigorifera', fig: 'o_cella', t: 'La porta è spessa una spanna. Dentro, dei grembiuli appesi in ordine. Uno batte i denti.', v: [
    { t: 'Vi riempite le tasche di ghiaccio', q: 'cos', si: { s: 'Al prossimo che incontrate, gli si blocca il saluto a metà.', prossimo: { gelo: 1 } }, no: { s: 'Il ghiaccio resta nelle tasche. Le mani anche.', vita: -9 } },
    { t: 'Ci chiudete dentro qualcuno', q: 'for', si: { s: 'Gridate «gelato gratis». Entrano in fila. La porta si chiude da sola, quasi.', via: 1 }, no: { s: 'Gridate «gelato gratis». Lo volevano subito.', lotta: ['macedonia', 'sugo'] } },
    { t: 'Prendete un gelato', si: { s: 'Gusto: 1978. Non male.', tutti: 7, orologio: 1 } }] },
  caffe: { dove: 'mensa', n: 'La macchina del caffè', fig: 'o_caffe', t: 'Una bestia cromata a quattro braccia. Sbuffa, e a ogni sbuffo un\'aquila d\'ottone sbatte le ali.', v: [
    { t: 'Un ristretto a testa', q: 'int', si: { s: 'Nero, corto, cattivo. Vedete i rumori.', prossimo: { fiato: 1 } }, no: { s: 'Era la leva del vapore.', vita: -8 } },
    { t: 'Leggete i fondi', q: 'sag', si: { s: 'Dicono che dietro una scrivania c\'è uno che non dorme mai. E dicono anche perché.', indizio: 1 }, no: { s: 'I fondi leggono voi.', paz: 1 } },
    { t: 'Un decaffeinato', si: { s: 'La macchina vi guarda male, ma lo fa.', tutti: 6 } },
    { solo: 'garzone', t: 'La smonta, la pulisce, la rimonta', si: { s: 'Avanzano due viti, come sempre. Il caffè però adesso parla.', prossimo: { fiato: 1, guardia: 10 } } }] },
  saldatrice: { dove: 'caldaie', n: 'La saldatrice', fig: 'o_saldatrice', t: 'È calda. Accanto, una maschera e un biglietto: «Solo personale autorizzato. O bravo».', v: [
    { t: 'Rinforzate un\'arma', q: 'for', piu: 1, si: { s: 'Una riga di fuoco, dritta. Adesso pesa di più dalla parte giusta.', arma: 1 }, no: { s: 'Una riga di fuoco, storta. Sul braccio.', vita: -12 } },
    { t: 'Saldate una porta', q: 'int', si: { s: 'Dietro c\'era un gruppo intero. C\'è ancora, ma da adesso per conto suo.', via: 1 }, no: { s: 'Avete saldato la porta a voi.', vita: -9 } },
    { t: 'Prendete la maschera', si: { s: 'Puzza di bruciato e di mestiere.', att: 'maschera' } },
    { solo: 'zolfo', t: 'Ci aggiunge del suo', si: { s: 'La fiamma diventa viola. «È normale», dice, da lontano.', arma: 1, orologio: 2 } }] },
  bombole: { dove: 'caldaie', n: 'Il deposito bombole', fig: 'o_bombole', t: 'Cinque bombole, quattro valvole. Il conto non torna, ma l\'odore sì.', v: [
    { t: 'Ne preparate una da lanciare', q: 'int', si: { s: 'Miccia corta, passo lungo.', prossimo: { botto: 0.3 } }, no: { s: 'Miccia corta. Molto più corta.', vita: -12 } },
    { t: 'Le spostate lontano dal fuoco', q: 'for', si: { s: 'Una alla volta, come neonati. In fondo al reparto qualcuno resta a gola secca.', f: 'bombole' }, no: { s: 'Una rotola. Rotola a lungo, e suona come un campanile.', orologio: 4 } },
    { t: 'Uscite in punta di piedi', si: { s: 'Una bombola vi saluta. Un\'altra tossisce una moneta, poi diverse.', oro: 12 } },
    { solo: 'dottore', t: 'Ne respira un po\'. Per scienza', si: { s: 'La voce gli resta sottile per un\'ora. I polmoni, invece, si allargano.', max: 14 } }] },
  ventola: { dove: 'caldaie', n: 'La grande ventola', fig: 'o_ventola', t: 'Gira piano, con un rumore di respiro. Tra una pala e l\'altra si vede un altro pezzo di reparto.', v: [
    { t: 'Uno salta tra le pale, e guarda', q: 'des', si: { s: 'Dall\'altra parte c\'è una porta più grande delle altre, e qualcosa che respira dietro. Adesso sapete dove.', boss: 1, gett: 1 }, no: { s: 'Quasi.', vita: -11 } },
    { t: 'La fate girare al contrario', q: 'for', si: { s: 'Adesso tira invece di spingere. Nel reparto tutto quello che cammina, cammina in salita.', f: 'aspira' }, no: { s: 'Si ferma, ci pensa, e riparte più forte. Vola tutto.', orologio: 3 } },
    { t: 'Ci parlate dentro', si: { s: 'La voce vi torna indietro a fette. Fa molto ridere, e per un po\' non si sente altro.', calma: 1 } }] },
  pressa: { dove: 'caldaie', n: 'La pressa', fig: 'o_pressa', t: 'Stringe e allarga, stringe e allarga. Qualcuno la usava per i camici. Qualcuno per discutere.', v: [
    { t: 'Ci mettete sotto le monete', q: 'fort', si: { s: 'Escono piatte, con un buco in mezzo. Sono gettoni.', oro: -12, gett: 3 }, no: { s: 'Escono piatte, e basta.', oro: -24 }, serve: 12 },
    { t: 'Ci stirate i vestiti', q: 'des', si: { s: 'Piega perfetta. Vi guardano già in un altro modo.', tutta: { car: 5 } }, no: { s: 'C\'era ancora dentro una manica. Con il braccio.', vita: -10 } },
    { t: 'La bloccate con un tubo', si: { s: 'Si ferma. Nel silenzio, qualcuno lì sotto dice grazie. Poi scappa.', tutti: 5 } }] },
  ascensore: { dove: 'caldaie', n: 'L\'ascensore di servizio', fig: 'o_ascensore', t: 'Tre bottoni e un cartello: «Portata massima: tre persone, o una decisione».', v: [
    { t: 'Premete «Su»', q: 'sag', si: { s: 'Sale piano, con la musica. Si apre sull\'Atrio, e siete tutti riposati. L\'ascensore no.', tutti: 26, atrio: 1 }, no: { s: 'Sale. Scende. Sale. Quando si apre siete dove eravate, ma più tardi.', orologio: 4 } },
    { t: 'Premete «Giù»', q: 'cos', si: { s: 'Sotto l\'ultimo piano ce n\'è un altro, e nel piano un armadio, e nell\'armadio una scelta.', premio: 'cimelio' }, no: { s: 'Sotto l\'ultimo piano ce n\'è un altro. Era occupato.', lotta: ['fuochista', 'candelotto'] } },
    { t: 'Fate le scale', si: { s: 'Le scale non ci sono. Ma il pensiero fa bene al cuore.', maxT: 2 } },
    { solo: 'ctrlz', t: 'Tiene premuti tutti e tre i bottoni', si: { s: 'L\'ascensore va in tre posti, poi ci ripensa. Restano le cose raccolte per strada.', premio: 'cimelio', orologio: 2 } }] }
};
// Gli attrezzi: uno vale 20 punti in piu' nella sua caratteristica, per una prova sola.
export const ATTREZZI = {
  piede: { n: 'Piede di porco', s: 'for' }, carrucola: { n: 'Carrucola', s: 'for' }, forcina: { n: 'Forcina', s: 'des' }, scarpe: { n: 'Scarpe di gomma', s: 'des' }, coperta: { n: 'Coperte di lana', s: 'cos' }, maschera: { n: 'Maschera antigas', s: 'cos' },
  manuale: { n: 'Manuale dell\'infermiere', s: 'int' }, compasso: { n: 'Compasso', s: 'int' }, stetoscopio: { n: 'Stetoscopio', s: 'sag' }, lampada: { n: 'Lampada a olio', s: 'sag' }, menta: { n: 'Caramelle alla menta', s: 'car' }, cravatta: { n: 'Cravatta del direttore', s: 'car' }, zampa: { n: 'Zampa di coniglio', s: 'fort' }
};
// Le cose fatte per il posto e per chi ci sta: con abbastanza di queste si puo' proporre al Primario di riaprire
export const GENTILI = ['acqua', 'sedie', 'bussano', 'finestra', 'musica', 'posta', 'consegnate', 'candela', 'nomi', 'guardia', 'bagno', 'cena', 'luce', 'quarto'], BONTA = 8;
// Ognuno scende per un motivo suo: due a testa, ne esce uno a caso. k: che cosa si conta, q: quante volte
export const MISSIONI = {
  straordinari: { chi: 'garzone', n: 'Straordinari', t: 'Supera quattro prove di Forza', k: 'prova:for', q: 4, f: '«E non me li paga nessuno.»' },
  pulizie: { chi: 'garzone', n: 'Fare pulizia', t: 'Dai il colpo finale a dieci nemici', k: 'finale', q: 10, f: 'Il pavimento è ancora sporco. Ma adesso si può passare.' },
  applausi: { chi: 'diva', n: 'Quattro applausi', t: 'Supera quattro prove di Carisma', k: 'prova:car', q: 4, f: 'Applaude anche qualcuno che non si vede.' },
  bis: { chi: 'diva', n: 'Il bis', t: 'Fai venti col dado, due volte', k: 'venti', q: 2, f: 'Bis concesso. Uno solo, però.' },
  giuramento: { chi: 'dottore', n: 'Il giuramento', t: 'Fate uscire tre pazienti', k: 'paziente', q: 3, f: 'Dimessi. Con le loro gambe.' },
  botta: { chi: 'dottore', n: 'Tenere botta', t: 'Supera tre prove di Costituzione', k: 'prova:cos', q: 3, f: 'Si è ricucito da solo. Due volte, per sicurezza.' },
  tesi: { chi: 'zolfo', n: 'La tesi', t: 'Supera quattro prove di Intelligenza', k: 'prova:int', q: 4, f: 'Discussa, approvata, leggermente bruciata.' },
  errori: { chi: 'zolfo', n: 'Sbagliando si impara', t: 'Fai uno col dado, due volte', k: 'uno', q: 2, f: 'Due esplosioni su due. Si può pubblicare.' },
  numero: { chi: 'ctrlz', n: 'Numero sconosciuto', t: 'Resisti a tre telefonate', k: 'telefono', q: 3, f: 'Bloccato, segnalato, cancellato.' },
  versione: { chi: 'ctrlz', n: 'Versione definitiva', t: 'Fate ritirare tre dadi', k: 'ritira', q: 3, f: 'definitiva_3_OK_ultima.' },
  mano: { chi: 'tempera', n: 'Mano ferma', t: 'Supera quattro prove di Destrezza', k: 'prova:des', q: 4, f: 'Nemmeno una sbavatura.' },
  studio: { chi: 'tempera', n: 'Studio dal vero', t: 'Vedete trentacinque stanze', k: 'stanze', q: 35, f: 'Trentacinque bozzetti. Ne tiene uno.' },
  // quelle di Muse
  porte: { chi: 'garzone', n: 'Con le buone', t: 'Aprite sei porte', k: 'porta', q: 6, f: '«Le porte si aprono. Basta non avere fretta.»' },
  dormite: { chi: 'garzone', n: 'Dormito peggio', t: 'Riposate tre volte, nei letti o accampati', k: 'riposo', q: 3, f: '«Ho dormito in posti peggiori. Quasi.»' },
  scena: { chi: 'diva', n: 'Anche al telefono', t: 'Tieni il Primario al telefono due volte', k: 'telcar', q: 2, f: '«La scena è mia, anche al telefono.»' },
  prima: { chi: 'diva', n: 'Prima lei', t: 'Guida il gruppo in dieci stanze nuove', k: 'prima', q: 10, f: '«Prima io. Poi il resto del cast.»' },
  ferri: { chi: 'dottore', n: 'I ferri del mestiere', t: 'Usa tre attrezzi nelle prove', k: 'attrezzo', q: 3, f: '«Funziona. Non chiedetemi perché.»' },
  sterile: { chi: 'dottore', n: 'Ambiente sterile', t: 'Supera tre prove in Caldaie', k: 'prova@caldaie', q: 3, f: '«Ambiente sterile. Quasi.»' },
  inventario: { chi: 'zolfo', n: 'Inventario', t: 'Arrivate ad avere sei attrezzi in borsa', k: 'borsa', q: 6, f: '«Non è disordine. È inventario.»' },
  risalita: { chi: 'zolfo', n: 'Dal fondo', t: 'Fai uno in una prova, poi supera quella dopo', k: 'risale', q: 1, f: '«Dal fondo si risale. Con stile.»' },
  riga: { chi: 'ctrlz', n: 'Una riga indietro', t: 'Usa tre volte Annulla nelle prove', k: 'annulla', q: 3, f: '«Aspetta. Torniamo indietro di una riga.»' },
  segreteria: { chi: 'ctrlz', n: 'Segreteria piena', t: 'Lasciate squillare il telefono tre volte', k: 'squilla', q: 3, f: '«Segreteria piena. Bene così.»' },
  segni: { chi: 'tempera', n: 'Siamo passati di qui', t: 'Supera una prova in cinque stanze diverse', k: 'segno', q: 5, f: '«Qui siamo passati. Si vede.»' },
  carte: { chi: 'cartomante', n: 'Tutto scritto', t: 'Supera quattro prove di Saggezza', k: 'prova:sag', q: 4, f: '«Te l\'avevo detto. Quattro volte.»' },
  consulto: { chi: 'cartomante', n: 'Consulto telefonico', t: 'Resisti a tre telefonate', k: 'telefono', q: 3, f: 'Gli ha letto le carte a voce. Ha riattaccato lui.' },
  calcoli: { chi: 'astrologo', n: 'I calcoli tornano', t: 'Supera quattro prove di Intelligenza', k: 'prova:int', q: 4, f: 'Era previsto. Più o meno.' },
  cometa: { chi: 'astrologo', n: 'Passa la cometa', t: 'Fai venti col dado, due volte', k: 'venti', q: 2, f: '«Torna ogni settantasei anni. O oggi.»' },
  misure: { chi: 'sarta', n: 'Prendere le misure', t: 'Supera quattro prove di Destrezza', k: 'prova:des', q: 4, f: 'Tutto a misura. Tranne il corridoio.' },
  orlo: { chi: 'sarta', n: 'L\'ultimo punto', t: 'Dai il colpo finale a otto nemici', k: 'finale', q: 8, f: 'Otto orli, tutti dritti.' },
  ronda: { chi: 'lampionaio', n: 'Il giro di notte', t: 'Guida il gruppo in dieci stanze nuove', k: 'prima', q: 10, f: '«Attento, lì c\'era un gradino.»' },
  veglia: { chi: 'lampionaio', n: 'Sta sveglio lui', t: 'Riposate tre volte, nei letti o accampati', k: 'riposo', q: 3, f: 'Tre notti, e il lume non si è spento mai.' },
  mazzo: { chi: 'custode', n: 'Novantuno chiavi', t: 'Aprite sei porte', k: 'porta', q: 6, f: '«Ne restano ottantacinque.»' },
  registro5: { chi: 'custode', n: 'Chi entra e chi esce', t: 'Fate uscire tre pazienti', k: 'paziente', q: 3, f: 'Segnati sul registro. In uscita, finalmente.' },
  improprio: { chi: 'tempera', n: 'Uso improprio', t: 'Usa la Destrezza al posto di un\'altra dote, e riesci tre volte', k: 'modo', q: 3, f: '«Non era nato per questo. Ora sì.»' }
};
// Ripassando in un corridoio gia' visto ogni tanto succede qualcosa. Lo decide un dado: dal peggio (1) al meglio (20)
export const INCONTRI = [null,
  { s: 'Un telefono a muro squilla e, per riflesso, qualcuno risponde.', paz: 1 },
  { s: 'Le luci si spengono. Quando tornano, siete di nuovo nell\'Atrio.', indietro: 1 },
  { s: 'Un carrello passa da solo e vi urta le caviglie. Poi tira dritto, e avvisa tutti.', vita: -5, rumore: 1 },
  { s: 'Per terra c\'è una cartella clinica aperta. Il nome sopra è il vostro.', v: [{ t: 'La chiudete', si: { s: 'Certe cose è meglio non saperle.' } }, { t: 'La leggete', si: { s: 'Parla di voi. E, fra le righe, anche di chi l\'ha scritta.', paz: 1, indizio: 1, letta: 1 } }] },
  { s: 'Una sedia a rotelle vuota blocca il passaggio, girata verso di voi.', v: [{ t: 'La spostate', q: 'for', si: { s: 'Si sposta. Sul sedile c\'era un gettone, ancora caldo.', gett: 1 }, no: { s: 'Ha i freni. E un carattere.', vita: -7 } }, { t: 'Le passate di fianco, uno alla volta', si: { s: 'Con permesso. Ci vuole un po\'.', orologio: 2 } }] },
  { s: 'Dai tubi arriva la vostra voce, che dice una cosa che non avete detto.', orologio: 3 },
  { s: 'Odore di minestra. Qualcuno ha lasciato un vassoio in mezzo al corridoio.', v: [{ t: 'Mangiate', si: { s: 'Buona. Ma in Mensa qualcuno ha segnato il conto.', tutti: 14, f: 'debito' } }, { t: 'Lo lasciate lì', si: { s: 'Quando vi girate, il vassoio è vuoto.' } }] },
  { s: 'Una lampadina lampeggia a ritmo. Sembra un segnale. Non lo è.', orologio: 1 },
  { s: 'Una chiave appesa a un chiodo, con l\'etichetta illeggibile. Quasi.', chiave: 1 },
  { s: 'Il corridoio è esattamente com\'era. È già qualcosa.', paz1: 1 },
  { s: 'Dietro una porta qualcuno mette le sedie in fila. Bussate, e vi lascia passare.', calma: 1 },
  { s: 'Un gettone rotola fuori da sotto una porta.', gett: 1 },
  { s: 'Una campanella suona una volta, piano. Dall\'eco si capisce com\'è fatto il reparto.', mappa: 1 },
  { s: 'Un camice pulito, piegato su una sedia. Nessuna targhetta.', camice: 1 },
  { s: 'Nei tubi il Primario prova una frase. La ripete due volte.', salva: 1 },
  { s: 'Da una finestra murata passa un filo d\'aria vera.', pazTutti: -1, tutti: 5 },
  { s: 'Sul muro c\'è una freccia di gesso, fresca.', passaggio: 1 },
  { s: 'Un telefono squilla in un altro reparto. Qualcuno, là, risponde al posto vostro.', orologio: -6 },
  { s: 'Un armadio aperto: bende, e un biglietto. «Per chi passa.»', tutti: 10, att: 1 },
  { s: 'Per un momento il corridoio è quello del 1978: luce calda, voci lontane, tutto in ordine.', tutti: 16, pazTutti: -1 }
];
// Gli oggetti maledetti: danno qualcosa di vero, e chiedono un prezzo finche' li tenete
export const MALEDETTI = {
  chiave: { n: 'La chiave che apre tutto', ic: 'm_chiave', da: 'Apre la porta di ogni boss, anche se non avete trovato la sua chiave.', vuole: 'Ogni volta che la usate, il telefono squilla.' },
  camice: { n: 'Il camice col vostro nome', ic: 'm_camice', da: 'In ogni reparto un gruppo di nemici vi scambia per personale, e vi lascia passare.', vuole: 'Le telefonate del Primario sono tutte per chi lo indossa.', chi: 1 },
  campanella: { n: 'La campanella d\'argento', ic: 'm_campanella', da: 'In ogni scontro un nemico va a vedere chi ha suonato: perde il primo turno.', vuole: 'Ogni tre scontri la sente anche qualcun altro: un nemico in più.' },
  gettone: { n: 'Il gettone che non finisce', ic: 'm_gettone', da: 'Ai distributori prendete quello che volete, senza pagare.', vuole: 'Va tutto sul conto: a ogni cosa presa, il prossimo boss ha più vita.' },
  orologio: { n: 'L\'orologio fermo alle sei meno cinque', ic: 'm_orologio', da: 'Dite l\'ora esatta ai boss: ci restano male, e perdono due turni.', vuole: 'Anche loro hanno riposato fino all\'ultimo minuto: hanno più vita.' },
  torcia: { n: 'La torcia che illumina anche dietro', ic: 'm_torcia', da: 'Vedete sulla mappa che cosa c\'è nelle stanze vicine, e nessuno comincia prima di voi.', vuole: 'La luce si vede da lontano: il telefono squilla il doppio.' }
};
// Quello che si sente quando esce uno, e quando esce venti
export const UNO = ['Il dado ha deciso di non aiutarvi.', 'Succede. Qui succede spesso.', 'Il Primario, da qualche parte, sorride.', 'Nemmeno la fortuna vi guarda.', 'La porta resta chiusa. E voi fuori.', 'Poteva andare peggio. Forse.', 'Il telefono squilla. Coincidenza.', 'Segnato sul registro, in rosso.', 'Le sedie in fila vi giudicano.', 'Si riprova. Se vi lasciano.'];
export const VENTI = ['Persino l\'ospedale trattiene il fiato.', 'Così si fa. Da qualche parte applaudono.', 'Il Primario resta senza parole. Bene.', 'La fortuna, per una volta, è di casa.', 'Perfetto. Quasi sospetto.', 'Le luci si accendono da sole.', 'Segnato sul registro, in bella copia.', 'Nemmeno le tubature osano ripetere.', 'Chi vi guarda, annuisce.', 'Uscirete di qui. Forse.'];
// Davanti al fuoco: quello che dice chi resta sveglio, e il suo modo di fare la guardia
export const FUOCO = {
  garzone: { m: 'Spinge un armadio contro la porta', t: ['«Dormite. Se arriva qualcuno, lo spazzo.»', '«All\'osteria a quest\'ora si lavano i bicchieri. Mi mancano, i bicchieri.»'] },
  diva: { m: 'Canta piano, e nessuno osa entrare', t: ['«Prima di uno spettacolo non dormo mai.»', '«Ho cantato in posti peggiori. Applaudivano di meno.»'] },
  dottore: { m: 'Si siede contro la porta. Ci sta comodo', t: ['«Russate in tre tonalità. È interessante.»', '«Qui ho fatto il tirocinio. Credo. Ero un altro.»'] },
  zolfo: { m: 'Uno spago, un campanello e tre provette', t: ['«Il fuoco l\'ho acceso io. Non chiedete con cosa.»', '«Se la fiamma diventa verde, spostatevi.»'] },
  ctrlz: { m: 'Dorme un minuto per volta', t: ['«Ho messo una sveglia. Su un telefono che non ho.»', '«Se va male torno indietro di cinque minuti. Voi intanto dormite.»'] },
  tempera: { m: 'Dipinge un muro sopra la porta', t: ['«Vi ho disegnati mentre dormivate. Siete venuti mossi.»', '«Il buio qui è di tre colori diversi.»'] },
  cartomante: { m: 'Fa un solitario, e vede chi arriva', t: ['«Stanotte non viene nessuno. L\'ultima volta ho sbagliato di poco.»', '«Dormite, tanto lo so già cosa sognate.»'] },
  astrologo: { m: 'Guarda il soffitto, e prende appunti', t: ['«Da qui non si vede il cielo. Me lo ricordo.»', '«Saturno è contrario. Però è sempre contrario.»'] },
  sarta: { m: 'Rammenda, e l\'ago fa più rumore dei passi', t: ['«Vi ho ricucito le giacche. Non chiedete col filo di chi.»', '«Fermi. Mi manca una manica.»'] },
  lampionaio: { m: 'Tiene il lume basso, e gira gli angoli', t: ['«Tutto tranquillo. L\'ho detto anche nel 1978.»', '«Se la fiamma si piega, c\'è una porta aperta.»'] },
  custode: { m: 'Chiude a chiave, e si siede sulla chiave', t: ['«Tre mandate. Una per ognuno di voi.»', '«Dormite. Se bussano, non ci siamo.»'] }
};
// Il turno di notte: una telefonata a testa
export const NOTTE = [['Ore 1:10', '«Qui è il Primario. Volevo solo sapere se siete svegli.»'], ['Ore 3:40', '«Il letto dodici chiede di voi. Il letto dodici è vuoto. Ma chiede.»'], ['Ore 5:55', '«Restate ancora cinque minuti. Fuori piove, e qui il telefono è caldo.»']];
// Chi e' davvero il Primario: uno diverso a ogni partita. Tre indizi; con due si capisce, e nell'ultima stanza si puo' usare.
export const SEGRETI = {
  centralinista: { n: 'Il Primario è il centralinista', ind: ['In un cassetto c\'è un camice nuovo, mai messo. Nella tasca, una cuffia da telefono consumata.', 'La firma del Primario è identica alla scritta «chiamate ricevute».', 'Una foto del personale, 1978. Lui è in fondo, con la cornetta in mano. Non è vestito da medico.'],
    capito: 'Non è mai stato un medico. Rispondeva al telefono, ed è rimasto l\'ultimo. Al telefono non può più farvi niente.', via: 'Chiamarlo «centralino»', q: null, dopo: 'Si ferma con il dado in mano. «Interno?» chiede, per abitudine. È stanco, e si vede.', mod: { hp: 0.6, dritto: 1, scoperto: 1 } },
  tre: { n: 'Il Primario sono in tre, a turno', ind: ['Il quaderno delle consegne ha tre calligrafie diverse. Tutte firmano «il Primario».', 'In Mensa ci sono sempre tre vassoi pronti.', 'Dai tubi si sente litigare: «Stanotte tocca a te». «No, a te.»'],
    capito: 'Sono in tre e si danno il cambio. E non si sopportano.', via: 'Chiedere a chi tocca stanotte', q: 'car', dopo: '«A lui.» «A lui!» Dietro il paravento comincia una discussione. Uno se ne va sbattendo la porta.', mod: { hp: 0.7, dorme: 2, morso: 0.85 } },
  posto: { n: 'Il Primario è l\'ospedale', ind: ['Al telefono si sente sempre il rumore della stanza in cui siete voi.', 'Nessuno dei boss lo ha mai visto. Neanche la Caposala.', 'Avete staccato una cornetta dal muro. La voce ha continuato dal rubinetto.'],
    capito: 'Non c\'è nessun Primario. È il posto che parla: ha imparato ascoltando.', via: 'Parlare al posto, non a lui', q: 'sag', finale: 'spento', dopo: 'Non c\'è nessuno da battere.' },
  ospite: { n: 'Il Primario è rimasto per scelta', ind: ['Un letto rifatto meglio degli altri, con dei libri e una foto del mare.', 'Il registro del 1978 lo segna come «ospite». Il giorno dopo, come «Primario».', 'Quando suona una campanella, è lui che risponde: «arrivo».'],
    capito: 'Era uno di quelli che stavano qui. È rimasto a badare al posto, e nessuno gli ha mai detto che poteva smettere.', via: 'Invitarlo a uscire con voi', q: 'car', finale: 'insieme', dopo: 'Guarda la porta. Poi voi. Poi la porta.' },
  direttore: { n: 'Il Primario sa benissimo che è chiuso', ind: ['Nel suo studio ci sono i giornali dal 1978 a oggi. Tutti letti, tutti sottolineati.', 'La lettera di chiusura è stata aperta e richiusa tante volte. I bordi sono morbidi.', 'Il menù della Mensa cambia davvero ogni giorno. Lo scrive lui, a mano.'],
    capito: 'Lo sa. Finché qualcuno risponde al telefono, per lui l\'ospedale è aperto.', via: 'Chiedergli di firmare la chiusura', q: 'car', finale: 'chiuso', dopo: 'Prende la penna. La posa. La riprende.' },
  turno: { n: 'Il Primario è quello della volta scorsa', ind: ['In un armadietto ci sono uno zaino, una torcia e una mappa disegnata a mano. La strada è la vostra.', 'Al telefono ha detto «ti mando la posizione». Nel 1978 non si diceva.', 'Il distributore ricorda l\'ultimo ordine: tre caffè. Uno non è mai stato ritirato.'],
    capito: 'È uno come voi. È sceso con due amici, ha premuto un pulsante, e alla fine qualcuno doveva restare a rispondere.', via: 'Ridargli il suo zaino', q: 'sag', finale: 'zaino', dopo: 'Apre la tasca davanti. C\'è ancora lo scontrino.' },
  serratura: { n: 'Il Primario è chiuso fuori', ind: ['Al telefono, sotto la voce, si sente una strada. Ogni tanto un clacson.', 'Un mazzo di chiavi vecchie che non aprono più nessuna porta. Sull\'etichetta c\'è scritto «Primario».', 'Dietro la finestra murata qualcuno aspetta. Ogni tanto prova la maniglia.'],
    capito: 'Nel 1978 hanno cambiato la serratura, e nessuno l\'ha avvisato. Telefona da una cabina. I tre pulsanti servono ad aprire a lui.', via: 'Dirgli che gli aprite voi', q: 'car', finale: 'serratura', dopo: 'Il paravento cade. C\'è solo un camice, con la cornetta sulla spalla. «Davvero?» dice la voce, da lontano.' },
  firma: { n: 'La lettera di chiusura l\'ha scritta lui', ind: ['La calligrafia del registro, del menù e della lettera di chiusura è la stessa.', 'In archivio ci sono tre copie della lettera. La firma è sempre cancellata, e riscritta.', 'La caldaia si ricorda di lui: «quello che scriveva sempre».'],
    capito: 'L\'ha firmata nel 1978, e da allora telefona per rimangiarsela. Finché nessuno gliela mette davanti, per lui non è mai partita.', via: 'Dirgli che l\'ha già firmata lui', q: 'sag', finale: 'giro', dopo: 'Prova a rifare la firma, diversa. Viene uguale.' },
  archivista: { n: 'Il Primario è l\'archivista', ind: ['L\'archivio è l\'unica stanza spolverata di tutto l\'ospedale.', 'Al telefono sa cose di voi che può sapere solo una cartella. Le dice piano, come un avvertimento.', 'Nelle pagine vecchie del quaderno delle consegne lo chiamano «quello delle carte».'],
    capito: 'Non ha mai curato nessuno: custodiva le cartelle. Vi spaventa perché nessuno le legga. Se non ne avete aperta nemmeno una, vi crederà.', via: 'Dirgli che non siete qui per le cartelle', q: 'car', finale: 'custode', dopo: 'Vi guarda le mani. Sono vuote.' }
};
// Come puo' andare a finire
export const FINALI = {
  sabotatore: { n: 'Il sabotatore', t: 'Uno di voi lavorava per lui fin dall\'ingresso. Gli altri hanno un letto col nome già scritto. Lui ha la chiave del reparto.', come: 'Siate il sabotatore, arrivate a pazzia 5 e battete gli altri.' },
  dimessi: { n: 'Dimessi', t: 'Il Primario guarda il suo dado: ha fatto uno. Si toglie il camice, lo piega, e per la prima volta dal 1978 timbra l\'uscita.', come: 'Battete il Primario.', buono: 1 },
  chiuso: { n: 'Chiuso per sempre', t: 'Firma. Una firma lunga, con tutti i nomi. Poi spegnete le luci insieme, reparto per reparto, e nessuno resta dentro.', come: 'Nell\'archivio c\'è una lettera che nessuno gli ha mai letto.', buono: 1 },
  insieme: { n: 'In quattro', t: 'Esce con voi. Sul portone si ferma, si gira, dice «arrivo» a nessuno. Poi chiede dov\'è il mare.', come: 'Scoprite perché è rimasto.', buono: 1 },
  spento: { n: 'Il posto si spegne', t: 'Gli dite che può smettere. I rubinetti si chiudono, i letti smettono di cigolare. L\'ultimo telefono fa mezzo squillo, come uno sbadiglio.', come: 'Scoprite chi è che telefona davvero.', buono: 1 },
  zaino: { n: 'Fine turno', t: 'Appoggia la cornetta, si toglie il camice e si mette lo zaino. Chiede che anno è. Glielo dite. Si siede un momento, poi esce con voi.', come: 'Scoprite chi c\'era prima di voi.', buono: 1 },
  visita: { n: 'La visita', t: 'Entra qualcuno con un mazzo di fiori. Chiede gli orari, i pasti, chi sono i medici. Il Primario apre la bocca e non gli viene in mente niente. A ogni domanda si spegne un reparto.', come: 'Fate arrivare qualcuno da fuori.', buono: 1 },
  notte: { n: 'Il turno di notte', t: 'Alle sei il turno finisce. Il Primario firma il foglio delle presenze: ci siete tutti, nessuna assenza. Il portone si apre da solo, come a tutti quelli che smontano.', come: 'Offritevi di rispondere al telefono al posto suo.', buono: 1 },
  casa: { n: 'Una casa', t: 'Non lo chiudete. Aprite le finestre, togliete le serrature, rifate i letti per chi ne ha bisogno. Adesso il telefono squilla solo se qualcuno chiama davvero.', come: 'Capite chi è il Primario e trattate bene il posto.', buono: 1 },
  serratura: { n: 'Cambio della serratura', t: 'Gli aprite. Lui entra, voi uscite: sulla soglia vi fate un cenno, come a un cambio turno. Poi, da dentro, si sente dire per la prima volta: «San Dado, buonasera».', come: 'Scoprite da dove telefona.', buono: 1 },
  giro: { n: 'L\'ultimo giro', t: 'Firma di nuovo, davanti a voi. Poi fa il giro: Corsia, Mensa, Caldaie, una luce alla volta. Ci mette il suo tempo. Voi aspettate al portone, e nessuno gli mette fretta.', come: 'Scoprite chi ha scritto la lettera.', buono: 1 },
  custode: { n: 'In buone mani', t: 'Vi consegna le chiavi dell\'archivio, una per una, dicendo di chi sono. Poi stacca il telefono, piano: adesso qualcuno sa dove stanno le carte, e non le ha lette.', come: 'Scoprite che cosa custodisce, senza leggerlo.', buono: 1 },
  fuga: { n: 'Dal portone', t: 'Siete fuori. Tutti vivi, zero medaglie. Dietro di voi un telefono continua a squillare. Nessuno di voi si gira. Quasi nessuno.', come: 'Trovate qualcuno che tenga aperto il portone.', buono: 1 },
  primario: { n: 'Il nuovo Primario', t: 'Il camice gli sta bene. Si siede, tira su la cornetta e aspetta. Gli altri due escono. Il telefono, a casa loro, squilla quella notte stessa.', come: 'Qualcuno di voi gli crede troppo, e accetta il suo posto.' },
  ricoverati: { n: 'Ricoverati', t: 'Letti nuovi in Corsia, coi vostri nomi già scritti. Il Primario compila le cartelle fischiettando.', come: 'Cadete tutti.' },
  suoi: { n: 'Tutti dalla sua parte', t: 'Vi ha convinti. Camici nuovi, turni nuovi. Quando il telefono squilla rispondete voi: «San Dado, buonasera».', come: 'Lasciate che vi convinca tutti.' }
};
// Le quattro voci di chi ha ascoltato troppo il telefono
export const VOCI_O = {
  cen: { n: 'La Centralinista', col: '#7fd3ff', fig: 'v_cen', d: 'Smista chiamate. Parla a numeri.',
    dir: ['«Interno {n}: {dove} c\'è {cosa}. Passo la linea?»', '«Attenda in linea. {Dove}: {cosa}.»', '«Mi risulta {cosa}, {dove}. Confermo.»'], colpo: ['«Linea libera. Colpisca adesso.»', '«Le passo un venti. Resti in linea.»', '«Chiamata in arrivo per lui. La consegni lei.»'], roba: ['«C\'è un pacco per lei. Sotto il termosifone.»', '«Oggetti smarriti, interno sette. È roba sua.»'], amico: ['«{amico} ha risposto al telefono, quando lei non guardava. Glielo chieda.»'], patto: ['«Mi lasci {n} punti vita in garanzia e le passo la stanza della chiave.»'] },
  cuo: { n: 'Il Cuoco di notte', col: '#ffb25e', fig: 'v_cuo', d: 'Dosi, tempi, assaggi. Non alza mai la voce.',
    dir: ['«{Dove} c\'è {cosa}. Servire caldo.»', '«Sento odore di {cosa}, {dove}. Fìdati del naso.»', '«Ricetta: tre passi {dove}, e trovi {cosa}.»'], colpo: ['«È cotto al punto giusto. Affonda adesso.»', '«Un colpo solo, deciso. Come col pane.»', '«Adesso, che è tenero.»'], roba: ['«Seconda mensola, dietro le conserve del \'77. Prendi.»', '«Ti ho lasciato un piatto. È lì sotto.»'], amico: ['«{amico} ha già assaggiato la terza portata. Sa che cosa c\'era scritto.»'], patto: ['«{n} punti vita, a fuoco lento, e ti dico dove tengono la chiave.»'] },
  fuo: { n: 'Il Fuochista', col: '#ff7a5e', fig: 'v_fuo', d: 'Frasi corte. Dice «noi»: lui e la caldaia.',
    dir: ['«Noi sentiamo {cosa}, {dove}. Pressione alta.»', '«{Dove}: {cosa}. Noi non sbagliamo.»', '«Tubo {dove}. In fondo c\'è {cosa}.»'], colpo: ['«Sfiata. Adesso. Colpite.»', '«Pressione a cento. Mollate tutto.»', '«Noi spingiamo. Tu mena.»'], roba: ['«Sotto la griglia c\'è qualcosa. A noi non serve.»', '«Dietro il tubo. Metti la mano.»'], amico: ['«{amico} ha chiuso una valvola senza dirlo. La pressione sale da allora.»'], patto: ['«Noi abbiamo fame. {n} punti vita. E ti diciamo la chiave.»'] },
  vis: { n: 'La Visitatrice', col: '#d9a6ff', fig: 'v_vis', d: 'Educata, precisa. È venuta a trovare qualcuno e non l\'ha trovato.',
    dir: ['«Mi hanno detto che {dove} c\'è {cosa}. Io ci sono passata.»', '«Se va {dove}, trova {cosa}. Le visite sono fino alle cinque.»', '«Cercavo qualcuno, {dove}. C\'era solo {cosa}.»'], colpo: ['«Se posso permettermi: adesso.»', '«Si è distratto. Lo faccia ora, con garbo.»', '«Sta guardando l\'orologio. Ne approfitti.»'], roba: ['«Ho lasciato un pensierino, lì in basso. Lo prenda pure.»', '«Quell\'ombrello non è di nessuno. Guardi dentro.»'], amico: ['«{amico} ha detto il suo nome a qualcuno. Glielo chieda, con calma.»'], patto: ['«Mi costa un favore, e a lei {n} punti vita. Ma so dov\'è la chiave.»'] }
};
// Che cosa succede a chi gli crede. su: che cosa ci guadagna, giu: che cosa rischia
export const LIVELLI = [null,
  { n: 'Le voci', dice: '«Le sente anche lei, vero? Non si preoccupi. Una delle quattro è sincera.»', su: 'Sente quattro voci. Una dice sempre la verità: se la riconosce, vale oro.', giu: 'Una mente sempre. Le altre due fanno come gli pare.' },
  { n: 'I muri respirano', dice: '«Guardi bene quel muro. No, non quello. Quello che la sta guardando.»', su: 'Vede i passaggi segreti: li trova segnati sulla mappa.', giu: 'Qualcuno se lo inventa. E ci dà una testata.' },
  { n: 'L\'amico', dice: '«Mi saluti il suo amico. Come, quale amico? Quello lì, accanto a lei.»', su: 'C\'è un amico che vede solo lui. Nelle prove tira due dadi e tiene il migliore, e in combattimento l\'amico dà una mano.', giu: 'Ogni tanto l\'amico si sbaglia, e colpisce uno di voi.' },
  { n: 'Dietro il paravento', dice: '«Venga, venga a vedere da questa parte. Da qui i dadi si vedono tutti.»', su: 'Vede il dado dei nemici prima che lo tirino, e le mosse del Primario.', giu: 'È a un passo dal crederci del tutto. Ancora una telefonata e passa dalla sua parte.' },
  { n: 'Dalla sua parte', dice: '«Benvenuto a bordo. Il suo primo turno comincia adesso.»', su: 'Se gli altri due lo battono, torna in sé.', giu: 'Adesso è un nemico.' }
];
// Il telefono: la frase dipende da quello che avete appena combinato
export const CHIAMATE = {
  boss: ['«Ho saputo del reparto. Non si preoccupi: mando subito qualcuno a sostituirlo. Lei intanto resti in linea.»'], dormito: ['«Ha riposato bene? Qui i letti sono comodi. Ne ho fatto preparare uno anche per domani.»'], porta: ['«Quella porta era chiusa per un motivo. Adesso dovrò farla riparare. A spese di chi, secondo lei?»'],
  paziente: ['«Ha fatto uscire un ospite senza le dimissioni. Se si perde, la responsabilità è sua. Lo sa, vero?»'], camici: ['«Ah, è in servizio. Bene. Allora mi riporti i suoi compagni in Corsia.»'], firmato: ['«Vedo la sua firma. Ottimo. Il turno di notte è scoperto: lo prenda lei.»'], caldo: ['«Fa un bel caldo, vero? Vede che quando collabora, qui si sta bene.»'], freddo: ['«Fa freddo, vero? Riaccenda, per favore. Lo dico per lei.»'],
  finestra: ['«Quella finestra era murata per la sicurezza di tutti. Adesso entra aria. Entrano voci.»'], consegne: ['«Ha letto le consegne. Allora sa già che cosa deve fare. Non svegliarmi, era scritto chiaro.»'], indizio: ['«Quelle sono carte vecchie, non la riguardano. Le rimetta a posto e non ne parliamo più.»'], paz3: ['«Lei mi capisce, vero? Gli altri sono agitati, ma lei è lucido. Mi aiuti a calmarli.»'], divisi: ['«Siete sparsi per i reparti. Così non si lavora. Torni in Corsia, gli altri la raggiungono.»'], lettera: ['«Quella lettera è una pratica vecchia, già evasa. Non c\'è bisogno di leggerla a voce alta.»'],
  altoparlante: ['«Prova. Prova. Mi sentite? Certo che mi sentite.»', '«Si avvisa il gentile personale che uno di voi mi sta dando ragione.»', '«Qui è la Direzione. Lei. Sì, lei, con quella faccia. Mi ascolti.»', '«La linea è caduta. Succede, con questi impianti vecchi. Allora parlo più forte.»'],
  sempre: ['«Buonasera. Risulta che siete ancora qui. Come tutti.»', '«Abbiamo un letto libero. Ha già il suo nome.»', '«I suoi amici parlano di lei, quando non c\'è.»', '«Mi dica: chi è entrato per primo? Ne è sicuro?»', '«Tiri un dado. Io so già che cosa esce.»', '«Lei è qui dal 1978. Se lo ricorda, adesso?»', '«Fuori non c\'è niente per lei. Qui invece ha un posto.»', '«L\'orario delle visite è finito. Lei però può restare.»']
};
// Quello che sa fare solo lui, una volta per reparto: la prova della sua caratteristica passa da sola
export const TALENTI = { garzone: 'Spallata: quello che è davanti si sposta', diva: 'Entrata in scena: nessuno sa dirle di no', dottore: 'Ci mette un organo di scorta', zolfo: 'La fiala buona, quella che teneva da parte', ctrlz: 'Annulla: torna indietro e la rifà giusta', tempera: 'Pennellata: si disegna la strada', cartomante: 'Lo sapeva già: era scritto nella terza carta', astrologo: 'Oggi gli astri sono dalla sua. Oggi', sarta: 'Un punto qui, uno lì, ed è a posto', lampionaio: 'Alza il lume: adesso si vede dove passare', custode: 'Nel mazzo c\'è una chiave anche per questo' };
// I pazienti: ognuno e' qualcuno, e a ognuno si chiede una cosa sola
export const PAZIENTI_O = [
  { n: 'Il contabile', t: '«Io qui facevo i conti. Il Primario bara, comunque.»', v: [{ t: '«Bara come?»', si: { indizio: 1, s: 'Ve lo racconta piano, con le cifre.' } }, { t: '«E i conti tornano?»', si: { oro: 24, s: 'No. La differenza ce l\'ha in tasca lui, e la dà a voi.' } }] },
  { n: 'La signora del calendario', t: '«Che anno è? No, non me lo dica. Me lo tengo per dopo.»', v: [{ t: '«Dov\'è la chiave?»', si: { chiave: 1, s: 'Ha segnato anche quella, con una crocetta.' } }, { t: '«Il telefono quando suona?»', si: { orologio: -4, s: 'Sa gli orari a memoria. E sa dove si stacca.' } }] },
  { n: 'Il nipote', t: '«Ero venuto a trovare mia zia. Lei è uscita nell\'82. Me l\'ha detto lei stessa.»', v: [{ t: '«Le chiavi chi le ha?»', si: { chiave: 1, s: 'Lo sa. Dalla sala d\'attesa si vede tutto.' } }, { t: '«Che cosa le aveva portato?»', si: { tutti: 12, s: 'Biscotti. Tenuti benissimo.' } }] },
  { n: 'Quello col cestino', t: '«La mensa. Non mangiate alla mensa. Io ho questi, tenete.»', v: [{ t: 'Accettate la merenda', si: { tutti: 14, s: 'Pane, formaggio, una mela. Siete a posto fino a stasera.' } }, { t: '«La tenga lei. Chi c\'è, là fuori?»', si: { svela: 'lotta', s: 'Li conta sulle dita, stanza per stanza.' } }] },
  { n: 'La portavoce', t: '«Ditelo voi al Primario, che abbiamo chiuso. A me non dà retta.»', v: [{ t: '«Come gli si parla?»', si: { indizio: 1, s: 'Lo ha studiato per anni. Adesso tocca a voi.' } }, { t: '«Glielo diciamo. Lei ci tiene la linea occupata?»', si: { orologio: -4, s: 'Ha già la cornetta in mano.' } }] },
  { n: 'Quello delle scarpe', t: '«Le mie scarpe! Ecco dov\'erano.»', v: [{ t: '«C\'è qualcosa dentro?»', si: { oro: 24, s: 'Le monete le teneva lì apposta. A lui servivano le scarpe.' } }, { t: '«Quel tacco si apre?»', si: { att: 1, s: 'Si apre. Se n\'era dimenticato anche lui.' } }] },
  { n: 'Il giocatore di scacchi', t: '«Quarant\'anni contro lo stesso muro. Vince lui, ma di poco.»', v: [{ t: 'Una partita veloce', si: { tutta: { int: 3 }, s: 'Perdete in sei mosse. Ma avete capito come.' } }, { t: '«Il muro è vuoto?»', si: { passaggio: 1, s: 'Bussa due volte, e sorride: quello accanto, sì.' } }] },
  { n: 'La maestra di ballo', t: '«Qui si ballava dalle 16 alle 16 e 10. Ho avuto tempo di ripassare.»', v: [{ t: 'Vi fate insegnare un passo', si: { tutta: { des: 3 }, s: 'Uno, due, tre. Avete pestato solo due piedi, e nessuno dei suoi.' } }, { t: 'La fate ballare voi', si: { tutti: 14, s: 'Un valzer intero, senza musica. Vi sentite meglio tutti.' } }] },
  { n: 'La guardarobiera', t: '«Ho i cappotti di tutti. Nessuno è mai tornato a prenderli.»', v: [{ t: 'Guardate nelle tasche', si: { att: 1, s: 'In quella giusta c\'era un attrezzo.' } }, { t: 'Ve ne fate prestare uno pesante', si: { prossimo: { guardia: 14 }, s: 'Vi sta grande. Meglio.' } }] },
  { n: 'Quello che ascoltava la radio', t: '«Il meteo di ieri dava pioggia. Aveva ragione.»', v: [{ t: '«E di là, che si sente?»', si: { svela: 'premio', s: 'Qualcosa che luccica, dice. Si sente anche quello.' } }, { t: 'Ascoltate il meteo con lui', si: { tutta: { sag: 3 }, s: 'Domani sereno. Ve lo tenete stretto.' } }] }
];

// Quello che ogni fatto cambia, in poche parole: si legge prima di scegliere. Gli effetti sui boss li aggiunge il gioco.
export const CORTI = {
  firmato: [['su', 'Le porte chiuse a chiave si aprono da sole']], strappato: [['su', 'Meno telefonate']], ignorato: [['giu', 'Dopo due boss, più telefonate']], orario: [['giu', 'Più telefonate']], fermo: [['su', 'Meno telefonate']],
  acqua: [['su', 'In Mensa cominciate sempre voi']], camici: [['su', 'In Corsia i nemici vi lasciano passare']], finestra: [['su', 'In Corsia il telefono non prende']], fuori: [['su', 'Il portone si apre: potete uscire quando volete']],
  filo: [['su', 'Il telefono non squilla più'], ['giu', 'Il Primario passa all\'altoparlante']], deviate: [['su', 'Tre telefonate le prende la Gelatina: −10% di vita l\'una']], chiusa: [['su', 'In Mensa niente più nemici']],
  carbone: [['su', 'Dopo gli scontri recuperate 11, non 6'], ['giu', 'In Corsia torna un gruppo di nemici']], sbarra: [['giu', 'Dopo gli scontri non recuperate vita']], urlo: [['su', 'Un gruppo di nemici in meno per reparto'], ['giu', 'Telefonate più difficili']],
  tappati: [['su', 'Telefonate più facili'], ['giu', 'I nemici cominciano più spesso']], sedie: [['su', 'Nei Dormitori riposate il doppio']], bussano: [['su', 'Cominciate voi più spesso']], consegne: [['su', 'Il prossimo boss perde due turni']], falsa: [['su', 'Un nemico in meno in ogni gruppo']],
  carrello: [['su', 'Tutte le trappole bloccate']], musica: [['su', 'Meno telefonate']], posta: [['su', 'Nell\'ultima stanza potrete far entrare una visita']], consegnate: [['su', 'I pazienti liberati danno un attrezzo']], candela: [['su', 'Prove: Fortuna +20 a tutti']],
  nomi: [['su', 'In Corsia cominciate sempre voi']], scritti: [['su', 'Chi passa col Primario combatte a metà']], luce: [['su', 'Le trappole si riconoscono sempre'], ['giu', 'Più telefonate']], buio: [['su', 'Girare intorno ai nemici: due dadi'], ['giu', 'Le trappole si vedono solo da vicino']],
  bagno: [['su', 'Prove: Carisma +15 a tutti']], venti: [['su', 'Prossimo boss: il primo colpo di ognuno è un venti']], inventario: [['su', 'In Mensa un gruppo di nemici in meno']], sonno: [['su', 'Quando vi accampate non vi sorprende nessuno']], lenzuolo: [['su', 'I tre boss piccoli perdono un turno']],
  data: [['su', 'La lettera di chiusura convince di più']], quarto: [['su', 'Dire al Primario chi è diventa più facile']], badile: [['su', 'Prove: Forza +15 a tutti']], ritmo: [['su', 'Meno telefonate']], aspira: [['su', 'In Caldaie i nemici partono Deboli']]
};
// Rifare una cosa gia' fatta: il gioco lo dice prima, e dopo ci ride
export const BEFFE = ['Complimenti: avete aperto una porta aperta.', 'L\'avevate già fatto. Viene identico, e serve ancora meno.', 'Uno di voi lo dice, piano: «Ma questa non l\'avevamo già fatta?». Silenzio.', 'Il Primario prende nota: «Ripetono i gesti. Interessante».', 'Qui c\'era una ricompensa. C\'era.', 'Un\'occasione buttata, ma con grande convinzione.', 'Il posto vi guarda come si guarda uno che spinge dove c\'è scritto «tirare».'];
// Le telefonate che non si vincono col dado. Domande: bisogna essere stati attenti. Offerte: bisogna decidere
export const DOMANDE = {
  anno: { t: '«Domanda facile. In che anno abbiamo chiuso? Cioè: in che anno dicono che abbiamo chiuso?»', giusta: 'Nel 1978', altre: ['Nel 1968', 'Nel 1987'] },
  primo: '«Vediamo se sta attento. In quale reparto siete entrati per primo?»', ultimo: '«Lei ha buona memoria? Chi avete battuto per ultimo?»', scelta: '«Mi risulta una cosa sul suo conto. {dove}: che cosa avete fatto?»',
  forte: '«Una curiosità mia. Chi di voi ha più {dote}?»', risposto: '«Con chi ho parlato, l\'ultima volta? No, non me lo ricordo. Se lo ricorda lei?»',
  bene: ['«Esatto. Peccato. Avevo già preparato il letto.»', '«Giusto. Odio quando è giusto.»', '«Risposta corretta. Riattacco io, stavolta.»'], male: ['«No. Vede? Comincia a confondersi. È così che si comincia.»', '«Sbagliato. Se lo segna lei o lo segno io?»', '«Eh, no. Però l\'ha detto con una tale sicurezza.»']
};
export const OFFERTE = [
  { id: 'chiave', t: '«Le dico dov\'è la chiave. In cambio, mi dia ragione. Una volta sola.»', da: ['La chiave del boss segnata sulla mappa'], vuole: ['Pazzia +1 a chi risponde'] },
  { id: 'cura', t: '«La sento stanca. Tutti quanti. Le mando il carrello delle medicine, quelle buone. Il conto lo mandiamo al reparto.»', da: ['+30 vita a testa'], vuole: ['Prossimo boss: vita +14%'] },
  { id: 'cimelio', t: '«Ho qui una cosa che vi piacerà. La lascio dietro la porta. Però poi mi risponda sempre, eh.»', da: ['Un cimelio a scelta'], vuole: ['Da adesso il telefono squilla più spesso'] },
  { id: 'gettoni', t: '«Tre gettoni. Per lei. Mi serve solo la sua cartella, aggiornata.»', da: ['3 gettoni'], vuole: ['La caratteristica più alta di chi risponde: −8'] },
  { id: 'sgombro', t: '«Vi libero il corridoio. Due gruppi, a casa. Domani però li voglio tutti in Direzione, con me.»', da: ['Due gruppi di nemici in meno'], vuole: ['Nell\'ultimo scontro il Primario ha il 12% di vita in più'] }
];
export const DISPETTI = { rumore: ['Il prossimo gruppo di nemici è sveglio, e comincia lui', '«Non rispondono. Svegliate il reparto.»'], monete: ['Vi addebita la chiamata: −{n} monete', 'Clic, dice il centralino. E la borsa pesa meno.'], gettone: ['Si riprende un gettone', 'Un gettone rotola via da solo, verso il telefono più vicino.'], manda: ['Manda qualcuno a vedere', '«Non rispondono. Vada a vedere lei.»'], peso: ['−{n} vita a testa: lo squillo vi entra in testa', 'Dieci squilli. Li contate tutti, anche dopo.'] };
