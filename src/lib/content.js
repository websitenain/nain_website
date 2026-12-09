// Page texts. Everything marked PLACEHOLDER is filler until Werner & Luc send the real copy.

import { formatEuroWhole } from './money';
import { FREE_SHIPPING_FROM_CENTS } from './shipping';

// Web copies of the photos live in public/images/ (originals in public/photos/).
export const HOME = {
  title: 'NAIN Spirits',
  // The client's own wording (English on purpose): keep the extra homepage text to this line.
  tagline: 'Premium, oriental-inspired spirits with a distinctive character',
  // FOTO: sample in the gold-and-black style; the client is still sending the final photo.
  stage: {
    src: '/images/home-stand-1672.jpg',
    srcSet: '/images/home-stand-900.jpg 900w, /images/home-stand-1672.jpg 1672w',
    alt: 'De NAIN Spirits-stand in goud en zwart, met flessen NAIN Gin, geschenkdozen en een boeddhabeeld onder de slogan "All eyes on you"',
  },
  bottle: {
    src: '/images/fles-nain-gin-1024.jpg',
    srcSet: '/images/fles-nain-gin-600.jpg 600w, /images/fles-nain-gin-1024.jpg 1024w',
    alt: 'Een fles NAIN Gin: zwart glas met een gouden etiket met bladeren en een oog, tussen lychees',
  },
};

export const MAKING_OF = {
  title: 'The Making Of',
  // The client's text (may still change). Only touched: colon spacing, "NAIN" in capitals,
  // and "NAdia en INge" so the NA + IN wordplay is visible.
  heading: 'Twee broers. Eén passie. Een gedeelde droom.',
  story: [
    'Sommige ideeën ontstaan toevallig, andere groeien vanuit een gedeelde passie. Het begon allemaal met een eenvoudige maar bijzondere gedachte: samen iets ondernemen, iets creëren en samen een eigen verhaal schrijven.',
    'In het najaar van 2025 richten Luc & Werner Bolsens samen NAIN Spirits op. Een eigen merk met karakter, waarbij smaak, kwaliteit, originaliteit en oog voor detail de belangrijkste kenmerken zijn.',
    'Stap voor stap bouwen aan een eigenzinnig merk met unieke creaties. NAIN verwijst in het Indisch naar \u2018ogen/kijken/ontdekken\u2019 en toeval wil dat de 4 letters NA en IN de twee eerste letters zijn van NAdia en INge, de respectievelijke partners van Werner en Luc.',
  ],
  base: 'Met als uitvalsbasis Kruibeke (Terwaas) en Kapellen.',
  // Was the homepage photo; the client asked to move it here.
  teamPhoto: {
    src: '/images/team-lab-1800.jpg',
    srcSet: '/images/team-lab-900.jpg 900w, /images/team-lab-1800.jpg 1800w',
    alt: 'Werner en Luc Bolsens met hun partners Nadia en Inge, achter de toog tussen de botanicals en de proefflessen',
  },
  photos: [
    { src: '/images/werner-ruikt.jpg', alt: 'Werner ruikt aan een proeffles gin' },
    { src: '/images/luc-ruikt.jpg', alt: 'Luc ruikt aan een proeffles gin' },
    { src: '/images/werner-luc-lab.jpg', alt: 'Werner en Luc tijdens het samenstellen, met de proefflessen voor zich' },
  ],
};

export const NAIN_GIN = {
  title: 'NAIN Gin',
  // The client's text (may still change). Only touched: commas, and "oosterse" in lower case.
  intro: 'NAIN Gin is een pittige, kruidige gin met oosterse invloeden: eerst een zachte kennismaking, met een unieke, sterke afdronk.',
  photo: {
    src: '/images/fles-boeddha.jpg',
    alt: 'Een fles NAIN Gin, beschilderd met een boeddhagezicht in blauw en oranje',
  },
  botanicals: {
    title: 'Voornaamste botanicals',
    items: ['Lychee', 'Kruidnagel', 'Ras el hanout', 'Kaffirlimoen', 'Roze peper'],
  },
  perfectServe: {
    title: 'Perfect Serve',
    photo: { src: '/images/best-serve.jpg', alt: 'Een fles NAIN Gin met twee gin-tonics met appelsien, tussen hapjes' },
    items: [
      { label: 'Glas', value: 'Een bol wijnglas met veel ijs' },
      { label: 'Gin', value: '5 cl NAIN Gin' },
      { label: 'Tonic', value: '15 cl neutrale tonic' },
      { label: 'Garnituur', value: 'Een schijfje (bloed)appelsien en een kaffirblad' },
    ],
    alternative: 'Voor wie het zoeter wil en/of geen tonic lust: 15 cl Sprite in plaats van tonic.',
  },
  gallery: {
    title: 'Sfeerbeelden',
    photos: [
      { src: '/images/fles-sneeuw.jpg', alt: 'Een fles NAIN Gin in de sneeuw' },
      { src: '/images/geschenkdoos.jpg', alt: 'Een fles NAIN Gin naast een zwarte geschenkdoos met gouden lint' },
    ],
  },
};

export const PARTNERS_EVENTS = {
  title: 'Partners en events',
  partners: {
    title: 'Onze partners',
    intro: 'Hier proef of koop je NAIN Gin: de restaurants en winkels die met ons samenwerken.',
    empty: 'Binnenkort vind je hier de restaurants en winkels waar je NAIN Gin kan proeven of kopen.',
  },
  photos: [
    { src: '/images/stand-kerstmarkt.jpg', alt: 'De NAIN Gin-stand op een kerstmarkt' },
    { src: '/images/stand-flessen.jpg', alt: 'Flessen NAIN Gin op de stand, naast een boeddhabeeld en lavendel' },
  ],
};

export const ORDER = {
  lead: `Kies een fles of een geschenkdoos. Haal gratis af in Kruibeke of Kapellen, of laat verzenden: gratis vanaf ${formatEuroWhole(FREE_SHIPPING_FROM_CENTS)}. Je betaalt via overschrijving.`,
  productsTitle: 'Wat wil je bestellen?',
};

export const CONTACT = {
  lead: 'Heb je een specifieke vraag, bedenking of een sprankelend idee? Zeker bellen of mailen dan!',
};

// Photos in the order form, by product slug, for products without an image_url of their own
// (image_url only takes full https:// links, so photos from public/ are set here).
export const PRODUCT_PHOTOS = {
  'nain-gin': '/images/fles-nain-gin-600.jpg',
  geschenkdoos: '/images/geschenkdoos.jpg',
};

export const PRODUCT_PHOTO_FALLBACK = '/images/fles.jpg';
