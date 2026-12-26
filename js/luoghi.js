// I posti dove si scende. L'indice è lo stesso di GRUPPI, ELITE e BOSS in nemici.js.
import { LUOGO as CAMPANILE, QUI as SU } from './campanile.js';
import { LUOGO as INFERNO, QUI as GIU } from './inferno.js';
import { LUOGO as PARADISO, QUI as CIELO } from './paradiso.js';
import { LUOGO as RIAPERTURA, QUI as OGGI, nomeP } from './riapertura.js';
export const LUOGHI = [
  { id: 'cantine', n: 'Le Cantine', d: 'Puzza di vino vecchio e di qualcosa che si muove.', amb: 0, musica: 'cantine', boss: 'boss1', chi: ['botte'] },
  { id: 'grotte', n: 'Le Grotte', giu: 'nelle Grotte', d: 'Le cantine finiscono. Il buio no.', amb: 1, musica: 'grotte', boss: 'boss2', chi: ['talpa'], stal: 1, breve: ['stalattite', 'C\'è sempre una stalattite che sta per cadere. Ogni tua mossa la sposta su qualcun altro.'],
    regola: ['La stalattite', 'Qui il soffitto non regge. A ogni turno c\'è una stalattite che balla sopra la testa di qualcuno: di un nemico, o tua.', 'Ogni tua mossa la fa passare al prossimo, da sinistra a destra, e poi a te. Conta solo dove si trova quando finisci il turno: lì cade. Conta le mosse, e falla cadere su di loro. Se tocca a te, la Guardia ti ripara.'] },
  { id: 'fosse', n: 'Le Fosse', giu: 'nelle Fosse', d: 'Qui sotto non ci scende neanche la muffa.', amb: 2, musica: 'fosse', boss: 'boss3', chi: ['armatura'], campana: 1, breve: ['rintocco', 'Ogni tre turni suona una campana, e si prende un pezzo di chi sta messo peggio.'],
    regola: ['La campana', 'Qui sotto suona una campana, un rintocco a turno. Al terzo, appena finisci il tuo turno, si prende un pezzo di chi sta messo peggio.', 'Conta quanta vita resta rispetto al massimo: se è un nemico ne perde un quarto, i duri e i boss meno. Se sei tu ne perdi un quinto, e la Guardia non serve. Però non uccide.'] },
  { id: 'fornace', n: 'La Fornace', d: 'Facevano piatti per tutto il paese. I forni sono ancora accesi.', amb: 9, musica: 'fornace', boss: 'boss4', chi: ['salamandra'], caldo: 1, breve: ['brucia', 'Il calore sale a ogni turno: a 6 il forno si apre e scotta tutti, te compreso.'],
    regola: ['Il calore', 'Qui sotto fa caldo, e sale: di 1 a ogni turno e di 1 ogni volta che usi la Tecnica. La Mancina lo abbassa di 1.', 'A 6 il forno si apre e scotta tutti: i nemici, e anche te. La Guardia ti protegge.'] },
  { id: 'festa', n: 'La Festa', d: 'Luminarie, banda, giostre. È tutto acceso, e non c\'è nessuno.', amb: 10, musica: 'festa', boss: 'boss5', chi: ['orso'], banda: 1, breve: ['nota', 'A ogni turno la banda chiama una mossa: se cominci con quella, la fai due volte.'],
    regola: ['La banda', 'A ogni turno la banda chiama una mossa: la leggi in alto a sinistra, e sulla carta compare «bis».', 'Se in quel turno la usi per prima, la ripeti subito, gratis e a metà forza. Se cominci con un\'altra non perdi niente: solo, niente bis.'] },
];
LUOGHI[SU] = CAMPANILE; LUOGHI[GIU] = INFERNO;
LUOGHI[CIELO] = PARADISO;
LUOGHI[OGGI] = RIAPERTURA;
export const VECCHIA = [0, 1, 2]; // la strada di chi era già sceso prima che ci fosse il bivio
export const BIVIO = [3, 4]; // cosa si può scegliere finite le Cantine
export const SEGUITO = { 3: 1, 4: 2, 1: 2 }; // e dove si finisce dopo
SEGUITO[4] = SU;
export const PASSO_BIVIO = 3; // dopo questo piano si sceglie
export const luogo = P => { const z = Math.floor((P.piano - 1) / 3); return (P.strada || VECCHIA)[z] ?? VECCHIA[z] ?? 0; };
export const posto = P => { const L = LUOGHI[luogo(P)]; return L.piani ? { ...L, ...L.piani[(P.piano - 1) % 3] } : L; }; // un posto può cambiare a ogni piano
// Due bivi: finite le Cantine (Fornace o Festa), e finita la Fornace (Grotte o Fosse)
export const scelte = P => P.piano === 3 && !P.strada ? BIVIO : P.piano === 6 && P.strada?.[1] === 3 && P.strada[2] == null ? [1, 2] : null;
export const alBivio = P => !!scelte(P);
export const FINE = 9; // qui la cantina è svuotata: si torna su, oppure...
export function oltre(P) { // ...si va avanti: sotto con un patto in tasca, sopra con un dono. {l: dove, si: si può}
  const su = P.strada?.[2] === SU, l = su ? 7 : GIU, q = P.patti || {}; return { l, su, c: !!LUOGHI[l], si: !!LUOGHI[l] && (su ? q.a : q.d) >= 1 };
}
export const ASCENSORE = OGGI; // dopo il nono piano c'è anche questo: lo prende chiunque
export function vaiOltre(P, l = oltre(P).l) { P.strada = [...Array.from({ length: 3 }, (_, z) => (P.strada || VECCHIA)[z] ?? VECCHIA[z]), l]; }
export function prendiStrada(P, l) { if (P.piano === 6) { P.strada = [0, P.strada[1], l]; return; } P.strada = [0, l, l === 3 ? null : SEGUITO[l]]; }

export const inSu = l => l === 6 || l === 7; // sul Campanile e più su si sale
export const nomePiano = (P, n = P.piano) => { const l = luogo(n === P.piano ? P : { strada: P.strada, piano: n }); return l === OGGI ? nomeP({ piano: n }) : inSu(l) ? `Piano +${n - 6}` : `Piano −${n}`; };
