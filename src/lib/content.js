// Page texts. Everything marked PLACEHOLDER is filler until Werner & Luc send the real copy.

export const HOME = {
  // PLACEHOLDER
  kicker: 'Ambachtelijke gin uit Beveren',
  title: 'NAIN Gin',
  intro:
    'Vier vrienden, één receptuur. NAIN Gin is het resultaat van eindeloos proeven, ruiken en bijsturen — tot elke botanical zijn plaats vond.',
};

export const MAKING_OF = {
  title: 'The Making Of',
  // PLACEHOLDER: "historiek ontstaan (volgt)"
  history: [
    'Het verhaal van hoe NAIN Gin ontstond volgt binnenkort.',
    'Hier komt de historiek: hoe het idee groeide, de eerste proefdistillaties, en hoe de vier vrienden tot de definitieve receptuur kwamen.',
  ],
  photos: [
    // FOTO: ruikfoto's van Werner & Luc
    { src: 'https://placehold.co/800x1000?text=Werner', alt: 'Werner ruikt aan de gin' },
    { src: 'https://placehold.co/800x1000?text=Luc', alt: 'Luc ruikt aan de gin' },
    { src: 'https://placehold.co/800x1000?text=Werner+%26+Luc', alt: 'Werner en Luc tijdens het samenstellen' },
  ],
};

export const NAIN_GIN = {
  title: 'NAIN Gin',
  // PLACEHOLDER
  intro: 'Een droge gin met een frisse, kruidige toets. Hieronder vind je wat erin zit en hoe je hem het best serveert.',
  // PLACEHOLDER: the real botanicals list
  ingredients: [
    { name: 'Jeneverbes', note: 'De ruggengraat van elke gin: hars, den en frisheid.' },
    { name: 'Koriander', note: 'Citrusachtig en licht kruidig.' },
    { name: 'Citroenschil', note: 'Voor een heldere, frisse start.' },
    { name: 'Angelicawortel', note: 'Aards en droog, houdt alles samen.' },
    { name: 'Cardemom', note: 'Warm en aromatisch in de afdronk.' },
  ],
  // PLACEHOLDER: the real best serve
  bestServe: {
    title: 'Best Serve',
    summary: 'NAIN & Tonic',
    items: [
      { label: 'Glas', value: 'Ballonglas, tot de rand gevuld met ijs' },
      { label: 'Gin', value: '5 cl NAIN Gin' },
      { label: 'Tonic', value: '15 cl neutrale tonic, goed gekoeld' },
      { label: 'Garnituur', value: 'Een schijfje citroen en een takje rozemarijn' },
    ],
    steps: [
      'Vul het glas met ijs en roer even om het glas te koelen.',
      'Giet de gin over het ijs.',
      'Voeg de tonic langs een barlepel toe, zo blijven de bubbels behouden.',
      'Werk af met de garnituur.',
    ],
  },
};
