# Arena 3D di Feccia: come consegnare una mossa di Mastro Zolfo

## Divisione del lavoro
- Chat "arena": scena, camera, personaggi, tasti, ragdoll, numeri di danno, collegamento al gioco.
- Chat "mosse": solo animazioni, effetti e suoni di Zolfo, in file separati.
- NESSUNA delle due cambia le regole: niente modifiche a motore.js, ricette.js, armi.js, personaggi.js.

## Stato del codice
- Gioco: repo GiancarloZocco/san-dado, ramo `feccia` (letto al commit 89bd347). JavaScript a moduli.
- Prototipo arena: per ora sta SOLO nella sessione cloud della chat arena, non è nel repo.
- Libreria: three.js 0.180.0 (moduli ES), build con esbuild. Nessun'altra libreria.
- Modelli: Quaternius (CC0), glTF già animati.

## File da consegnare
`arena3d/mosse/zolfo.js` (suoni ed effetti possono stare in altri file nella stessa cartella).
Importa solo da 'three' e dai propri file.

```js
export default {
  eroe: 'zolfo',
  mosse: {
    // chiave = evento del gioco. Per le ricette: 'ricetta:' + k (le chiavi di RICETTE in js/ricette.js)
    'ricetta:r':  async (ctx, ev) => { /* Fiammifero */ },
    'ricetta':    async (ctx, ev) => { /* riserva per le ricette senza animazione propria */ },
    'reagente':   async (ctx, ev) => { /* ev.k = colore caduto, ev.bec = becher: breve, max 0.5 s */ },
    'scoppia':    async (ctx, ev) => { /* il becher scoppia in mano */ },
    'colpo':      async (ctx, ev) => { /* attacco base: non è un evento del gioco, la chiama l'arena */ },
  },
};
```
Colori: r = rosso (fuoco), g = giallo (fulmine), b = blu (gelo), v = verde (muffa).

## Cosa trovi in ctx (lo fornisce l'arena)
| Nome | Cosa fa |
|---|---|
| `ctx.THREE` | three.js |
| `ctx.eroe` | `{ root, mano(), testa(), play(nomeAnimazione, {once, speed}) }` |
| `ctx.bersaglio`, `ctx.nemici` | `{ root, petto(), testa() }` (posizioni nel mondo, Vector3) |
| `ctx.anima(secondi, k => {})` | animazione, k va da 0 a 1; restituisce una Promise |
| `ctx.attendi(secondi)` | pausa nel tempo di gioco |
| `ctx.impatto()` | DA CHIAMARE quando il colpo arriva: l'arena mostra danni, reazione e ragdoll |
| `ctx.aggiungi(oggetto)` | mette in scena un oggetto e lo rimuove a fine mossa |
| `ctx.particelle({p, v, g, drag, life, s0, s1, c, c1, a, additiva})` | una particella; `g` > 0 tira verso il basso |
| `ctx.fiamme(p, quante, grandezza)` | fuoco e fumo |
| `ctx.scossa(0..1)`, `ctx.fermo(secondi)`, `ctx.lampo(p, colore, forza)` | camera e impatto |
| `ctx.bruciatura(p, raggio, colore)`, `ctx.crepe(p, raggio)` | segni a terra che restano |
| `ctx.audio`, `ctx.uscita` | AudioContext e nodo a cui collegare i suoni (possono mancare: controllare) |
| `ctx.effetti` | false = versione leggera |

Animazioni dell'eroe oggi (mago provvisorio): `Punch`, `Wave` (mostrata con Spell1), `Yes` (mostrata con RecieveHit).
`reagente` viene chiamata solo quando `ev.k` c'è. `ctx.lampo`: forza 1 = normale.

## Mosse base e mossa finale
Mosse base: animazione normale e breve, camera ferma (stile For the King). **Una sola mossa finale per eroe** (chiave `'mitica'`, per Zolfo «La Grande Opera»): curata, fino a 6 s, con regia di luci e camera:
- `ctx.bande(true)`: bande nere da film
- `ctx.buio(1, secondi)` spegne la stanza e accende il faretto con ombre; `ctx.buio(0, secondi)` torna normale
- `ctx.regia.eroe()`, `ctx.regia.nemico()`, `ctx.regia.largo()`: stacchi di camera
A fine mossa l'arena rimette tutto a posto da sola.

## Regole
1. Niente requestAnimationFrame, setTimeout o renderer propri: solo `ctx.anima` e `ctx.attendi`.
2. Niente danni, numeri, HP o ragdoll: li decide il gioco, li disegna l'arena.
3. Posizioni sempre da ctx, mai coordinate fisse. Unità: metri, pavimento a y = 0, eroe alto circa 1,95.
4. Mossa normale max 1,5 s; mossa forte max 3 s.
5. Max circa 300 particelle per mossa; niente bagliori a tutto schermo. La mossa deve capirsi anche con `ctx.effetti` false.
6. Telefono in verticale: tutto deve stare tra eroe e nemico.
7. Suoni generati o con licenza libera (CC0); nessuna chiave o token nei file.
