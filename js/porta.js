// La partita in un codice: si copia, si tiene in una chat, e si riapre su qualsiasi telefono. Serve a chi non ha il salvataggio online:
// lì la partita sta solo nel browser, e certi browser (tutti quelli su iPhone, e Brave) la buttano quando si chiudono.
import { PERSONAGGI } from './personaggi.js';
import { esc, ico } from './testi.js';
const SIGLA = 'FECCIAP1:', GRANDE = 400000;
const ua = navigator.userAgent, MELA = /iP(hone|ad|od)/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, SCORDA = MELA || /Safari\//.test(ua) && !/Chrom|Android|Edg/.test(ua) || !!navigator.brave;
// Sul suo sito il gioco è di casa: la partita resta sul telefono. Safari la cancella solo se per una settimana non ci si torna, e mai a chi lo apre dalla schermata Home
export const CASA = window.top === window.self && !window.claude, HOME = !!navigator.standalone || matchMedia('(display-mode: standalone)').matches, PIAZZA = CASA && MELA && !HOME;
const b64 = b => { let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); };
export async function inCodice(d) {
  const b = new TextEncoder().encode(JSON.stringify({ t: d.t, M: d.M, P: d.P })); if (window.CompressionStream) try { return `${SIGLA}z${b64(new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()))}.`; } catch { } return `${SIGLA}n${b64(b)}.`;
}
// Il codice può arrivare da chiunque: dentro ci devono essere solo dati, mai pezzi di pagina
export function pulito(v, giro = 0) { if (giro > 24) return false; if (typeof v === 'string') return v.length < 4000 && !/[<>"`]/.test(v); if (v === null || typeof v === 'number' || typeof v === 'boolean') return true; if (Array.isArray(v)) return v.every(x => pulito(x, giro + 1)); return typeof v === 'object' && Object.keys(v).every(k => k !== '__proto__' && pulito(k) && pulito(v[k], giro + 1)); }
export async function daCodice(s) { // restituisce { M, P } oppure dice perché no
  const t = String(s || '').replace(/[\s\u200b-\u200f\u2060\ufeff]+/g, ''), i = t.indexOf(SIGLA); if (i < 0) return { no: 'Questo non è il codice di una partita di Feccia. Comincia con FECCIAP1.' };
  const [, z, c, fine] = t.slice(i + SIGLA.length).match(/^([zn])([A-Za-z0-9+/=]*)(\.?)/) || []; if (!c || !fine) return { no: 'Il codice è a metà: copialo tutto, fino al punto in fondo.' };
  try {
    let b = Uint8Array.from(atob(c), x => x.charCodeAt(0)); if (z === 'z') { if (!window.DecompressionStream) return { no: 'Questo browser è troppo vecchio per leggere il codice.' }; const r = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), l = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > GRANDE) { r.cancel(); throw 0; } l.push(value); } b = new Uint8Array(await new Blob(l).arrayBuffer()); }
    const d = JSON.parse(new TextDecoder().decode(b)); if (!d.M || typeof d.M !== 'object' || !Number.isFinite(d.M.tappi) || d.P && (!PERSONAGGI[d.P.chi] || !d.P.arma || d.P.due && (!PERSONAGGI[d.P.due.chi] || !d.P.due.arma || d.P.due.chi === d.P.chi)) || !pulito(d)) throw 0; return { M: d.M, P: d.P || null };
  } catch { return { no: 'Il codice è rovinato: manca un pezzo o è cambiato qualcosa. Ricopialo dal messaggio.' }; }
}

export function porta(T) {
  const { S, G, foglio, suono, azioni, salva, nomePiano, adotta } = T, $ = s => document.querySelector(s); let pronto = '', arrivata = null;
  const solaQui = () => !CASA && salva.online() === false && !salva.inProva(), cosa = (M, P) => P ? `${esc(P.nome)}, ${nomePiano(P).toLowerCase()}, ${esc(G.durezza(P).n)}. ${M.tappi} tappi` : `Nessuna discesa aperta. ${M.tappi} tappi`;
  const perche = () => !salva.locale() ? 'Questo browser non lascia salvare: se chiudi, la partita è persa.' : CASA ? 'La partita si salva da sola su questo telefono. Il codice serve per portarla altrove, o come scorta.' : SCORDA ? 'Su questo telefono la partita può sparire quando chiudi il browser.' : 'La partita sta solo in questo browser.';
  const casa = si => `${si ? '<h3>Sulla schermata Home</h3>' : ''}<p style="font-size:18px">Se per una settimana non ci giochi, Safari può cancellare la partita. Dalla schermata Home no: tocca Condividi, poi «Aggiungi alla schermata Home», e gioca da lì.</p><p class="nota">Lì il gioco comincia vuoto: se hai già una partita, prima copiala e poi incollala.</p>`;
  azioni.mandaLink = async () => { const l = location.origin + '/', b = $('[data-a="mandaLink"]'); try { if (navigator.share) return await navigator.share({ title: 'Feccia', url: l }); await navigator.clipboard.writeText(l); if (b) b.textContent = 'Link copiato'; } catch (e) { if (b && e?.name !== 'AbortError') b.textContent = l; } };
  azioni.porta = async da => {
    const fuori = S.stato === 'osteria', d = salva.leggi(), si = d.P || d.M.garzoni > 0; pronto = ''; arrivata = null;
    foglio(`<div class="spazio"></div><h2>${si ? 'Porta via la partita' : PIAZZA ? 'Sulla schermata Home' : 'Riapri una partita'}</h2>${si ? `<p style="font-size:18px">${salva.online() ? 'La tua partita è salvata anche online.' : perche()} Copia il codice e tienilo in una chat, anche con te stesso. Con quello riprendi da qui, su qualsiasi telefono.</p>` : ''}${PIAZZA ? casa(si) : ''}
    ${si ? `<button class="tasto forte" data-a="portaCopia" disabled>Copia la partita<small>${cosa(d.M, d.P)}</small></button><p class="nota" id="portaDopo">Il codice ricorda questo momento: se vai avanti, ricopialo.</p>` : ''}
    ${fuori ? `${si || PIAZZA ? '<h3>Hai già un codice?</h3>' : '<p style="font-size:18px">Il codice è quello che ti dà «Porta via la partita». Incollalo tutto.</p>'}<textarea class="codice" id="portaQui" rows="3" placeholder="Incollalo qui" aria-label="Il codice della partita" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button class="tasto" data-a="portaApri">Riapri quella partita</button><p class="nota" id="portaNo" role="status"></p>` : ''}
    <div class="piede"><button class="tasto piano" data-a="${da === 'opzioni' ? 'opzioni' : 'tornaOsteria'}">Indietro</button></div><div class="spazio"></div>`);
    if (si) { pronto = await inCodice(d); const b = $('[data-a="portaCopia"]'); if (b) b.disabled = false; } // già pronto prima del tocco: certi telefoni copiano solo subito
  };
  azioni.portaCopia = async () => {
    const b = $('[data-a="portaCopia"]'), p = $('#portaDopo'); if (!b || !pronto) return; let ok = false; try { await navigator.clipboard.writeText(pronto); ok = true; } catch { const x = document.createElement('textarea'); x.value = pronto; x.style.cssText = 'position:fixed;opacity:0'; document.body.append(x); x.select(); try { ok = document.execCommand('copy'); } catch { } x.remove(); }
    if (ok) { suono.fx('prendi'); b.firstChild.nodeValue = 'Copiata'; if (p) p.textContent = 'Adesso incollala in una chat e mandala. Se vai avanti, ricopiala.'; } else if (p) p.outerHTML = `<p class="nota">Il telefono non mi lascia copiare. Tieni premuto qui sotto e copia tutto:</p><textarea class="codice" readonly rows="4">${esc(pronto)}</textarea>`;
  };
  azioni.portaApri = async () => {
    const no = $('#portaNo'), r = await daCodice($('#portaQui')?.value); if (!$('#portaNo')) return; if (r.no) { no.textContent = r.no; return; } salva.completa(r); arrivata = r; const d = salva.leggi();
    foglio(`<div class="spazio"></div><h2>Riapri questa?</h2><p style="font-size:18px">${cosa(r.M, r.P)}.</p>${d.P || d.M.garzoni > 0 ? `<p style="font-size:18px">Prende il posto di quella che c'è qui: ${cosa(d.M, d.P)}.</p>` : ''}<div class="righe"><button class="tasto piano" data-a="porta">No</button><button class="tasto forte" data-a="portaSi" autofocus>Sì, riapri</button></div><div class="spazio"></div>`);
  };
  azioni.portaSi = () => { const r = arrivata; arrivata = null; if (r) adotta(r); };
  return {
    tasto: () => salva.inProva() || salva.online() ? '' : PIAZZA ? '<button class="tasto piano scorc" data-a="porta">Mettilo sulla schermata Home<small>così la partita non si perde</small></button>' : S.P || S.M.garzoni > 0 ? !solaQui() ? '' : `<button class="tasto piano scorc" data-a="porta">Porta via la partita<small>${SCORDA ? 'qui può sparire se chiudi il browser' : 'sta solo in questo browser'}</small></button>` : '<button class="tasto piano scorc" data-a="porta">Hai il codice di una partita?<small>incollalo e riparti da lì</small></button>',
    avviso: () => PIAZZA ? '<p class="nota">Su iPhone conviene mettere prima il gioco sulla schermata Home: tocca Condividi, poi «Aggiungi alla schermata Home».</p>' : solaQui() ? `<p class="nota">${perche()} Prima di uscire tocca l'ingranaggio, poi «Porta via la partita».</p>` : '',
    mostra() { const m = $('#sotto .menu'); if (S.stato !== 'osteria' || !m || m.querySelector('[data-a="porta"]')) return; m.insertAdjacentHTML('beforeend', this.tasto()); T.misura(); }
  };
}
