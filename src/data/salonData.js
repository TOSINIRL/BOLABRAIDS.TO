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
  tagline: 'All Hair Braiding • Sew-ins • Protective Styles',
};

export const SERVICES = [
  {
    id: 'boho-braids',
    name: 'Boho Knotless Braids',
    description:
      'Lightweight, tension-free knotless braids blended with soft, flowing curls for an effortless finish.',
    basePrice: 180,
    time: '4 - 6 hrs',
    accent: 'from-[#8c3a54] to-[#4a1829]',
  },
  {
    id: 'stitch-cornrows',
    name: 'Stitch Cornrows',
    description:
      'Precision-parted feed-in stitch braids with clean geometric lines for everyday wear or statement looks.',
    basePrice: 95,
    time: '2 - 3 hrs',
    accent: 'from-[#7c2d48] to-[#3d1322]',
  },
  {
    id: 'fulani-braids',
    name: 'Fulani & Tribal Braids',
    description:
      'Intricate cornrow crown paired with flowing knotless or box braids in the back, customizable with cuffs.',
    basePrice: 150,
    time: '3.5 - 5 hrs',
    accent: 'from-[#9e4763] to-[#521c2e]',
  },
  {
    id: 'silk-press',
    name: '$50 Silk Press Special',
    description:
      'Silky, bouncy, heat-protected press that leaves natural hair smooth, shiny, and full of movement.',
    basePrice: 50,
    time: '1.5 - 2 hrs',
    accent: 'from-[#b5835a] to-[#5c3a21]',
  },
  {
    id: 'sew-in',
    name: 'Full & Closure Sew-In',
    description:
      'Flat, secure braided foundation with seamless leave-out or lace closure installation for natural volume.',
    basePrice: 140,
    time: '2.5 - 3.5 hrs',
    accent: 'from-[#6b243c] to-[#300d19]',
  },
  {
    id: 'goddess-locs',
    name: 'Goddess Braids & Locs',
    description:
      'Textured, voluminous locs and goddess braids crafted with care to protect your natural hair.',
    basePrice: 190,
    time: '4 - 6 hrs',
    accent: 'from-[#85344f] to-[#421524]',
  },
  {
    id: 'mens-cornrows',
    name: "Men's Stitch & Cornrows",
    description:
      'Sharp, clean straight-backs, zig-zags, or custom stitch patterns designed for durability.',
    basePrice: 65,
    time: '1 - 2 hrs',
    accent: 'from-[#52303c] to-[#241118]',
  },
  {
    id: 'mens-box-braids',
    name: "Men's Box Braids & Twists",
    description:
      'Neat, long-lasting box braids or two-strand twists styled with precision parting and scalp care.',
    basePrice: 85,
    time: '2 - 3 hrs',
    accent: 'from-[#663647] to-[#2e151e]',
  },
];

export const PRICE_LIST = [
  {
    title: 'BRAIDS',
    items: [
      { name: 'Stitch Cornrows', price: '$95+' },
      { name: 'Side-Swept Lemonade', price: '$135+' },
      { name: 'Fulani & Tribal Braids', price: '$150+' },
      { name: 'Boho Knotless Braids', price: '$180+' },
      { name: 'Goddess Braids & Locs', price: '$190+' },
    ],
  },
  {
    title: "MEN'S STYLES",
    items: [
      { name: 'Straight-Back Cornrows', price: '$65+' },
      { name: "Men's Stitch Braids", price: '$75+' },
      { name: "Men's Box Braids", price: '$85+' },
      { name: 'Two-Strand Twists', price: '$85+' },
      { name: 'Custom Design', price: '$95+' },
    ],
  },
  {
    title: 'SEW-IN & PRESS',
    items: [
      { name: 'Toronto Silk Press Special', price: '$50' },
      { name: 'Traditional Sew-In', price: '$140+' },
      { name: 'Closure Sew-In', price: '$160+' },
      { name: 'Wash & Blow-Dry', price: '$25' },
      { name: 'Braid Takedown', price: '$45+' },
    ],
  },
];

export const LENGTH_GUIDE = [
  {
    badge: '12" - 14" DROP',
    title: 'Short Length',
    subtitle: 'Included in Base Price',
    description:
      'Falls between your jawline and top of the shoulders. Lightweight, quick to style, and easy to maintain.',
  },
  {
    badge: '18" - 22" DROP',
    title: 'Medium Length',
    subtitle: 'Standard Mid-Back',
    description:
      'Our most requested everyday length—rests right past the collarbone down to mid-chest.',
  },
  {
    badge: '26" - 30" DROP',
    title: 'Long Length',
    subtitle: 'Waist-Length Statement',
    description:
      'Dramatic mid-back to waist-length statement drop with extra fullness and movement.',
  },
];

export const ADD_ONS = [
  { id: 'wash', label: 'Wash & Blow-Dry (+$25)', price: 25 },
  { id: 'hair', label: 'Braiding Hair Included (+$30)', price: 30 },
  { id: 'boho', label: 'Boho Curls (+$35)', price: 35 },
  { id: 'beads', label: 'Beads & Cuffs (+$15)', price: 15 },
];

export const FAQS = [
  {
    q: 'How should I prep my hair before arriving?',
    a: 'Please arrive with your hair freshly washed, thoroughly detangled, and blow-dried straight with zero oils, heavy leave-ins, or edge control (unless you added a Wash & Blow-Dry service to your booking).',
  },
  {
    q: 'Is braiding hair included in my service?',
    a: 'You can bring your own pre-stretched braiding hair or add "Braiding Hair Included (+$30)" in the estimator above so we have your preferred color ready.',
  },
  {
    q: 'Do you accept walk-ins?',
    a: 'Yes! Walk-ins are always welcome at 396 College St Unit 10, Toronto. You can also call or text 647-613-1359 ahead for same-day chair availability.',
  },
  {
    q: 'Where is the salon located & how do I book?',
    a: 'We are located in downtown Toronto at 396 College St Unit 10, Toronto, ON M5T 1S7. Select your style and date below to send your booking request directly via text.',
  },
];

export const LOOKBOOK_CATEGORIES = ['All Styles', 'Braids', 'Sew-In', 'For Him'];

export const LOOKBOOK_ITEMS = [
  {
    id: 1,
    category: 'Braids',
    label: 'BOHO KNOTLESS',
    caption: 'Lightweight knotless with soft curls',
    gradient: 'from-[#8c3a54] via-[#4a1829] to-[#271a1e]',
  },
  {
    id: 2,
    category: 'Braids',
    label: 'STITCH CORNROWS',
    caption: 'Crisp parting & neat feed-in lines',
    gradient: 'from-[#6b243c] via-[#3a1220] to-[#1f1317]',
  },
  {
    id: 3,
    category: 'Sew-In',
    label: '$50 SILK PRESS',
    caption: 'Silky, bouncy Toronto special',
    gradient: 'from-[#b5835a] via-[#6b4428] to-[#271a1e]',
  },
  {
    id: 4,
    category: 'For Him',
    label: "MEN'S STITCH BRAIDS",
    caption: 'Sharp straight-backs & custom designs',
    gradient: 'from-[#52303c] via-[#2e1720] to-[#170c10]',
  },
  {
    id: 5,
    category: 'Braids',
    label: 'FULANI BRAIDS',
    caption: 'Braided crown with flowing length',
    gradient: 'from-[#9e4763] via-[#571f32] to-[#271a1e]',
  },
  {
    id: 6,
    category: 'Sew-In',
    label: 'CLOSURE SEW-IN',
    caption: 'Seamless blend & natural volume',
    gradient: 'from-[#7c2d48] via-[#421524] to-[#1f1317]',
  },
];
