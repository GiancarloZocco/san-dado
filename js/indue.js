// La discesa in due, dalla parte della pagina: le due facce, chi gioca adesso, cosa ti lascia il compagno, a chi va un premio, la scelta della coppia.
import { ATL } from './atlante.js';
import { esc, gli, ico, colora, GLOSSARIO } from './testi.js';
import { PERSONAGGI } from './personaggi.js';
import { disegnaSu } from './vista.js';
import { LEGAMI, squadra, radice, altro, legame, tutti } from './due.js';
import { REGOLE } from './regole.js';
export { squadra, radice, altro } from './due.js';

const CORTI = { garzone: 'Garzone', diva: 'Primadonna', dottore: 'Innesto', zolfo: 'Zolfo', ctrlz: 'Ctrl+Z', tempera: 'Tempera' }, AZ = ['colpo', 'tecnica', 'mano', 'incanto'];
export const corto = chi => PERSONAGGI[chi].corto || CORTI[chi] || PERSONAGGI[chi].n;
const PREP = { garzone: ['al ', 'con il ', 'il '], diva: ['alla ', 'con la ', 'la '], dottore: ['a ', 'con ', ''], zolfo: ['a ', 'con ', ''], ctrlz: ['a ', 'con ', ''], tempera: ['a ', 'con ', ''] };
export const aChi = (chi, k = 0) => (PERSONAGGI[chi].prep || PREP[chi] || ['a ', 'con ', ''])[k] + corto(chi); // al Garzone, alla Primadonna, a Zolfo
export const dueAperta = M => Object.keys(M.liberi || {}).length > 0; // basta aver liberato qualcuno
export const coppiaDi = M => { const ok = id => PERSONAGGI[id] && (id === 'garzone' || M.liberi[id]), c = M.coppia; return dueAperta(M) && Array.isArray(c) && c.length === 2 && c[0] !== c[1] && c.every(ok) ? c : null; };

export function inDue(T) {
  const { S, vista, suono, numero, attendi, vibra, azioni, foglio, cartello, dici, el, COMP, sincronizza, hud, barraAlta, pannelloEsplora, registra, mostraPremio, mostraEvento, bottega, mostraPatto, ritratto, zaino, prepara } = T;
  // ---------- le facce ----------
  const volti = {};
  function volto(chi) { // la testa, ritagliata dal disegno intero
    const k = chi + vista.R + (vista.gamma || ''); if (volti[k]) return volti[k]; const fig = PERSONAGGI[chi].fig, c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:-9999px'; document.body.append(c); let u = '';
    try { disegnaSu(c, 'mondo', fig, 0); const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let y0 = 0; const pieno = (x, y) => d[(y * w + x) * 4 + 3] > 40, riga = y => { for (let x = 0; x < w; x++) if (pieno(x, y)) return true; return false; }; while (y0 < h && !riga(y0)) y0++;
      const l = Math.round((h - y0) * 0.44); let s = 0, n = 0; for (let y = y0; y < y0 + l; y++) for (let x = 0; x < w; x++) if (pieno(x, y)) { s += x; n++; } const cx = n ? s / n : w / 2, x0 = Math.max(0, Math.min(w - l, Math.round(cx - l / 2))), q = document.createElement('canvas'); q.width = q.height = l; q.getContext('2d').drawImage(c, x0, y0, l, l, 0, 0, l, l); u = q.toDataURL(); } catch (e) { console.warn(e); }
    c.remove(); return volti[k] = u;
  }
  const faccia = (chi, px = 20, cls = '') => `<img class="viso ${cls}" src="${volto(chi)}" alt="${esc(corto(chi))}" width="${px}" height="${px}">`;
  const pos = P => squadra(P).indexOf(P);
  function facce() { // sempre nello stesso posto: il primo a sinistra, il secondo a destra. Quello con il bordo d'oro è chi gioca adesso
    const l = squadra(S.P); if (l.length < 2) return ''; const v = S.stato === 'scontro' && S.vis, D = S.b?.L;
    return `<div class="facce" role="group" aria-label="Chi gioca">${l.map((p, i) => { const su = p === S.P, q = v ? su ? v : v.altro : null, hp = Math.max(0, q ? q.hp : p.hp), max = q ? q.hpMax : p.hpMax, giu = hp <= 0, puo = 0, ora = !!v && !giu && D?.tocca === i;
      return `<button data-a="passa:${i}" class="fac${su ? ' su' : ''}${giu ? ' giu' : ''}${ora ? ' ora' : ''}" aria-pressed="${su}" aria-label="${esc(corto(p.chi))}, vita ${hp} su ${max}${su ? ', gioca adesso' : ''}">${faccia(p.chi, 38)}<i><b style="width:${hp / max * 100}%"></b></i>${q?.guardia && !su ? `<em>${q.guardia}</em>` : ''}${puo ? `<u>${puo}</u>` : ''}</button>`; }).join('')}</div>`;
  }
  // ---------- passare dall'uno all'altro ----------
  const CAMPI = ['k', 'acc', 'hp', 'hpMax', 'guardia', 'fiato', 'st', 'topi'];
  function mostraDi(k) { // chi si vede davanti, durante il racconto
    const D = S.b?.L; if (!D || S.b.k === k || !D.bs[k] || !S.vis?.altro) return; const v = S.vis, o = v.altro, q = {}; for (const c of CAMPI) { q[c] = v[c]; v[c] = o[c]; } v.altro = q; S.b = D.bs[k]; S.P = S.b.P;
  }
  function cambia(p, zitto) {
    if (p === S.P) return; const i = pos(p); radice(p).davanti = i; if (S.stato === 'scontro' && S.b?.L) { S.b = S.b.L.bs[i]; S.b.L.ora = i; S.P = S.b.P; sincronizza(); hud(); } else { S.P = p; S.espPrima = null; if (S.stato === 'esplora') { barraAlta(); pannelloEsplora(); } }
    if (!zitto) { suono.fx('gira'); vibra(12); }
  }
  azioni.passa = i => {
    const p = squadra(S.P)[+i]; if (!p || S.occupato) { S.fretta = true; return; } if (p === S.P) { if (S.stato === 'esplora') azioni.zaino(); return; }
    if (S.stato === 'scontro' && S.b.L.bs[+i]?.fine) { suono.fx('no'); return dici(`${corto(p.chi)} è a terra. Se vinci, si rialza.`, 1800, true); }
    cambia(p); registra();
  };
  azioni.perChi = i => { // sopra un foglio: il premio, l'incontro, il banco o la scheda passano all'altro
    const p = squadra(S.P)[+i]; if (!p || p === S.P) return; const f = S.foglio || {}, y = el.foglio.scrollTop; if (f.pr && p.sospeso?.ognuno && !p.sospeso.due[p.chi]) return; cambia(p); const s = p.sospeso;
    if (f.pr && s?.due) { s.pr = s.due[p.chi]; registra(); mostraPremio(s.pr); } else if (f.ev) mostraEvento(f.ev, f.x, f.y); else if (f.banco) bottega(); else if (f.scheda) zaino(); else if (f.oste) T.oste(f.oste); else if (f.patto !== undefined || f.angolo) mostraPatto(f.patto); el.foglio.scrollTop = y;
  };
  const perChi = t => { const l = squadra(S.P); return l.length < 2 ? '' : `<div class="perchi">${t ? `<p>${esc(t)}${t === 'A chi va?' ? ' <small>Le scelte cambiano, e se ne prende una sola.</small>' : t === 'Una a testa' ? ' <small>Ognuno sceglie la sua.</small>' : ''}</p>` : ''}<div>${l.map((p, i) => `<button data-a="perChi:${i}" aria-pressed="${p === S.P}">${faccia(p.chi, 34)}<b>${esc(corto(p.chi))}</b></button>`).join('')}</div></div>`; };
  // ---------- durante lo scontro ----------
  const haMosse = b => b && !b.fine && AZ.some(a => b.puo(a) && !b.credito(a));
  function tasti(finito) { // passa all'altro, o finisci il turno
    const b = S.b, D = b.L; if (!D || b.mioTurno || S.occupato || b.fine || !D.bs[D.tocca]) return ''; return `<button class="tasto forte ora" data-a="passa:${D.tocca}">Tocca ${esc(aChi(D.bs[D.tocca].P.chi))}</button>`;
  }
  const aspetta = b => { const t = b.L?.bs[b.L.tocca]; return t ? `Adesso tocca ${aChi(t.P.chi)}.` : 'Adesso tocca a loro.'; };
  // la fila di chi muove: le facce, dal più svelto al più lento. Chi ha già fatto è spento, chi tocca adesso ha la cornice
  const teste = {}; function testa(id) { // la faccia di un nemico, ritagliata dal suo disegno
    const k = id + vista.R; if (teste[k]) return teste[k]; const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:-9999px'; document.body.append(c); let u = ''; try { disegnaSu(c, 'nemici', id, 0); const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, pieno = (x, y) => d[(y * w + x) * 4 + 3] > 40; let y0 = h, x0 = w, x1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (pieno(x, y)) { y0 = Math.min(y0, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      if (x1 > x0) { const l = Math.round(Math.min(Math.max(x1 - x0, (h - y0) * 0.5), (h - y0) * 0.72)); let s = 0, n = 0; for (let y = y0; y < Math.min(h, y0 + l); y++) for (let x = x0; x <= x1; x++) if (pieno(x, y)) { s += x; n++; } const cx = n ? s / n : (x0 + x1) / 2, q = document.createElement('canvas'); q.width = q.height = l; q.getContext('2d').drawImage(c, Math.round(cx - l / 2), y0, l, l, 0, 0, l, l); u = q.toDataURL(); } } catch (e) { console.warn(e); } c.remove(); if (u) teste[k] = u; return u;
  }
  function fila() {
    const v = S.vis, D = S.b?.L; if (!v?.ordine || !D) return ''; const l = v.ordine.map((q, i) => { const u = +q.slice(1), c = i === v.passo ? ' ora' : i < v.passo ? ' fatto' : ''; if (q[0] === 'h') { const b = D.bs[u], hp = u === v.k ? v.hp : v.altro?.k === u ? v.altro.hp : b.P.hp; return hp > 0 ? `<i class="eroe${c}">${faccia(b.P.chi, 28)}</i>` : ''; }
      const e = v.foes.find(x => x.uid === u); return e && e.hp > 0 ? `<i class="nem${c}">${(t => t ? `<img src="${t}" alt="" width="28" height="28">` : '')(testa(e.fig && ATL.nemici[e.fig] ? e.fig : e.id))}</i>` : ''; }).join(''); return `<div>${l}</div>`;
  }
  const lasciato = b => { const A = b.aiuto?.(); return A ? `<button class="lasciato" data-a="lasciato" aria-label="${esc(corto(A.chi))} ti ha lasciato: ${esc(A.d.n)}. ${esc(A.d.t(b))}">${faccia(A.chi, 20)}<b>${gli(A.d.g, 1.4)}${esc(A.d.br(b))}</b></button>` : ''; };
  azioni.lasciato = () => { if (!S.occupato && S.stato === 'scontro') spiega(); };
  const mira = (e, i) => { const D = S.b?.L; if (!D || D.vivi().length < 2) return ''; const r = S.b.foes[i]; if (!r || !e.int) return ''; const k = r.ber; return tutti(r) ? D.vivi().map(b => faccia(b.P.chi, 20)).join('') : D.bs[k] ? faccia(D.bs[k].P.chi, 20) : ''; };
  const suChi = r => { const D = S.b?.L; return !D || D.vivi().length < 2 ? '' : tutti(r) ? ' Prende tutti e due.' : D.bs[r.ber] ? ` Se la prende ${aChi(D.bs[r.ber].P.chi, 1)}.` : ''; };
  // quello che succede al compagno mentre guardi l'altro: numeri piccoli sopra la sua faccia, senza cambiare schermata. false: raccontalo come sempre
  async function altrui(e) {
    const D = S.b?.L, v = S.vis; if (!D || e.chi == null || e.chi === S.b.k || !v?.altro) return false; const o = v.altro, W = vista.W, H = vista.H, x = (30 + e.chi * 48) / vista.px, chi = D.bs[e.chi].P.chi, n = (t, c, cls = 'picc') => numero(...(vista.diLato ? vista.lato.testa(e.chi) : [x, H * 0.95]), t, c, cls);
    switch (e.t) {
      case 'ahi': o.hp = e.hp; o.guardia = e.gd; if (e.n > 0) { vibra(14 + Math.min(40, e.n)); suono.fx('ahi', e.n); n('-' + e.n, '#ff6a55', e.n >= 18 ? 'crit' : ''); if (!vista.quieto) vista.velo = { c: [200, 30, 40], f: 0.16, t: 0, d: 200 }; } else { suono.fx('para'); n('parato', '#c5d2d6'); } hud(); document.querySelector(`.fac:nth-child(${e.chi + 1})`)?.classList.add('colpita'); await attendi(230); return true;
      case 'malanno': o.hp = e.hp; suono.fx('stato'); n(gli(e.k, 1.7) + '-' + e.n, e.k === 'brucia' ? '#ff9a2e' : '#a7cf55'); hud(); await attendi(200); return true;
      case 'guardia': o.guardia = e.tot; suono.fx('guardia'); n(gli('guardia', 1.7) + '+' + e.n, '#c5d2d6'); hud(); await attendi(80); return true;
      case 'cura': o.hp = e.hp; suono.fx('cura'); n('+' + e.n, '#a7cf55'); hud(); await attendi(90); return true;
      case 'paga': o.hp = e.hp; n('-' + e.n, '#e8705a'); hud(); await attendi(60); return true;
      case 'fiato': o.fiato = e.tot; suono.fx('fiato'); n(gli('fiato', 1.7) + '+' + e.n, '#98c3ec'); hud(); await attendi(70); return true;
      case 'spazza': o.guardia = e.tot; n(`${gli('guardia', 1.7)}−${e.n}`, '#c5d2d6'); hud(); await attendi(120); return true;
      case 'tuoStato': o.st[e.k] = e.tot; suono.fx('malanno'); n(gli(e.k, 1.7) + (GLOSSARIO[e.k]?.[0] || ''), '#dd9be0'); await attendi(150); return true;
      case 'schivi': suono.fx('vuoto'); n('schivato!', '#98c3ec'); await attendi(150); return true;
      case 'riflesso': suono.fx('specchio'); n('riflesso!', '#98c3ec'); await attendi(150); return true;
      case 'resisti': return true; case 'topi': o.topi = e.n; return true; case 'nanaPensa': o.acc = e.v; return true;
      case 'reagente': case 'scritta': if (!e.k) { o.acc = COMP.suo(D.bs[e.chi].P)?.stato(D.bs[e.chi]); return true; } break;
      case 'innesti': if (e.su) { o.acc = COMP.suo(D.bs[e.chi].P)?.stato(D.bs[e.chi]); return true; } break;
      case 'turno': o.fiato = e.fiato; o.guardia = e.gd; o.st = { ...D.bs[e.chi].st }; { S.loro = 0; v.foes.forEach((f, i) => { const q = S.b.foes[i]; if (q?.uid === f.uid) { f.st = { ...q.st }; f.guardia = q.guardia; f.int = q.int; f.imp = q.imp; f.ber = q.ber; } }); } hud(); return true;
      case 'rialzati': case 'aterra': case 'aiuto': return false;
    }
    if (COMP.storie[e.t] || ['azione', 'moneta', 'dado', 'carica', 'ricarica', 'eco', 'carta', 'colonia'].includes(e.t)) mostraDi(e.chi); // una cosa tutta sua: per un attimo viene avanti lui
    return false;
  }
  async function mio(e) { // gli eventi che esistono solo in due
    const v = S.vis, W = vista.W, H = vista.H;
    if (e.t === 'aiuto') { const d = PERSONAGGI[e.da].lascia; suono.fx('atempo', 2); numero(...vista.tu(0.7), `${faccia(e.da, 26)} ${esc(d.n)}!`, '#fbc447', ''); hud(); await attendi(170); return true; }
    if (e.t === 'aterra') { const D = S.b.L, o = D.bs[e.chi]; if (e.chi === S.b.k) v.hp = 0; else if (v.altro) v.altro.hp = 0; suono.fx('sconfitta'); vibra(90); if (!vista.quieto) vista.velo = { c: [120, 10, 20], f: 0.6, t: 0, d: 700 }; cartello(`${corto(o.P.chi)} è a terra`, 'Se vinci, si rialza.'); hud(); await attendi(1300); return true; }
    return false;
  }
  function vis(b) { const o = b.L?.bs[1 - b.k]; return o ? { k: o.k, acc: COMP.suo(o.P)?.stato(o), hp: o.P.hp, hpMax: o.P.hpMax, guardia: o.guardia, fiato: o.fiato, st: { ...o.st }, topi: o.g.topi } : null; }
  // ---------- spiegazioni ----------
  const dicoLega = P => { const q = legame(P); return q ? `<div class="legame"><b>«${esc(q.n)}»</b><p>${colora(q.t)}</p></div>` : ''; };
  const lascia = (chi, b) => { const d = PERSONAGGI[chi].lascia; return `<div class="voce">${faccia(chi, 48)}<div><b>${esc(corto(chi))} lascia: ${esc(d.n)}</b><p>${colora(d.t(b))}</p></div></div>`; };
  function spiega(poi) {
    const l = squadra(S.P), b = S.b || { P: S.P }; foglio(`<div class="spazio"></div><h2>In due</h2>
      <p style="font-size:18px">Si va <b>uno alla volta</b>, dal più svelto al più lento, voi e i nemici insieme. L'ordine è in alto, con le facce. Un eroe va veloce quanto la sua Destrezza.</p>
      <h3>Quello che vi lasciate</h3><p>Chi gioca dopo il compagno trova qualcosa di suo, sulla prima mossa. Una volta per turno a testa.</p>${l.map(p => lascia(p.chi, b)).join('')}${legame(S.P) ? `<h3>Il vostro legame</h3>${dicoLega(S.P)}` : ''}
      <p class="nota">Sopra i nemici, accanto alla mossa, c'è la faccia di chi stanno per colpire. Se uno di voi cade l'altro va avanti, e se vince lo rialza.</p><button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`, { dopo: poi });
  }
  function spiegaDoppio(poi) { const v = S.b.foes.map(e => PERSONAGGI[e.id]?.n); foglio(`<div class="spazio"></div><h2>Due boss</h2><p style="font-size:18px">Si danno una mano. Ogni tanto uno prepara la sua mossa forte, e la tira l'altro: sopra la testa leggi cosa arriva e chi se la prende.</p><p style="font-size:18px">Se ne butti giù uno, quello che resta si prende le sue mosse e si infuria. Chi far cadere per primo lo decidi tu.</p><button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`, { dopo: poi }); }
  // ---------- prima di scendere ----------
  function modi(M) { // da solo o in due
    const si = dueAperta(M), c = coppiaDi(M); return `<div class="righe modi" role="group" aria-label="In quanti"><button class="tasto ${c ? 'piano' : ''}" data-a="modo:1" aria-pressed="${!c}">Da solo</button><button class="tasto ${c ? '' : 'piano'}" data-a="modo:2" aria-pressed="${!!c}" ${si ? '' : 'disabled'}>In due<small>${si ? 'più dura, con boss doppi' : 'libera qualcuno laggiù'}</small></button></div>`;
  }
  function posti(M) { // i due posti della coppia, e il legame
    const c = coppiaDi(M); if (!c) return ''; const q = LEGAMI[[...c].sort().join('+')], b = { P: { piano: 1 } };
    return `<div class="posti">${c.map((id, i) => `<button data-a="posto:${i}" aria-pressed="${id === M.chi}">${faccia(id, 48)}<b>${esc(corto(id))}</b><small>${id === M.chi ? 'lo stai preparando' : 'tocca per prepararlo'}</small></button>`).join('')}</div>${q ? `<div class="legame"><b>${gli('cuore', 1.5)} «${esc(q.n)}»</b><p>${colora(q.t)}</p>${q.nota ? `<p class="nota">${esc(q.nota)}</p>` : ''}</div>` : '<p class="nota">Tra questi due non c\'è un legame speciale, ma le combo funzionano lo stesso.</p>'}<div class="lascito">${c.map(id => { const d = PERSONAGGI[id].lascia; return `<p>${faccia(id, 24)}<span><b>${esc(d.n)}.</b> ${colora(d.t(b))}</span></p>`; }).join('')}</div><p class="nota">Per cambiare ${esc(aChi(M.chi, 2))}, tocca un altro qui sotto.</p>`;
  }
  azioni.modo = n => { const M = S.M; if (n === '1') M.coppia = null; else if (dueAperta(M)) { const a = M.chi && (M.chi === 'garzone' || M.liberi[M.chi]) ? M.chi : 'garzone', pref = Object.keys(LEGAMI).map(k => k.split('+')).filter(k => k.includes(a)).map(k => k[0] === a ? k[1] : k[0]).filter(x => x === 'garzone' || M.liberi[x]), b = pref[0] || ['garzone', ...Object.keys(M.liberi)].find(x => x !== a); M.chi = a; M.coppia = [a, b]; } registra(); S.rifa = 1; suono.fx('prendi'); prepara(); };
  azioni.posto = i => { const M = S.M, c = coppiaDi(M); if (!c) return; M.chi = c[+i]; registra(); S.rifa = 1; prepara(); };
  function scegliChi(M, id) { const c = coppiaDi(M); if (!c) return false; const i = c.indexOf(M.chi), j = c.indexOf(id); if (j < 0) M.coppia = c.map((x, k) => k === Math.max(0, i) ? id : x); M.chi = id; return true; } // chi tocchi prende il posto di quello che stai preparando
  return { aspetta, fila, volto, faccia, facce, mostraDi, cambia, perChi, haMosse, tasti, lasciato, mira, suChi, altrui, mio, vis, spiega, spiegaDoppio, modi, posti, scegliChi, dicoLega, lascia, corto };
}
