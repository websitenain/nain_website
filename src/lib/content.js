// Page texts. Everything marked PLACEHOLDER is filler until Werner & Luc send the real copy.

export const HOME = {
  // PLACEHOLDER
  kicker: 'Ambachtelijke gin uit Beveren',
  title: 'NAIN Gin',
  intro:
    'Vier vrienden, één receptuur. NAIN Gin is het resultaat van eindeloos proeven, ruiken en bijsturen — tot elke botanical zijn plaats vond.',
  // Web copies of the photos live in public/images/ (originals in public/photos/).
  photo: {
    src: '/images/team-lab-1800.jpg',
    srcSet: '/images/team-lab-900.jpg 900w, /images/team-lab-1800.jpg 1800w',
    alt: 'De vier makers van NAIN Gin achter de toog, tussen de botanicals en proefflessen',
  },
};

export const MAKING_OF = {
  title: 'The Making Of',
  // PLACEHOLDER: "historiek ontstaan (volgt)"
  history: [
    'Het verhaal van hoe NAIN Gin ontstond volgt binnenkort.',
    'Hier komt de historiek: hoe het idee groeide, de eerste proefdistillaties, en hoe de vier vrienden tot de definitieve receptuur kwamen.',
  ],
  photos: [
    { src: '/images/werner-ruikt.jpg', alt: 'Werner ruikt aan een proeffles gin' },
    { src: '/images/luc-ruikt.jpg', alt: 'Luc ruikt aan een proeffles gin' },
    { src: '/images/werner-luc-lab.jpg', alt: 'Werner en Luc tijdens het samenstellen, met de proefflessen voor zich' },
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
    photo: { src: '/images/best-serve.jpg', alt: 'Een fles NAIN Gin met twee gin-tonics, sinaasappel en hapjes' },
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
  gallery: {
    title: 'Sfeerbeelden',
    photos: [
      { src: '/images/fles-sneeuw.jpg', alt: 'Een fles NAIN Gin in de sneeuw' },
      { src: '/images/fles-boeddha.jpg', alt: 'Een fles NAIN Gin beschilderd met een boeddhagezicht' },
      { src: '/images/geschenkdoos.jpg', alt: 'Een fles NAIN Gin naast een zwarte geschenkdoos met gouden lint' },
    ],
  },
};

export const COMING_UP = {
  photos: [
    { src: '/images/stand-kerstmarkt.jpg', alt: 'De NAIN Gin-stand op een kerstmarkt' },
    { src: '/images/stand-flessen.jpg', alt: 'Flessen NAIN Gin op de stand, naast een boeddhabeeld en lavendel' },
  ],
};

// Shown in the order form when a product has no image_url of its own.
export const PRODUCT_PHOTO_FALLBACK = '/images/fles.jpg';
