// Every company detail the site shows, in one place. Also imported by the Netlify
// functions (payment QR, emails), so keep this file free of browser-only code.

export const COMPANY = {
  brand: 'NAIN Spirits',
  legalName: 'NAIN Spirits VOF',
  street: 'Moortelstraat 52a',
  postcode: '9150',
  city: 'Beveren-Kruibeke-Zwijndrecht',
  vat: 'BE 1030.262.338',
  bank: 'Crelan',
  iban: 'BE37103604529128',
  email: 'nainspirits@gmail.com',
  people: [
    { name: 'Werner', phone: '0495/53 82 92', tel: '+32495538292' },
    { name: 'Luc', phone: '0478/53 00 82', tel: '+32478530082' },
  ],
  // TODO: the real domain once it is linked in Netlify (used for the link in emails).
  siteUrl: null,
};

/** Where orders can be picked up for free. */
export const PICKUP_ADDRESSES = [
  { street: 'Moortelstraat 52a', place: '9150 Kruibeke (Terwaas)' },
  { street: 'Eikendreef 7', place: '2950 Kapellen' },
];

/** Shown on the order page, the confirmation and in the email. */
export const PICKUP_INFO =
  `Afhalen kan na afspraak in de ${PICKUP_ADDRESSES.map((a) => `${a.street}, ${a.place}`).join(' of in de ')}. ` +
  'We nemen contact met je op zodra je bestelling klaarstaat, en spreken dan af waar en wanneer.';

export const SHIPPING_INFO =
  'We verzenden enkel binnen België. Je bestelling vertrekt zodra je betaling binnen is.';

export const RESPONSIBLE_DRINKING = 'Geniet met mate. Geen verkoop van alcohol aan -18-jarigen.';
