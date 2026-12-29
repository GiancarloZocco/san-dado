// I poteri da scegliere davanti al Primario o al sabotatore trasformato. Ogni personaggio ha i suoi tre, a tema.
// effetti: fiato (+1 a turno), pugno (colpi +50%), riparo (danni dimezzati), cura (vita piena)
export const EFFETTI = { fiato: '1 Fiato in più a ogni turno', pugno: 'Colpisci il 50% più forte', riparo: 'Prendi metà danni', cura: 'Vita piena subito', squillo: 'A ogni giro uno di loro perde 1 Fiato', vita: 'La prima volta che cadi ti rialzi', pesante: 'Colpisci il 30% più forte' };
export const POTERI = {
  garzone: [['pugno', 'Colpo di scopa'], ['fiato', 'Straordinari'], ['cura', 'Pausa merenda']],
  diva: [['fiato', 'Bis!'], ['riparo', 'Occhi su di me'], ['pugno', 'Acuto']],
  dottore: [['cura', 'Autoricetta'], ['riparo', 'Camice pesante'], ['pugno', 'Amputazione']],
  zolfo: [['pugno', 'Reazione instabile'], ['fiato', 'Catalizzatore'], ['riparo', 'Cappa aspirante']],
  ctrlz: [['riparo', 'Annulla il colpo'], ['fiato', 'Scorciatoia'], ['cura', 'Ripristina salvataggio']],
  tempera: [['pugno', 'Pennellata pesante'], ['fiato', 'Mano veloce'], ['cura', 'Ritocco']],
  cartomante: [['riparo', 'Lo sapevo già'], ['fiato', 'Carta in più'], ['pugno', 'La Torre']],
  astrologo: [['fiato', 'Ora propizia'], ['pugno', 'Stella cadente'], ['riparo', 'Ascendente buono']],
  sarta: [['cura', 'Rammendo'], ['fiato', 'Filo doppio'], ['pugno', 'Forbici grandi']],
  lampionaio: [['riparo', 'Cerchio di luce'], ['pugno', 'Stoppino acceso'], ['cura', 'Olio nuovo']],
  custode: [['riparo', 'Porta sbarrata'], ['cura', 'Scorta di chiavi'], ['pugno', 'Mazzo in faccia']],
  sabotatore: [['squillo', 'Squillo'], ['vita', 'Non ancora'], ['pesante', 'Mano del Primario']]
};
