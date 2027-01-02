# Arena 3D di Feccia (prova)

Arena separata in Three.js: il gioco vero non la usa e le sue regole non cambiano.

    npm ci
    python3 pack.py    # dai modelli in modelli/ crea src/wizard.js e src/orc.js
    python3 build.py   # crea dist/index.html, un file solo

- `src/main.js`: arena, camera, tasti, effetti
- `src/vfx.js`: forme disegnate (stella, mezzalune, nuvole)
- `mosse/zolfo.js`: mosse di Mastro Zolfo (fatte nell'altra chat)
- `CONSEGNA_MOSSE.md`: come consegnare una mossa (in questo ramo il file va in `arena3d/mosse/`)

Modelli: Quaternius (CC0). Il mago è un segnaposto per Zolfo.
