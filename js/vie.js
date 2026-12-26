// Tre modi di giocare, con le loro cose: il colpo unico, il minestrone di malanni, la bottega (la Tecnica al centro). Con tre cose dello stesso tipo ci si trasforma.
// Non importa niente: cimeli.js e forme.js vengono a prendere qui la loro parte.
const prima = (b, o) => !b.inEco && !(b.f.azioni || 0) && ['colpo', 'tecnica', 'mano'].includes(o?.f); // il primo attacco del turno
const costa = (b, o) => b.f.att ? b.f.costo || 0 : b.costo(o.f); // mentre la mossa parte il costo si sa; sulla carta si calcola
const TUTTI = ['brucia', 'muffa', 'gelo', 'crepa', 'debole', 'bagnato', 'folata', 'congelato', 'stordito'];
export const malanni = e => e ? TUTTI.filter(k => e.st[k] > 0).length : 0; // quanti malanni diversi ha addosso
const dose = (b, k) => ({ brucia: 2 + b.P.piano, muffa: 1 + Math.floor(b.P.piano / 3), gelo: 2, crepa: 1, debole: 1 })[k];
const manca = e => ['brucia', 'muffa', 'crepa', 'gelo', 'debole'].filter(k => !(e.st[k] > 0) && !(k === 'gelo' && e.st.congelato));

export const VIE = {
  // ---- il colpo unico: poche mosse, ma enormi ----
  un_miccia: { r: 1, n: 'Miccia lunga', t: 'Ogni Fiato che ti avanza a fine turno: il primo attacco del turno dopo fa il 25% di danni in più, fino al 75%.', h: { fineTurno(b) { b.g.miccia = Math.min(3, Math.max(0, b.fiato)); }, danno: (b, v, n, i, o) => b.g.miccia && prima(b, o) ? n * (1 + 0.25 * b.g.miccia) : n } },
  un_incudine: { r: 1, n: 'Incudine da passeggio', t: 'Il primo attacco di ogni turno fa il 35% di danni in più.', h: { danno: (b, v, n, i, o) => prima(b, o) ? n * 1.35 : n } },
  un_monocolo: { r: 0, n: 'Monocolo', t: 'Il primo attacco di ogni turno ha il 25% in più di fare danni doppi.', h: { critico: (b, v, n, i, o) => prima(b, o) ? n + 0.25 : n } },
  un_guantone: { r: 1, n: 'Guantone da forno', t: P => `Se in un turno fai una mossa sola, a fine turno prendi ${8 + 3 * (P?.piano || 1)} Guardia. Cresce a ogni piano.`, h: { fineTurno(b) { if (b.f.azioni === 1) b.dai(8 + 3 * b.P.piano); } } },
  un_peso: { r: 2, n: 'Peso da un quintale', t: 'Le mosse che costano 2 Fiato o più fanno il 45% di danni in più.', h: { danno: (b, v, n, i, o) => ['colpo', 'tecnica', 'mano'].includes(o?.f) && costa(b, o) >= 2 ? n * 1.45 : n } },
  un_tamburo: { r: 2, n: 'Grancassa di famiglia', t: 'Un attacco che toglie almeno un quarto della vita a un nemico lo Stordisce. Una volta a turno.', h: { colpito(b, v, i, d) { const e = b.foes[i]; if (b.f.cassa || !(e?.hp > 0) || d < e.max / 4) return; b.f.cassa = 1; b.stordisci(i); } } },
  // ---- il minestrone: tutti i malanni insieme ----
  mi_mestolo: { r: 1, n: 'Mestolo', t: 'I tuoi attacchi fanno il 7% di danni in più per ogni malanno diverso che il nemico ha addosso.', h: { danno: (b, v, n, i) => n * (1 + 0.07 * malanni(b.foes[i])) } },
  mi_dado: { r: 1, n: 'Dado da brodo', t: P => `I nemici cominciano ogni scontro con Brucia ${2 + (P?.piano || 1)}, Muffa ${1 + Math.floor((P?.piano || 1) / 3)} e Crepa 1. Cresce a ogni piano.`, h: { inizioScontro(b) { b.statoTutti('brucia', 2 + b.P.piano); b.statoTutti('muffa', 1 + Math.floor(b.P.piano / 3)); b.statoTutti('crepa', 1); } } },
  mi_sale: { r: 1, n: 'Sale grosso', t: 'A ogni turno, il primo malanno che dai se ne porta dietro un altro, che quel nemico non ha.', h: { ammalato(b, v, i) { if (b.f.sale) return; const l = manca(b.foes[i]); if (!l.length) return; b.f.sale = 1; const k = l[Math.floor(b.caso() * l.length)]; b.stato(i, k, dose(b, k)); } } },
  mi_cucchiaio: { r: 2, n: 'Cucchiaio di legno', t: 'Quando un nemico arriva a tre malanni diversi riprendi 1 Fiato. Una volta a turno.', h: { ammalato(b, v, i, k, n, nuovo) { if (b.f.cucchiaio || !nuovo || malanni(b.foes[i]) < 3) return; b.f.cucchiaio = 1; b.respira(1); } } },
  mi_colapasta: { r: 0, n: 'Colapasta', t: 'Quando un nemico muore, metà dei suoi malanni passa a ognuno degli altri.', h: { ucciso(b, v, i, e) { for (const k of ['brucia', 'gelo', 'crepa', 'debole']) { const n = Math.ceil((e.st[k] || 0) / 2); if (n) for (const j of b.vivi()) b.stato(j, k, n, 'passa'); } } } },
  // ---- la bottega: la Tecnica al centro ----
  te_squadra: { r: 1, n: 'Squadra da falegname', t: 'La Tecnica fa il 25% di danni in più.', h: { danno: (b, v, n, i, o) => o?.f === 'tecnica' ? n * 1.25 : n } },
  te_matita: { r: 1, n: 'Matita dietro l\'orecchio', t: 'A ogni turno, dopo la prima Tecnica, il primo Colpo o la prima Mancina costa 1 Fiato in meno.', h: { costo: (b, v, n, a) => ['colpo', 'mano'].includes(a) && b.f.n_tecnica && !b.f.matita ? Math.max(0, n - 1) : n, dopoAzione(b, v, a) { if (a !== 'tecnica' && a !== 'incanto' && b.f.n_tecnica) b.f.matita = 1; } } },
  te_manuale: { r: 0, n: 'Libretto d\'istruzioni', t: P => `Ogni Tecnica ti dà ${3 + (P?.piano || 1)} Guardia. Cresce a ogni piano.`, h: { tecnica(b) { b.dai(3 + b.P.piano); } } },
  te_metro: { r: 2, n: 'Metro pieghevole', t: 'Rifare la Tecnica nello stesso turno costa 1 Fiato in più, e basta: non cresce ogni volta.', h: { rifare: (b, v, n) => Math.min(1, n) } },
  te_grembiule: { r: 2, n: 'Grembiule da bottega', t: 'Ogni Tecnica fa il 10% di danni in più di quella prima, per tutto lo scontro. Fino al 60%.', h: { danno: (b, v, n, i, o) => o?.f === 'tecnica' ? n * (1 + 0.1 * Math.min(6, b.g.bottega || 0)) : n, dopoAzione(b, v, a) { if (a === 'tecnica') b.g.bottega = (b.g.bottega || 0) + 1; } } },
};
const quante = via => P => P.cimeli.filter(c => c.startsWith(via)).length, cose = via => Object.keys(VIE).filter(k => k.startsWith(via));
export const FORME_V = {
  cannone: { di: 'via', n: 'Palla di cannone', fam: 'Colpo unico', g: 'att', col: '#c9d0d8', d: 'Una sola. Ma se la ricordano tutti.', q: 3, quanto: quante('un_'), cosa: 'cose da colpo unico', conta: cose('un_'), come: 'Una mossa sola a turno, enorme.',
    t: () => 'Il primo attacco di ogni turno fa il 75% di danni in più. Se poi non fai altro, al turno dopo hai 1 Fiato in più.', h: { danno: (b, v, n, i, o) => prima(b, o) ? n * 1.75 : n, fineTurno(b) { if (b.f.azioni === 1) b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } } },
  minestrone: { di: 'via', n: 'Minestrone', fam: 'Malanni', g: 'muffa', col: '#e0a23c', d: 'Dentro c\'è di tutto. Anche te.', q: 3, quanto: quante('mi_'), cosa: 'cose da minestrone', conta: cose('mi_'), come: 'Tutti i malanni insieme sullo stesso nemico.',
    t: () => 'A ogni turno ogni nemico prende un malanno che non ha. E i tuoi attacchi fanno l\'8% di danni in più per ogni malanno diverso.', h: { inizioTurno(b) { for (const i of b.vivi()) { const l = manca(b.foes[i]); if (l.length) { const k = l[Math.floor(b.caso() * l.length)]; b.stato(i, k, dose(b, k)); } } }, danno: (b, v, n, i) => n * (1 + 0.08 * malanni(b.foes[i])) } },
  maestro: { di: 'via', n: 'Capobottega', fam: 'Mestiere', g: 'tecnica', col: '#ffcf7a', d: 'Mani in tasca, e il lavoro si fa da solo.', q: 3, quanto: quante('te_'), cosa: 'cose da bottega', conta: cose('te_'), come: 'La Tecnica prima di tutto.',
    t: () => 'La prima Tecnica di ogni turno si ripete subito, a metà forza.', h: { dopoAzione(b, v, a, i) { if (a === 'tecnica' && b.f.n_tecnica === 1 && !b.fine) b.ripeti('tecnica', i, 0.5); } } },
};
