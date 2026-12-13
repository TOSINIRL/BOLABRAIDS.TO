export const SALON_INFO = {
  name: 'BOLA Braiding',
  subtitle: 'Hair Salon',
  handle: '@bolabraids.to',
  phone: '647-613-1359',
  phoneHref: 'tel:+16476131359',
  smsHref: 'sms:+16476131359',
  address: '396 College St, Unit 10',
  city: 'Toronto, ON M5T 1S7',
  fullAddress: '396 College St Unit 10, Toronto, Ontario M5T 1S7',
  mapsUrl: 'https://maps.google.com/?q=396+College+St+Unit+10+Toronto+ON+M5T+1S7',
  instagramUrl: 'https://www.instagram.com/bolabraids.to/',
  tagline: 'All Hair Braiding • Sew-ins • Locs • Protective Styles',
  badges: ["Women's & Men's Hairstyles", 'Walk-ins Welcome!'],
};

export const SERVICES = [
  {
    id: 'boho-braids',
    category: 'Braids',
    name: 'Boho Braids',
    description:
      'Lightweight, tension-free knotless braids blended with soft, flowing curls for an effortless look.',
    basePrice: 180,
    time: '4 - 6 hrs',
    accent: 'from-[#2c221e] to-[#120d0b]',
  },
  {
    id: 'stitch-cornrows',
    category: 'Braids',
    name: 'Stitch Cornrows',
    description:
      'Clean, precision-parted feed-in stitch braids—straight backs, curves, or custom designs.',
    basePrice: 95,
    time: '2 - 3 hrs',
    accent: 'from-[#3d2e1e] to-[#17110b]',
  },
  {
    id: 'lemonade-fulani',
    category: 'Braids',
    name: 'Fulani & Side-Swept Braids',
    description:
      'Intricate braided crown or sleek side-swept lemonade braids with neat parting and optional cuffs.',
    basePrice: 145,
    time: '3 - 5 hrs',
    accent: 'from-[#4a3721] to-[#1c140b]',
  },
  {
    id: 'silk-press',
    category: 'Sew-In',
    name: '$50 Silk Press in Toronto',
    description:
      'Our signature $50 Toronto Silk Press special—silky, bouncy, heat-protected shine for natural hair.',
    basePrice: 50,
    time: '1.5 - 2 hrs',
    accent: 'from-[#9e7022] to-[#3d2909]',
  },
  {
    id: 'sew-in',
    category: 'Sew-In',
    name: 'Full & Closure Sew-In',
    description:
      'Flat, secure braided base with seamless leave-out or closure install for natural volume and length.',
    basePrice: 140,
    time: '2.5 - 3.5 hrs',
    accent: 'from-[#332722] to-[#140e0c]',
  },
  {
    id: 'goddess-locs',
    category: 'Braids',
    name: 'Locs & Knotless Box Braids',
    description:
      'Neat, long-lasting protective locs and knotless box braids tailored to your preferred length and size.',
    basePrice: 170,
    time: '4 - 6 hrs',
    accent: 'from-[#29201b] to-[#100c0a]',
  },
  {
    id: 'mens-cornrows',
    category: 'For Him',
    name: "Men's Stitch & Cornrows",
    description:
      'Sharp straight-backs, zig-zags, and stitch cornrows crafted for clean lines and durability.',
    basePrice: 65,
    time: '1 - 2 hrs',
    accent: 'from-[#1f1a18] to-[#0a0807]',
  },
  {
    id: 'mens-box-braids',
    category: 'For Him',
    name: "Men's Box Braids & Twists",
    description:
      'Clean, well-parted box braids and two-strand twists styled for low-maintenance everyday wear.',
    basePrice: 85,
    time: '2 - 3 hrs',
    accent: 'from-[#362b22] to-[#120e0b]',
  },
];

export const PRICE_LIST = [
  {
    title: 'BRAIDS & LOCS',
    items: [
      { name: 'Stitch Cornrows', price: '$95+' },
      { name: 'Side-Swept Lemonade', price: '$135+' },
      { name: 'Fulani Braids', price: '$145+' },
      { name: 'Knotless Box Braids', price: '$170+' },
      { name: 'Boho Braids', price: '$180+' },
    ],
  },
  {
    title: 'FOR HIM',
    items: [
      { name: 'Straight-Back Cornrows', price: '$65+' },
      { name: "Men's Stitch Braids", price: '$75+' },
      { name: "Men's Box Braids", price: '$85+' },
      { name: 'Two-Strand Twists', price: '$85+' },
      { name: 'Custom Design Braids', price: '$95+' },
    ],
  },
  {
    title: 'SEW-IN & SPECIALS',
    items: [
      { name: 'Toronto Silk Press Special', price: '$50' },
      { name: 'Traditional Sew-In', price: '$140+' },
      { name: 'Closure Sew-In', price: '$160+' },
      { name: 'Wash & Blow-Dry', price: '$25' },
      { name: 'Holiday Style Specials', price: 'Ask Us' },
    ],
  },
];

export const LENGTH_GUIDE = [
  {
    badge: '12" - 14" DROP',
    title: 'Short / Shoulder',
    subtitle: 'Included in Base Price',
    description:
      'Clean, lightweight length resting between the jawline and shoulders—easy to style and maintain.',
  },
  {
    badge: '18" - 22" DROP',
    title: 'Mid-Back Length',
    subtitle: 'Most Requested',
    description:
      'Our everyday favourite—falls right past the collarbone down to mid-back with natural movement.',
  },
  {
    badge: '26" - 30" DROP',
    title: 'Waist Length',
    subtitle: 'Statement Drop',
    description:
      'Long, dramatic waist-length braids and boho curls for maximum fullness and versatility.',
  },
];

// minutes is the extra chair time the add-on needs.
export const ADD_ONS = [
  { id: 'wash', label: 'Wash & Blow-Dry (+$25)', price: 25, minutes: 45 },
  { id: 'hair', label: 'Braiding Hair Included (+$30)', price: 30, minutes: 15 },
  { id: 'boho', label: 'Boho Curls (+$35)', price: 35, minutes: 30 },
  { id: 'beads', label: 'Beads & Cuffs (+$15)', price: 15, minutes: 15 },
];

export const FAQS = [
  {
    q: 'Do you accept walk-ins?',
    a: 'Yes! Walk-ins are always welcome at 396 College St Unit 10, Toronto. You can also call or text 647-613-1359 ahead for same-day chair availability.',
  },
  {
    q: 'How should I prep my hair before my appointment?',
    a: 'Please arrive with your hair freshly washed, detangled, and blow-dried so we can start braiding right away—or add Wash & Blow-Dry (+$25) when booking.',
  },
  {
    q: 'What is included in the $50 Silk Press in Toronto?',
    a: 'Our $50 Silk Press special gives you a smooth, bouncy, heat-protected finish. Text 647-613-1359 or walk in to claim it!',
  },
  {
    q: 'Are you hiring hairstylists?',
    a: 'Yes! We are looking for hairstylists to join our downtown Toronto salon at 396 College St Unit 10. Send a short summary of your experience, availability, and photos of your work via WhatsApp or text to 647-613-1359.',
  },
];

export const LOOKBOOK_CATEGORIES = ['All', 'Braids', 'Sew-In', 'For Him'];

export const LOOKBOOK_ITEMS = [
  {
    id: 1,
    category: 'Braids',
    label: 'BOHO BRAIDS',
    caption: 'Flowing curls & tension-free knotless',
    gradient: 'from-[#2c221e] via-[#1b1411] to-[#0f0b09]',
  },
  {
    id: 2,
    category: 'Braids',
    label: 'STITCH CORNROWS',
    caption: 'Crisp parting & sleek feed-in lines',
    gradient: 'from-[#3d2e1e] via-[#241a10] to-[#120d08]',
  },
  {
    id: 3,
    category: 'Sew-In',
    label: '$50 SILK PRESS',
    caption: 'Silky, bouncy Toronto salon special',
    gradient: 'from-[#9e7022] via-[#593e10] to-[#1c1406]',
  },
  {
    id: 4,
    category: 'For Him',
    label: 'FOR HIM • CORNROWS',
    caption: 'Sharp straight-backs & stitch designs',
    gradient: 'from-[#241c19] via-[#14100e] to-[#080605]',
  },
  {
    id: 5,
    category: 'Braids',
    label: 'HOLIDAY SPECIALS',
    caption: 'Your favourite styles at special holiday prices',
    gradient: 'from-[#4a3721] via-[#2b1f12] to-[#120d08]',
  },
  {
    id: 6,
    category: 'Sew-In',
    label: 'SEW-IN & CLOSURE',
    caption: 'Seamless blend & natural volume',
    gradient: 'from-[#332722] via-[#1c1512] to-[#0d0a08]',
  },
];
