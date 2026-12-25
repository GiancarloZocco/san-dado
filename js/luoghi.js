// I posti dove si scende. L'indice è lo stesso di GRUPPI, ELITE e BOSS in nemici.js.
export const LUOGHI = [
  { id: 'cantine', n: 'Le Cantine', d: 'Puzza di vino vecchio e di qualcosa che si muove.', amb: 0, musica: 'cantine', boss: 'boss1', chi: ['botte'] },
  { id: 'grotte', n: 'Le Grotte', giu: 'nelle Grotte', d: 'Le cantine finiscono. Il buio no.', amb: 1, musica: 'grotte', boss: 'boss2', chi: ['talpa'] },
  { id: 'fosse', n: 'Le Fosse', giu: 'nelle Fosse', d: 'Qui sotto non ci scende neanche la muffa.', amb: 2, musica: 'fosse', boss: 'boss3', chi: ['armatura'] },
  { id: 'fornace', n: 'La Fornace', d: 'Facevano piatti per tutto il paese. I forni sono ancora accesi.', amb: 9, musica: 'fornace', boss: 'boss4', chi: ['salamandra'], caldo: 1, breve: ['brucia', 'Il calore sale a ogni turno: a 6 il forno si apre e scotta tutti, te compreso.'],
    regola: ['Il calore', 'Qui sotto fa caldo, e sale: di 1 a ogni turno e di 1 ogni volta che usi la Tecnica. La Mancina lo abbassa di 1.', 'A 6 il forno si apre e scotta tutti: i nemici, e anche te. La Guardia ti protegge.'] },
  { id: 'festa', n: 'La Festa', d: 'Luminarie, banda, giostre. È tutto acceso, e non c\'è nessuno.', amb: 10, musica: 'festa', boss: 'boss5', chi: ['orso'], banda: 1, breve: ['nota', 'A ogni turno la banda chiama una mossa: se cominci con quella, la fai due volte.'],
    regola: ['La banda', 'A ogni turno la banda chiama una mossa: la leggi in alto a sinistra, e sulla carta compare «bis».', 'Se in quel turno la usi per prima, la ripeti subito, gratis e a metà forza. Se cominci con un\'altra non perdi niente: solo, niente bis.'] },
];
export const VECCHIA = [0, 1, 2]; // la strada di chi era già sceso prima che ci fosse il bivio
export const BIVIO = [3, 4]; // cosa si può scegliere finite le Cantine
export const SEGUITO = { 3: 1, 4: 2, 1: 2 }; // e dove si finisce dopo
export const PASSO_BIVIO = 3; // dopo questo piano si sceglie
export const luogo = P => { const z = Math.floor((P.piano - 1) / 3); return (P.strada || VECCHIA)[z] ?? VECCHIA[z] ?? 0; };
export const posto = P => LUOGHI[luogo(P)];
export const alBivio = P => P.piano === PASSO_BIVIO && !P.strada;
export function prendiStrada(P, l) { P.strada = [0, l, SEGUITO[l]]; }
