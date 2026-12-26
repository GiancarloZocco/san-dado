// La mossa forte di ognuno, alla difficoltà Feccia: una sola, e la tengono da parte finché non sei scoperto. [nome, danni, malanno, quanto]
import { FORTI_C } from './campanile.js';
import { FORTI_I } from './inferno.js';
import { FORTI_P } from './paradiso.js';
import { FORTI_R } from './riapertura.js';
import { FORTI_K } from './coppia_testi.js';
import { FORTI_S } from './sarta_testi.js';
import { FORTI_L } from './lampionaio_testi.js';
import { FORTI_Q } from './custode_testi.js';
export const FORTI = {
  // le Cantine
  ratto: ['Punta alla caviglia', 10], nottola: ['Scende in picchiata', 11], botte: ['Rotola giù dalle scale', 15], lumacone: ['Ti si siede sopra', 13, 'appiccico', 1], candelotto: ['Incendio doloso', 9, 'brucia', 3], avventore: ['Sedia in testa', 13], spumante: ['Tappo in fronte', 13], cacio: ['Cade dal gancio', 14],
  garzone: ['Secchio in testa', 21], ragna: ['Ti avvolge per bene', 14, 'appiccico', 1], ufficiale: ['Sfratto esecutivo', 21],
  // la Fornace
  goccia: ['Schizzo negli occhi', 12, 'buio', 1], piatto: ['Servizio da dodici', 15], creta: ['Pugno pieno', 19], smalto: ['Colata intera', 14, 'appiccico', 1], salamandra: ['Fiammata lunga', 15, 'brucia', 4], galletto: ['Sperone in fronte', 18], fuochista: ['Palata di brace', 23, 'brucia', 3],
  // la Festa
  zucchero: ['Abbraccio appiccicoso', 15, 'appiccico', 1], pesce: ['Ti rovescia la boccia', 15], orso: ['Abbraccio vero', 23], grancassa: ['Gran colpo', 20], cavallo: ['Calcio doppio', 21], girandola: ['Botto finale', 19], rosone: ['Tutta la vetrata', 21], autoscontro: ['Frontale', 21], pugnometro: ['Record della serata', 31],
  // le Grotte
  fungo: ['Nuvola verde', 12, 'muffa', 3], talpa: ['Ti apre il pavimento', 17], geode: ['Schianto di cristallo', 15, 'crepa', 2], stalattite: ['Cade sul serio', 19], spettro: ['Urlo in faccia', 14, 'debole', 1], carrello: ['Senza freni', 19], grisu: ['Basta una scintilla', 14, 'brucia', 4], coda: ['Sferzata piena', 13],
  cappellaccio: ['Testata a ombrello', 21], capomastro: ['Butta giù il muro', 22], proteo: ['Coda, testa, coda', 21],
  // le Fosse
  armatura: ['Fendente a due mani', 20], monaco: ['Penitenza', 18], mascherone: ['Ti prende la testa', 20], ossario: ['Femore al volo', 18], ombra: ['Da dietro', 21], occhi: ['Sguardo fisso', 14, 'buio', 1], feccina: ['Ti salta in bocca', 12], lumicino: ['Fuoco fatuo', 14, 'brucia', 4], bara: ['Chiude il coperchio', 21], verme: ['Esce da sotto', 19], manona: ['Manrovescio', 13],
  boia: ['Taglio netto', 26], cera: ['Cera bollente', 17, 'brucia', 4], becchino: ['Pala di piatto', 26],
  // chi tiene prigionieri gli altri
  impresario: ['Gran finale', 24], marionetta: ['Ceffone a molla', 14], paziente: ['Testata cucita', 24], critico: ['Stroncatura in prima pagina', 20, 'debole', 1], stellina: ['Cade dal cielo', 11], bug: ['Errore fatale', 23], bachino: ['Overflow', 11], cosa: ['Trabocca', 22], prima: ['Quello che avresti fatto tu', 18],
};
Object.assign(FORTI, FORTI_C, FORTI_I); // il Campanile e l'Inferno
Object.assign(FORTI, FORTI_P); // il Paradiso
Object.assign(FORTI, FORTI_K, FORTI_S);
Object.assign(FORTI, FORTI_L);
Object.assign(FORTI, FORTI_Q);
Object.assign(FORTI, FORTI_R); // la Riapertura
