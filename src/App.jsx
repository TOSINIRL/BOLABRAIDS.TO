import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import LoadingScreen from './LoadingScreen';
import {
  Phone,
  MapPin,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Check,
  Scissors,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import {
  SALON_INFO,
  SERVICES,
  PRICE_LIST,
  LENGTH_GUIDE,
  ADD_ONS,
  FAQS,
  LOOKBOOK_CATEGORIES,
  LOOKBOOK_ITEMS,
} from './data/salonData';

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] },
  }),
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
// Chair start times. Each slot is spaced 1 hour 30 minutes apart.
const TIMES = [
  '9:00 AM',
  '10:30 AM',
  '12:00 PM',
  '1:30 PM',
  '3:00 PM',
  '4:30 PM',
  '6:00 PM',
  '7:30 PM',
];

// How many months ahead a client can book.
const BOOKING_MONTHS_AHEAD = 6;

// Closed days for a given month, keyed as "YYYY-MM".
// The salon closes on Ontario holidays. Add a month here to close more days.
const CLOSED_DAYS = {
  '2026-12': [1, 2, 3, 4, 5, 24, 25, 26],
  '2027-01': [1], // New Year's Day
  '2027-02': [15], // Family Day
  '2027-03': [26], // Good Friday
  '2027-05': [24], // Victoria Day
};

const today = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};
const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const addMonths = (date, count) =>
  new Date(date.getFullYear(), date.getMonth() + count, 1);
const daysInMonth = (date) =>
  new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
const monthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
const isClosed = (date) =>
  (CLOSED_DAYS[monthKey(date)] || []).includes(date.getDate());
const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();
const longDate = (date) =>
  `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
const shortDate = (date) => `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`;

// The price rolls to its new value when a service or add-on changes.
function AnimatedAmount({ value }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    const start = from.current;
    if (start === value) return undefined;
    const began = performance.now();
    let frame;
    const step = (now) => {
      const t = Math.min(1, (now - began) / 420);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(start + (value - start) * eased));
      if (t < 1) frame = requestAnimationFrame(step);
      else from.current = value;
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      from.current = value;
    };
  }, [value]);

  return <>{shown}</>;
}

export default function App() {
  const [selectedService, setSelectedService] = useState(SERVICES[0]);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(today()));
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [lookbookFilter, setLookbookFilter] = useState('All');
  const [bookingActionsInView, setBookingActionsInView] = useState(false);
  const bookingActionsRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const scrollBar = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  // Hide the sticky bar while the booking card's own button is on screen.
  useEffect(() => {
    const node = bookingActionsRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setBookingActionsInView(entry.isIntersecting),
      { rootMargin: '0px 0px -15% 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const toggleAddOn = (id) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const chosenAddOns = selectedAddOns
    .map((id) => ADD_ONS.find((a) => a.id === id))
    .filter(Boolean);

  const addOnTotal = chosenAddOns.reduce((sum, addon) => sum + addon.price, 0);

  const estimatedTotal = selectedService.basePrice + addOnTotal;

  const filteredLookbook =
    lookbookFilter === 'All'
      ? LOOKBOOK_ITEMS
      : LOOKBOOK_ITEMS.filter((item) => item.category === lookbookFilter);

  const bookingReady = Boolean(selectedDate && selectedTime);
  const bookingWhen = selectedDate
    ? `${longDate(selectedDate)}${selectedTime ? ` at ${selectedTime}` : ''}`
    : 'a date of my choice';
  // The add-on labels carry their price, e.g. "Wash & Blow-Dry (+$25)".
  const addOnNames = chosenAddOns.map((addon) => addon.label.replace(/\s*\(\+\$\d+\)$/, ''));
  const smsText = encodeURIComponent(
    [
      `Hi BOLA Braiding! I'd like to book ${selectedService.name} on ${bookingWhen}.`,
      addOnNames.length ? `Add-ons: ${addOnNames.join(', ')}.` : '',
      `Estimated total: $${estimatedTotal} CAD.`,
    ]
      .filter(Boolean)
      .join(' ')
  );
  const bookingHref = `${SALON_INFO.smsHref}?body=${smsText}`;

  const currentMonth = startOfMonth(today());
  const lastMonth = addMonths(currentMonth, BOOKING_MONTHS_AHEAD);
  const canGoBack = viewMonth > currentMonth;
  const canGoForward = viewMonth < lastMonth;

  const moveMonth = (step) => {
    setViewMonth((shown) => {
      const next = addMonths(shown, step);
      if (next < currentMonth || next > lastMonth) return shown;
      return next;
    });
  };

  const pickDate = (date) => {
    setSelectedDate(date);
  };

  const handleSelectService = (service) => {
    setSelectedService(service);
    document.getElementById('estimator')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="safe-area-page min-h-screen bg-[#faf7f2] text-[#1a1412]">
      <LoadingScreen />

      {/* Gold line that fills as the page scrolls */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollBar }}
        className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-[#9e7022] via-[#e5be75] to-[#d4a24c]"
      />

      {/* Top Navbar */}
      <header className="safe-area-top sticky top-0 z-40 bg-[#1a1412] text-[#faf7f2] border-b border-[#d4a24c]/25 shadow-md">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-[#d4a24c] bg-[#2a211d] flex items-center justify-center">
              <Scissors className="w-4 h-4 text-[#d4a24c]" />
            </div>
            <div>
              <span className="font-display text-xl font-semibold tracking-wide text-[#faf7f2]">
                {SALON_INFO.name}
              </span>
              <span className="block text-[9px] uppercase tracking-[0.24em] text-[#d4a24c] -mt-1">
                {SALON_INFO.subtitle} • Toronto
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium tracking-[0.16em] uppercase">
            <a href="#home" className="hover:text-[#d4a24c] transition-colors">
              Home
            </a>
            <a href="#services" className="hover:text-[#d4a24c] transition-colors">
              Services
            </a>
            <a href="#pricing" className="hover:text-[#d4a24c] transition-colors">
              Pricing
            </a>
            <a href="#specials" className="hover:text-[#d4a24c] transition-colors">
              Specials
            </a>
            <a href="#booking" className="hover:text-[#d4a24c] transition-colors">
              Booking
            </a>
            <a href="#contact" className="hover:text-[#d4a24c] transition-colors">
              Contact
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="home"
        className="relative min-h-[540px] flex items-center bg-gradient-to-br from-[#140f0d] via-[#211915] to-[#0e0a09] text-[#faf7f2] overflow-hidden"
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.16, 0.28, 0.16] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 -top-24 w-[480px] h-[480px] rounded-full bg-[#d4a24c]/20 blur-[110px]"
        />
        <div className="african-weave pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -right-8 top-24 hidden h-32 w-32 border border-[#d4a24c]/25 md:block"
        />

        <div className="max-w-6xl mx-auto px-5 py-20 w-full relative z-10">
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="text-xs uppercase tracking-[0.25em] text-[#d4a24c] mb-4"
          >
            {SALON_INFO.handle} • {SALON_INFO.address}
          </motion.p>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="text-5xl sm:text-6xl md:text-7xl font-semibold leading-[1.03] max-w-3xl"
          >
            Signature Braids. <br />
            <span className="italic font-normal text-[#e5be75]">
              Downtown Toronto.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="text-xs sm:text-sm uppercase tracking-[0.18em] text-[#faf7f2]/80 mt-5"
          >
            {SALON_INFO.tagline}
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              href="#booking"
              className="px-7 py-3.5 rounded-full bg-[#d4a24c] text-[#1a1412] text-xs font-semibold uppercase tracking-[0.15em] flex items-center gap-2 shadow-lg"
            >
              Book Your Chair
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.a>
            <a
              href={SALON_INFO.phoneHref}
              className="px-6 py-3.5 rounded-full border border-[#d4a24c]/50 text-[#faf7f2] text-xs font-medium uppercase tracking-[0.15em] hover:bg-white/10 transition-colors"
            >
              Call or Text {SALON_INFO.phone}
            </a>
          </motion.div>

          <div className="mt-14 pt-6 border-t border-white/15 flex flex-wrap justify-between items-center text-xs text-[#faf7f2]/75 gap-4">
            <span>{SALON_INFO.fullAddress}</span>
            <span>Women&apos;s &amp; Men&apos;s Hairstyles • Walk-ins Welcome!</span>
          </div>
        </div>
      </section>

      {/* Marquee Strip */}
      <div className="bg-[#f2ebe0] border-y border-[#e3d7c3] py-3 overflow-hidden">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
          className="flex whitespace-nowrap gap-10 text-xs font-medium tracking-[0.2em] uppercase text-[#7a581c]"
        >
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-10">
              <span>$50 Silk Press in Toronto</span>
              <span>•</span>
              <span>Walk-ins Welcome</span>
              <span>•</span>
              <span>Women&apos;s &amp; Men&apos;s Hairstyles</span>
              <span>•</span>
              <span>396 College St Unit 10</span>
              <span>•</span>
              <span>Call or Text 647-613-1359</span>
              <span>•</span>
              <span>We&apos;re Hiring Hairstylists</span>
              <span>•</span>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="kente-band h-1.5 opacity-80" aria-hidden="true" />

      {/* Our Services */}
      <section id="services" className="max-w-6xl mx-auto px-5 py-20">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9e7022] font-semibold">
            For Her &amp; For Him
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold text-[#1a1412] mt-1">
            Braids, Sew-Ins &amp; Locs
          </h2>
          <p className="text-sm text-[#61554e] mt-2">
            Protective styles crafted with precision parting at 396 College St, Unit 10.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICES.map((service, idx) => (
            <motion.div
              key={service.id}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              custom={idx * 0.5}
              whileHover={{ y: -6, scale: 1.01 }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
              className="bg-white rounded-xl border border-[#e8dfd1] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div
                className={`h-36 bg-gradient-to-br ${service.accent} p-4 flex items-end justify-between text-white`}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] bg-black/35 text-[#e5be75] px-2.5 py-1 rounded-full">
                  {service.category}
                </span>
                <span className="font-display text-xl font-semibold text-[#e5be75]">
                  ${service.basePrice}+
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-[#1a1412]">
                    {service.name}
                  </h3>
                  <p className="text-xs text-[#61554e] mt-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>
                <button
                  onClick={() => handleSelectService(service)}
                  className="mt-5 self-start px-4 py-1.5 rounded-full border border-[#9e7022]/50 text-[#7a581c] hover:bg-[#1a1412] hover:text-[#e5be75] hover:border-[#1a1412] text-[11px] font-semibold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  Select <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Price List */}
      <section id="pricing" className="max-w-6xl mx-auto px-5 py-12">
        <div className="text-center mb-10">
          <h2 className="text-4xl sm:text-5xl font-semibold">Salon Price List</h2>
          <p className="text-sm text-[#61554e] mt-2">
            Transparent pricing for Women&apos;s &amp; Men&apos;s Hairstyles
          </p>
        </div>

        <div className="rounded-3xl bg-[#1a1412] p-6 sm:p-10 shadow-xl border border-[#d4a24c]/30">
          <div className="grid md:grid-cols-3 gap-6">
            {PRICE_LIST.map((col) => (
              <div
                key={col.title}
                className="bg-[#faf7f2] rounded-2xl p-6 text-[#1a1412] shadow-sm"
              >
                <h3 className="text-center font-display text-2xl font-semibold tracking-wide text-[#7a581c] pb-4 border-b border-[#e3d7c3]">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-3.5">
                  {col.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center justify-between text-sm border-b border-dashed border-[#e3d7c3] pb-2 last:border-none"
                    >
                      <span className="text-[#4a3f39]">{item.name}</span>
                      <span className="font-semibold text-[#9e7022]">{item.price}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Salon Specials & Hiring (Directly from BOLA Braiding Video) */}
      <section id="specials" className="max-w-6xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9e7022] font-semibold">
            Latest From {SALON_INFO.handle}
          </p>
          <h2 className="text-4xl font-semibold mt-1">Specials &amp; Salon News</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white rounded-2xl border border-[#e8dfd1] p-7 shadow-sm"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a1412] text-[#e5be75] text-[10px] font-semibold tracking-widest uppercase">
              <Sparkles className="w-3 h-3" /> Toronto Deal
            </span>
            <h3 className="text-2xl font-semibold mt-4">$50 Silk Press in Toronto</h3>
            <p className="text-xs text-[#61554e] mt-2 leading-relaxed">
              Silky, bouncy, heat-protected press in downtown Toronto. Walk-ins welcome or
              text {SALON_INFO.phone} to book.
            </p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white rounded-2xl border border-[#e8dfd1] p-7 shadow-sm"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-[#9e7022] text-white text-[10px] font-semibold tracking-widest uppercase">
              Holiday Specials
            </span>
            <h3 className="text-2xl font-semibold mt-4">
              Your Favourite Styles, Holiday Prices
            </h3>
            <p className="text-xs text-[#61554e] mt-2 leading-relaxed">
              Check our holiday specials on Boho Braids, Stitch Cornrows, and Sew-Ins.
              Book early to lock in your chair!
            </p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="bg-[#1a1412] text-[#faf7f2] rounded-2xl border border-[#d4a24c]/40 p-7 shadow-sm"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-[#d4a24c] text-[#1a1412] text-[10px] font-semibold tracking-widest uppercase">
              We&apos;re Hiring!
            </span>
            <h3 className="text-2xl font-semibold mt-4 text-[#e5be75]">
              Hairstylists Wanted
            </h3>
            <p className="text-xs text-[#faf7f2]/80 mt-2 leading-relaxed">
              Join our downtown Toronto salon at 396 College St Unit 10. Text or WhatsApp
              your experience, availability &amp; work photos to {SALON_INFO.phone}.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Braid Length Guide */}
      <section className="max-w-6xl mx-auto px-5 py-12">
        <div className="text-center mb-10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9e7022] font-semibold">
            Find Your Exact Tier
          </p>
          <h2 className="text-4xl font-semibold mt-1">Braid &amp; Loc Length Guide</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {LENGTH_GUIDE.map((tier, idx) => (
            <motion.div
              key={tier.title}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl border border-[#e8dfd1] p-7 text-center shadow-sm"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#faf7f2] border border-[#e3d7c3] flex items-center justify-center font-display text-xl font-semibold text-[#9e7022]">
                0{idx + 1}
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#1a1412] text-[#e5be75] text-[10px] font-semibold tracking-widest uppercase">
                {tier.badge}
              </span>
              <h3 className="text-2xl font-semibold mt-3">{tier.title}</h3>
              <p className="text-xs font-medium text-[#9e7022] mt-1">{tier.subtitle}</p>
              <p className="text-xs text-[#61554e] mt-3 leading-relaxed">
                {tier.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Interactive Style & Time Estimator */}
      <section id="estimator" className="max-w-6xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <h2 className="text-4xl sm:text-5xl font-semibold">
            Style &amp; Time Estimator
          </h2>
          <p className="text-sm text-[#61554e] mt-2">
            Pick your style and optional add-ons to preview your estimated total and chair time.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#e8dfd1] p-6 sm:p-10 shadow-sm grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9e7022] font-semibold mb-3">
                1. Choose Your Style
              </p>
              <div className="flex flex-wrap gap-2.5">
                {SERVICES.map((service) => {
                  const active = selectedService.id === service.id;
                  return (
                    <button
                      key={service.id}
                      onClick={() => setSelectedService(service)}
                      className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#1a1412] text-[#e5be75] shadow-md'
                          : 'bg-[#faf7f2] text-[#4a3f39] hover:bg-[#efe6d8]'
                      }`}
                    >
                      {service.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9e7022] font-semibold mb-3">
                2. Optional Add-Ons
              </p>
              <div className="flex flex-wrap gap-2.5">
                {ADD_ONS.map((addon) => {
                  const active = selectedAddOns.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      onClick={() => toggleAddOn(addon.id)}
                      className={`px-4 py-2 rounded-full text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer ${
                        active
                          ? 'border-[#9e7022] bg-[#9e7022]/10 text-[#7a581c]'
                          : 'border-[#e3d7c3] text-[#61554e] hover:border-[#9e7022]/50'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {addon.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Estimate Card */}
          <motion.div
            layout
            className="lg:col-span-5 rounded-2xl bg-[#1a1412] text-white p-7 shadow-lg border border-[#d4a24c]/30"
          >
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#d4a24c]">
              Your Estimate
            </p>
            <h3 className="text-3xl font-semibold mt-1">{selectedService.name}</h3>

            <div className="grid grid-cols-2 gap-4 my-6 py-4 border-y border-white/15">
              <div>
                <p className="text-[10px] leading-tight uppercase tracking-wider text-white/70">
                  Est. Total
                </p>
                <p className="text-xl sm:text-2xl font-semibold mt-1 text-[#e5be75] whitespace-nowrap">
                  $<AnimatedAmount value={estimatedTotal} />{' '}
                  <span className="align-top text-[10px] sm:text-xs">CAD</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] leading-tight uppercase tracking-wider text-white/70">
                  Chair Time
                </p>
                <p className="text-xl sm:text-2xl font-semibold mt-1">{selectedService.time}</p>
              </div>
            </div>

            <ul className="mb-6 -mt-2 space-y-1 text-[11px] leading-snug text-white/65">
              <li className="flex justify-between gap-3">
                <span>{selectedService.name}</span>
                <span className="shrink-0">${selectedService.basePrice}</span>
              </li>
              {chosenAddOns.map((addon) => (
                <li key={addon.id} className="flex justify-between gap-3">
                  <span>{addon.label.replace(/\s*\(\+\$\d+\)$/, '')}</span>
                  <span className="shrink-0">+${addon.price}</span>
                </li>
              ))}
            </ul>

            <a
              href="#booking"
              className="w-full py-3 rounded-full bg-[#d4a24c] text-[#1a1412] font-semibold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#e5be75] transition-colors"
            >
              Book This Style <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Book Your Appointment Calendar */}
      <section id="booking" className="max-w-4xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <h2 className="text-4xl sm:text-5xl font-semibold">Book Your Chair</h2>
          <p className="text-sm text-[#61554e] mt-2">
            Walk-ins welcome, or pick a date below to text {SALON_INFO.phone}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#e8dfd1] p-6 sm:p-10 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={() => moveMonth(-1)}
              disabled={!canGoBack}
              aria-label="Previous month"
              className={`p-2 rounded-full text-[#7a581c] transition-colors ${
                canGoBack
                  ? 'hover:bg-[#faf7f2] cursor-pointer'
                  : 'opacity-30 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h3 className="text-2xl font-semibold" aria-live="polite">
              {MONTH_NAMES[viewMonth.getMonth()]} {viewMonth.getFullYear()}
            </h3>
            <button
              type="button"
              onClick={() => moveMonth(1)}
              disabled={!canGoForward}
              aria-label="Next month"
              className={`p-2 rounded-full text-[#7a581c] transition-colors ${
                canGoForward
                  ? 'hover:bg-[#faf7f2] cursor-pointer'
                  : 'opacity-30 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs text-[#61554e] mb-3">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={i} className="font-semibold">
                {d}
              </span>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={monthKey(viewMonth)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="grid grid-cols-7 gap-2 text-center"
            >
            {Array.from(
              { length: new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1).getDay() },
              (_, i) => (
                <span key={`blank-${i}`} />
              )
            )}
            {Array.from({ length: daysInMonth(viewMonth) }, (_, i) => i + 1).map((day) => {
              const cellDate = new Date(
                viewMonth.getFullYear(),
                viewMonth.getMonth(),
                day
              );
              const unavailable = cellDate < today() || isClosed(cellDate);
              const selected = selectedDate ? sameDay(selectedDate, cellDate) : false;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={unavailable}
                  onClick={() => pickDate(cellDate)}
                  aria-label={longDate(cellDate)}
                  aria-pressed={selected}
                  className={`h-10 w-10 mx-auto rounded-full text-xs font-medium transition-all ${
                    unavailable
                      ? 'text-zinc-300 cursor-not-allowed'
                      : selected
                      ? 'bg-[#1a1412] text-[#e5be75] shadow-md cursor-pointer'
                      : 'hover:bg-[#faf7f2] text-[#1a1412] cursor-pointer'
                  }`}
                >
                  {day}
                </button>
              );
            })}
            </motion.div>
          </AnimatePresence>

          <p className="mt-4 text-[11px] leading-snug text-[#61554e]">
            Grey days are in the past or the salon is closed.
          </p>

          <div className="mt-8 pt-6 border-t border-[#e8dfd1]">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#9e7022] font-semibold mb-2">
              {selectedDate ? `Pick a time for ${shortDate(selectedDate)}` : 'Pick a time'}
            </p>
            <p className="text-xs text-[#61554e] mb-4">
              {selectedService.name} • estimated total ${estimatedTotal} CAD
            </p>
            <div
              ref={bookingActionsRef}
              className="flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                {TIMES.map((time, i) => (
                  <motion.button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    aria-pressed={selectedTime === time}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.03 }}
                    whileTap={{ scale: 0.95 }}
                    className={`min-h-[40px] w-full whitespace-nowrap px-1.5 py-2.5 rounded-full text-[11px] font-medium border cursor-pointer sm:w-auto sm:px-5 sm:text-xs ${
                      selectedTime === time
                        ? 'bg-[#1a1412] text-[#e5be75] border-[#1a1412]'
                        : 'border-[#e3d7c3] text-[#4a3f39] hover:border-[#9e7022]'
                    }`}
                  >
                    {time}
                  </motion.button>
                ))}
              </div>

              {bookingReady ? (
                <a
                  href={bookingHref}
                  className="px-6 py-3 rounded-full bg-[#d4a24c] text-[#1a1412] text-xs font-semibold uppercase tracking-wider flex items-center gap-2 hover:bg-[#e5be75] transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Text to Book {shortDate(selectedDate)}
                </a>
              ) : (
                <span className="px-6 py-3 rounded-full bg-[#efe6d8] text-[#7a581c]/80 text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Pick a date &amp; time
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Before Your Appointment FAQ */}
      <section className="max-w-4xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-semibold">Before Your Visit</h2>
          <p className="text-sm text-[#61554e] mt-2">
            Salon prep, walk-ins, $50 Silk Press details, and stylist hiring.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="bg-white rounded-2xl border border-[#e8dfd1] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between font-medium text-sm sm:text-base cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#9e7022] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-xs sm:text-sm text-[#61554e] leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Client Lookbook */}
      <section className="max-w-6xl mx-auto px-5 py-16 pb-24">
        <div className="text-center mb-8">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9e7022] font-semibold">
            {SALON_INFO.handle}
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold mt-1">Style Lookbook</h2>
          <p className="text-sm text-[#61554e] mt-2">
            Browse our Instagram highlights: For Him, Sew-In, and Braids.
          </p>

          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {LOOKBOOK_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setLookbookFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  lookbookFilter === cat
                    ? 'bg-[#1a1412] text-[#e5be75]'
                    : 'bg-white border border-[#e3d7c3] text-[#4a3f39] hover:border-[#9e7022]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredLookbook.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.3 }}
                className={`h-64 rounded-2xl bg-gradient-to-br ${item.gradient} p-6 flex flex-col justify-end text-white shadow-md border border-[#d4a24c]/20`}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#e5be75]">
                  {item.label}
                </span>
                <p className="font-display text-xl font-semibold mt-1">{item.caption}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Footer / Contact */}
      <footer id="contact" className="bg-[#1a1412] text-[#faf7f2] py-12 border-t border-[#d4a24c]/25">
        <div className="max-w-6xl mx-auto px-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#e5be75]">
              {SALON_INFO.name} {SALON_INFO.subtitle}
            </h3>
            <p className="text-xs text-[#faf7f2]/80 mt-1 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#d4a24c]" />
              {SALON_INFO.fullAddress}
            </p>
            <p className="text-xs text-[#faf7f2]/80 mt-1 flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#d4a24c]" />
              Call or Text: {SALON_INFO.phone} • Walk-ins Welcome!
            </p>
          </div>

          <a
            href={SALON_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 rounded-full bg-[#d4a24c] text-[#1a1412] text-xs font-semibold uppercase tracking-wider flex items-center gap-2 hover:bg-[#e5be75] transition-colors"
          >
            <Camera className="w-4 h-4" />
            {SALON_INFO.handle}
          </a>
        </div>
      </footer>

      {/* Sticky booking bar */}
      <div
        className={`safe-area-bottom pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 transition-all duration-300 ${
          bookingActionsInView ? 'translate-y-6 opacity-0' : 'translate-y-0 opacity-100'
        }`}
        aria-hidden={bookingActionsInView || undefined}
      >
        <div
          role="region"
          aria-label="Quick booking"
          className={`mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-[28px] border border-[#d4a24c]/60 bg-[#1a1412] px-4 py-3 shadow-[0_14px_40px_rgba(26,20,18,0.4)] sm:rounded-full sm:px-6 sm:py-3.5 ${
            bookingActionsInView ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <div className="min-w-0">
            <p className="font-display text-base font-semibold leading-tight text-[#faf7f2] sm:text-xl">
              {SALON_INFO.name}
            </p>
            <p
              role="status"
              className="truncate text-[10px] leading-tight text-[#faf7f2]/70 sm:text-xs"
            >
              {bookingReady
                ? `${shortDate(selectedDate)} • ${selectedTime}`
                : 'Pick a date & time'}
            </p>
          </div>

          {bookingReady ? (
            <a
              href={bookingHref}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#d4a24c] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1a1412] transition-colors hover:bg-[#e5be75] sm:px-5 sm:text-xs"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Text to Book
              <span className="hidden min-[360px]:inline">
                {' '}
                {shortDate(selectedDate)}
              </span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() =>
                document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#faf7f2]/20 bg-[#faf7f2]/10 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#faf7f2]/60 sm:px-5 sm:text-xs"
            >
              Complete Form
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
