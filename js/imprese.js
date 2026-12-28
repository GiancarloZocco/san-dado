// Le missioni: cosa fare con un attrezzo trovato perché resti tuo, e lo si possa scegliere prima di scendere.
// Le cose comuni basta portarle fino alle scale. Le rare hanno una missione loro: n quante volte (o quanto, con max), h quando conta.
import { NEMICI } from './nemici.js';
import { IMPRESE_K } from './coppia.js';
import { IMPRESE_S } from './sarta.js';
import { IMPRESE_L } from './lampionaio.js';
import { IMPRESE_Q } from './custode.js';
export const SCALE = { n: 1, scale: 1, t: 'Arriva alle scale di un piano con questo addosso.' };
export const IMPRESE = {
  // armi
  balestra: { n: 80, t: 'Spara 80 tappi.', h: { colpo(b) { b.impresa('balestra'); } } },
  nocche: { n: 7, max: 1, t: 'Dai 7 Cazzotti nello stesso turno.', h: { colpo(b) { b.impresa('nocche', b.f.colpi || 0); } } },
  scudone: { n: 40, max: 1, t: 'Porta la tua Guardia a 40.', h: { dopoAzione(b) { b.impresa('scudone', b.guardia); } } },
  registro: { n: 90, max: 1, t: 'Riscuoti 90 danni di debito da un nemico solo.', h: { colpito(b, v, i, d, o) { if (o.f === 'tecnica') b.impresa('registro', d); } } },
  lancetta: { n: 6, t: 'Vinci 6 scontri con meno di metà vita.', h: { vinto(b) { if (b.P.hp * 2 < b.P.hpMax) b.impresa('lancetta'); } } },
  campanaccio: { n: 150, t: 'Fai mordere i tuoi topi 150 volte.', h: { morsoTopo(b) { b.impresa('campanaccio'); } } },
  dadi: { n: 1, t: 'Fai uscire tre volte lo stesso numero in un turno solo.', h: { colpo(b) { const d = b.f.dadi || []; if (d.some(x => d.filter(y => y === x).length >= 3)) b.impresa('dadi'); } } },
  pugnale: { n: 20, t: 'Vai a segno con 20 Stoccate vere.', h: { stoccata(b) { b.impresa('pugnale'); } } },
  bacchetta: { n: 80, t: 'Fai graffiare Nana 80 volte.', h: { graffiato(b) { b.impresa('bacchetta'); } } },
  candelabro: { n: 40, max: 1, t: 'Fai 40 danni con un solo Colpo dal buio.', h: { colpito(b, v, i, d, o) { if (o.f === 'colpo' && !b.g.lumi) b.impresa('candelabro', d); } } },
  bisturi: { n: 12, t: 'Asporta 12 pezzi.', h: { asportato(b) { b.impresa('bisturi'); } } },
  trapano: { n: 9, max: 1, t: 'Fai 9 giri con un solo Fora.', h: { forato(b, v, x) { b.impresa('trapano', x); } } },
  defibrillatore: { n: 2, t: 'Fatti riprendere 2 volte dal defibrillatore.', h: { ripreso(b) { b.impresa('defibrillatore'); } } },
  contagocce: { n: 60, t: 'Fai cadere 60 gocce.', h: { colpo(b) { b.impresa('contagocce'); } } },
  pentola: { n: 80, max: 1, t: 'Fai 80 danni a un nemico con un botto solo.', h: { colpito(b, v, i, d, o) { if (o.f === 'tecnica') b.impresa('pentola', d); } } },
  gemelli: { n: 12, max: 1, t: 'Scopri 12 ricette.', h: { lanciata(b) { b.impresa('gemelli', (b.P.note || []).length); } } },
  mouse: { n: 80, t: 'Fai 80 Doppi clic.', h: { colpo(b) { if (b.f.att === 'colpo' && !b.inEco) b.impresa('mouse'); } } },
  chiavetta: { n: 40, max: 1, t: 'Copia un attacco da 40 danni o più.', h: { copiato(b, v, n) { b.impresa('chiavetta', n); } } },
  assistente: { n: 25, t: 'Vedi 25 Bug.', h: { bug(b) { b.impresa('assistente'); } } },
  spatola: { n: 40, t: 'Dipingi 40 pennellate.', h: { dipinto(b, v, k) { b.impresa('spatola', k); } } },
  bomboletta: { n: 15, t: 'Fai prendere vita a 15 ritratti.', h: { animata(b) { b.impresa('bomboletta'); } } },
  cavalletto: { n: 6, t: 'Finisci 6 Capolavori.', h: { animata(b, v, n) { if (n >= 7) b.impresa('cavalletto'); } } },
  // mancine
  rete: { n: 10, t: 'Getta la rete su 10 nemici.', h: { mano(b) { b.impresa('rete'); } } },
  spillone: { n: 25, t: 'Punzecchia 25 volte.', h: { mano(b) { b.impresa('spillone'); } } },
  mantello: { n: 20, max: 1, t: 'Porta 20 Guardia da un turno all\'altro.', h: { inizioTurno(b) { if (b.turno > 1) b.impresa('mantello', b.g.portata || 0); } } },
  teschio: { n: 15, t: 'Insulta 15 volte.', h: { mano(b) { b.impresa('teschio'); } } },
  borsello: { n: 100, t: 'Lancia 100 monete.', h: { mano(b) { b.impresa('borsello', 5); } } },
  specchio: { n: 20, max: 1, t: 'Rimanda indietro un colpo da 20 danni.', h: { riflesso(b, v, i, d) { b.impresa('specchio', d); } } },
  campanello: { n: 8, t: 'Fai saltare Nana in faccia a 8 nemici.', h: { mano(b) { b.impresa('campanello'); } } },
  pezza: { n: 25, t: 'Agita il topolino 25 volte.', h: { mano(b) { b.impresa('pezza'); } } },
  scatola: { n: 15, t: 'Posa la scatola 15 volte.', h: { mano(b) { b.impresa('scatola'); } } },
  erba: { n: 3, max: 1, t: 'Con un pizzico solo, fai graffiare tre nemici diversi.', h: { mano(b) { b.impresa('erba', b.g.erba || 0); } } },
  anestesia: { n: 10, t: 'Addormenta 10 nemici.', h: { mano(b) { b.impresa('anestesia'); } } },
  siringa: { n: 20, t: 'Fatti 20 punture.', h: { mano(b) { b.impresa('siringa'); } } },
  ricambi: { n: 12, t: 'Riaccendi 12 innesti.', h: { riacceso(b, v, n) { b.impresa('ricambi', n); } } },
  morsa: { n: 60, max: 1, t: 'Fai 60 danni in un turno solo a un nemico nella morsa.', h: { colpito(b, v, i, d, o) { if (o.f === 'colpo' && b.f.morsa === b.foes[i].uid) { b.f.nellaMorsa = (b.f.nellaMorsa || 0) + d; b.impresa('morsa', b.f.nellaMorsa); } } } },
  scorta: { n: 15, t: 'Rabbocca il becher 15 volte.', h: { mano(b) { b.impresa('scorta'); } } },
  colino: { n: 15, t: 'Filtra 15 volte.', h: { mano(b) { b.impresa('colino'); } } },
  bunsen: { n: 12, t: 'Scalda il becher 12 volte.', h: { mano(b) { b.impresa('bunsen'); } } },
  gattino: { n: 6, t: 'Apri la scatola e trova il gatto 6 volte.', h: { trovato(b) { b.impresa('gattino'); } } },
  caffe: { n: 15, t: 'Bevi 15 caffè.', h: { mano(b) { b.impresa('caffe'); } } },
  firewall: { n: 20, t: 'Fai scottare 20 volte chi ti attacca.', h: { respinto(b) { b.impresa('firewall'); } } },
  antivirus: { n: 25, t: 'Togliti 25 punti di malanni.', h: { ripulito(b, v, n) { b.impresa('antivirus', n); } } },
  floppy: { n: 2, t: 'Ricarica la partita 2 volte.', h: { ricaricato(b) { b.impresa('floppy'); } } },
  tavolozza: { n: 15, t: 'Intingi 15 volte.', h: { mano(b) { b.impresa('tavolozza'); } } },
  acquaragia: { n: 15, t: 'Sciogli 15 nemici.', h: { sciolto(b) { b.impresa('acquaragia'); } } },
  gommapane: { n: 15, t: 'Cancella 15 attacchi.', h: { cancellato(b) { b.impresa('gommapane'); } } },
  fissativo: { n: 8, t: 'Fissa la creatura 8 volte.', h: { fissato(b) { b.impresa('fissativo'); } } },
  // incanti
  clessidra: { n: 7, max: 1, t: 'Fai 7 mosse in un turno solo.', h: { dopoAzione(b) { b.impresa('clessidra', b.f.azioni || 0); } } },
  fischio: { n: 2, t: 'Ferma 2 nemici che stavano preparando un colpo grosso.', h: { incanto(b, v, i) { const e = b.foes[i]; if (e && b.mossa(e)?.t === 'car') b.impresa('fischio'); } } },
  sale: { n: 5, t: 'Togliti 5 malanni.', h: { incanto(b) { b.impresa('sale', b.g.tolti || 0); } } },
  corno: { n: 12, t: 'Suona la carica 12 volte.', h: { incanto(b) { b.impresa('corno'); } } },
  occhio: { n: 60, max: 1, t: 'Fai 60 danni con un Colpo solo.', h: { colpito(b, v, i, d, o) { if (o.f === 'colpo') b.impresa('occhio', d); } } },
  ampolla: { n: 20, max: 1, t: 'Porta a 20 la Brucia o la Muffa di un nemico.', h: { incanto(b, v, i) { const s = b.foes[i]?.st || {}; b.impresa('ampolla', Math.max(s.brucia || 0, s.muffa || 0)); } } },
  uncino: { n: 1, t: 'Dai il colpo di grazia a un boss con l\'uncino.', h: { ucciso(b, v, i, e, o) { if (o.f === 'incanto' && NEMICI[e.id].boss) b.impresa('uncino'); } } },
};
Object.assign(IMPRESE, IMPRESE_K, IMPRESE_S, IMPRESE_L, IMPRESE_Q); // chi e' arrivato dopo: Cartomante, Astrologo, Sarta, Lampionaio, Custode
export const impresaDi = id => IMPRESE[id] || SCALE;
