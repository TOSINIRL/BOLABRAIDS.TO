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
  Copy,
  CalendarPlus,
  Download,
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
const isoDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;

// The salon closes at 8:00 PM. Change this if the last chair ends later.
const CLOSING_MINUTES = 20 * 60;
// A same-day time needs at least this much notice.
const SAME_DAY_NOTICE_MINUTES = 30;

const timeToMinutes = (label) => {
  const parts = label.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!parts) return 0;
  const hour = Number(parts[1]) % 12 + (parts[3].toUpperCase() === 'PM' ? 12 : 0);
  return hour * 60 + Number(parts[2]);
};

// Chair time from the service label, e.g. "4 - 6 hrs" gives 360 minutes.
const serviceMinutes = (service) => {
  const hours = (service.time.match(/[\d.]+/g) || ['3']).map(Number);
  return Math.max(...hours) * 60;
};

const nowMinutes = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

// The salon keeps Toronto time. This gives the offset of Toronto for a UTC moment.
const TORONTO_ZONE = 'America/Toronto';
const torontoOffset = (utcMs) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TORONTO_ZONE,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
    .formatToParts(new Date(utcMs))
    .reduce((acc, part) => ({ ...acc, [part.type]: part.value }), {});
  return (
    Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour) % 24,
      Number(parts.minute),
      Number(parts.second)
    ) - utcMs
  );
};

// Turn a Toronto wall-clock time into a UTC moment.
const torontoToUtc = (year, monthIndex, day, hour, minute) => {
  const guess = Date.UTC(year, monthIndex, day, hour, minute);
  return guess - torontoOffset(guess);
};

// Calendar files want 20261213T183000Z.
const icsStamp = (ms) =>
  new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

// The name and phone are kept on this device, so a client types them once.
const savedClient = (() => {
  try {
    return JSON.parse(window.localStorage.getItem('bolaClient')) || {};
  } catch {
    return {};
  }
})();

// The page keeps the chosen style, date and time in the web address.
const linkParams = (() => {
  try {
    return new URLSearchParams(window.location.search);
  } catch {
    return new URLSearchParams();
  }
})();
const linkDate = (() => {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(linkParams.get('date') || '');
  if (!parts) return null;
  const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  return date < today() || isClosed(date) ? null : date;
})();
const linkService =
  SERVICES.find((service) => service.id === linkParams.get('style')) || SERVICES[0];
const linkAddOns = (linkParams.get('addons') || '')
  .split(',')
  .filter((id) => ADD_ONS.some((addon) => addon.id === id));
const linkTime = TIMES.includes(linkParams.get('time')) ? linkParams.get('time') : null;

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
  const [selectedService, setSelectedService] = useState(linkService);
  const [selectedAddOns, setSelectedAddOns] = useState(linkAddOns);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(linkDate || today()));
  const [selectedDate, setSelectedDate] = useState(linkDate);
  const [selectedTime, setSelectedTime] = useState(linkTime);
  const [clientName, setClientName] = useState(savedClient.name || '');
  const [clientPhone, setClientPhone] = useState(savedClient.phone || '');
  const [clientNote, setClientNote] = useState('');
  const [touched, setTouched] = useState({ name: false, phone: false });
  const [copied, setCopied] = useState(false);
  // A desktop browser usually cannot open an SMS app.
  const [canSendSms] = useState(() => {
    if (typeof navigator === 'undefined') return true;
    const agent = navigator.userAgent;
    return (
      /Android|iPhone|iPad|iPod|Mobile/i.test(agent) ||
      (/Macintosh/i.test(agent) && navigator.maxTouchPoints > 1)
    );
  });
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

  const addOnMinutes = chosenAddOns.reduce((sum, addon) => sum + (addon.minutes || 0), 0);
  const chairMinutes = serviceMinutes(selectedService) + addOnMinutes;

  // A time is open when the style ends before we close and it has not passed.
  const timeFits = (time) => timeToMinutes(time) + chairMinutes <= CLOSING_MINUTES;
  const timePassed = (time) =>
    Boolean(selectedDate) &&
    sameDay(selectedDate, today()) &&
    timeToMinutes(time) <= nowMinutes() + SAME_DAY_NOTICE_MINUTES;
  const timeOpen = (time) => timeFits(time) && !timePassed(time);
  const anyTimeClosed = TIMES.some((time) => !timeOpen(time));

  const filteredLookbook =
    lookbookFilter === 'All'
      ? LOOKBOOK_ITEMS
      : LOOKBOOK_ITEMS.filter((item) => item.category === lookbookFilter);

  const phoneDigits = clientPhone.replace(/\D/g, '');
  const nameOk = clientName.trim().length >= 2;
  const phoneOk = phoneDigits.length >= 10;
  const detailsReady = nameOk && phoneOk;

  const bookingReady = Boolean(selectedDate && selectedTime && detailsReady);
  const bookingWhen = selectedDate
    ? `${longDate(selectedDate)}${selectedTime ? ` at ${selectedTime}` : ''}`
    : 'a date of my choice';
  // The add-on labels carry their price, e.g. "Wash & Blow-Dry (+$25)".
  const addOnNames = chosenAddOns.map((addon) => addon.label.replace(/\s*\(\+\$\d+\)$/, ''));
  const smsMessage = [
    `Hi BOLA Braiding! I'd like to book ${selectedService.name} on ${bookingWhen}.`,
    addOnNames.length ? `Add-ons: ${addOnNames.join(', ')}.` : '',
    `Estimated total: $${estimatedTotal} CAD.`,
    detailsReady ? `My name is ${clientName.trim()}, my number is ${clientPhone.trim()}.` : '',
    clientNote.trim() ? `Note: ${clientNote.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const bookingHref = `${SALON_INFO.smsHref}?body=${encodeURIComponent(smsMessage)}`;

  // The client can put the appointment in their own calendar.
  const startMs =
    selectedDate && selectedTime
      ? (() => {
          const minutes = timeToMinutes(selectedTime);
          return torontoToUtc(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate(),
            Math.floor(minutes / 60),
            minutes % 60
          );
        })()
      : null;
  const endMs = startMs === null ? null : startMs + chairMinutes * 60000;
  const eventTitle = `BOLA Braiding: ${selectedService.name}`;
  const eventDetails = [
    `Estimated total $${estimatedTotal} CAD.`,
    addOnNames.length ? `Add-ons: ${addOnNames.join(', ')}.` : '',
    `Call or text ${SALON_INFO.phone} to change this time.`,
  ]
    .filter(Boolean)
    .join(' ');
  const googleCalendarHref =
    startMs === null
      ? ''
      : `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
          eventTitle
        )}&dates=${icsStamp(startMs)}/${icsStamp(endMs)}&details=${encodeURIComponent(
          eventDetails
        )}&location=${encodeURIComponent(SALON_INFO.fullAddress)}`;

  const saveCalendar = () => {
    if (startMs === null) return;
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//BOLA Braiding//Booking//EN',
      'BEGIN:VEVENT',
      `UID:${startMs}-bola@bolabraids.to`,
      `DTSTAMP:${icsStamp(Date.now())}`,
      `DTSTART:${icsStamp(startMs)}`,
      `DTEND:${icsStamp(endMs)}`,
      `SUMMARY:${eventTitle}`,
      `LOCATION:${SALON_INFO.fullAddress}`,
      `DESCRIPTION:${eventDetails.replace(/\\n/g, ' ')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ];
    try {
      const blob = new Blob([lines.join('\r\n')], {
        type: 'text/calendar;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'bola-braiding.ics';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      // Some browsers block the download. The Google link still works.
    }
  };

  // Remember the client details on this device only.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        'bolaClient',
        JSON.stringify({ name: clientName, phone: clientPhone })
      );
    } catch {
      // Private mode can block this.
    }
  }, [clientName, clientPhone]);

  // Desktop visitors copy the message and send it to the salon themselves.
  const copyMessage = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('No clipboard');
      await navigator.clipboard.writeText(smsMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt(`Copy this message and text it to ${SALON_INFO.phone}`, smsMessage);
    }
  };

  // Drop a chosen time when a new style or add-on no longer fits the day.
  useEffect(() => {
    if (selectedTime && !timeOpen(selectedTime)) setSelectedTime(null);
  }, [selectedService, selectedAddOns, selectedDate]);

  // Keep the web address in step with the choices.
  useEffect(() => {
    try {
      const params = new URLSearchParams();
      params.set('style', selectedService.id);
      if (selectedAddOns.length) params.set('addons', selectedAddOns.join(','));
      if (selectedDate) params.set('date', isoDate(selectedDate));
      if (selectedTime) params.set('time', selectedTime);
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}?${params.toString()}${window.location.hash}`
      );
    } catch {
      // Old browsers can skip this.
    }
  }, [selectedService, selectedAddOns, selectedDate, selectedTime]);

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
                <p
                  aria-live="polite"
                  className="text-xl sm:text-2xl font-semibold mt-1 text-[#e5be75] whitespace-nowrap"
                >
                  $<AnimatedAmount value={estimatedTotal} />{' '}
                  <span className="align-top text-[10px] sm:text-xs">CAD</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] leading-tight uppercase tracking-wider text-white/70">
                  Chair Time
                </p>
                <p className="text-xl sm:text-2xl font-semibold mt-1">{selectedService.time}</p>
                {addOnMinutes > 0 && (
                  <p className="mt-1 text-[10px] leading-tight text-[#e5be75]/80">
                    + {addOnMinutes} min for add-ons
                  </p>
                )}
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
              Walk-ins welcome. Pick a date and time, add your name and phone, then send the
              text. We reply to confirm your time.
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
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#9e7022] font-semibold mb-3">
              Your Details
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[11px] text-[#61554e]">
                  Name <span className="text-[#9e7022]">*</span>
                </span>
                <input
                  type="text"
                  value={clientName}
                  onChange={(event) => setClientName(event.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  autoComplete="name"
                  placeholder="Your full name"
                  aria-invalid={touched.name && !nameOk}
                  className={`w-full rounded-xl border bg-[#faf7f2] px-4 py-2.5 text-sm text-[#1a1412] outline-none transition-colors placeholder:text-[#a89c92] focus:border-[#9e7022] ${
                    touched.name && !nameOk ? 'border-red-400' : 'border-[#e3d7c3]'
                  }`}
                />
                {touched.name && !nameOk && (
                  <span className="mt-1 block text-[11px] text-red-600">
                    Please enter your name.
                  </span>
                )}
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] text-[#61554e]">
                  Phone <span className="text-[#9e7022]">*</span>
                </span>
                <input
                  type="tel"
                  inputMode="tel"
                  value={clientPhone}
                  onChange={(event) => setClientPhone(event.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                  autoComplete="tel"
                  placeholder="647-000-0000"
                  aria-invalid={touched.phone && !phoneOk}
                  className={`w-full rounded-xl border bg-[#faf7f2] px-4 py-2.5 text-sm text-[#1a1412] outline-none transition-colors placeholder:text-[#a89c92] focus:border-[#9e7022] ${
                    touched.phone && !phoneOk ? 'border-red-400' : 'border-[#e3d7c3]'
                  }`}
                />
                {touched.phone && !phoneOk && (
                  <span className="mt-1 block text-[11px] text-red-600">
                    Please enter a phone number with 10 digits.
                  </span>
                )}
              </label>
            </div>
            <label className="mt-3 block">
              <span className="mb-1 block text-[11px] text-[#61554e]">
                Anything we should know? (optional)
              </span>
              <input
                type="text"
                value={clientNote}
                onChange={(event) => setClientNote(event.target.value)}
                placeholder="Length, colour, a new client..."
                className="w-full rounded-xl border border-[#e3d7c3] bg-[#faf7f2] px-4 py-2.5 text-sm text-[#1a1412] outline-none transition-colors placeholder:text-[#a89c92] focus:border-[#9e7022]"
              />
            </label>
            <p className="mt-2 text-[11px] leading-snug text-[#61554e]">
              We keep your name and phone on this device to fill the form faster next time.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#e8dfd1]">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#9e7022] font-semibold mb-2">
              {selectedDate ? `Pick a time for ${shortDate(selectedDate)}` : 'Pick a time'}
            </p>
            <p aria-live="polite" className="text-xs text-[#61554e] mb-4">
              {selectedService.name} • estimated total ${estimatedTotal} CAD
            </p>
            {anyTimeClosed && (
              <p className="-mt-2 mb-4 text-[11px] leading-snug text-[#61554e]">
                Grey times are too late for this style or have already passed today. We close
                at 8:00 PM.
              </p>
            )}
            <div
              ref={bookingActionsRef}
              className="flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                {TIMES.map((time, i) => {
                  const open = timeOpen(time);
                  return (
                    <motion.button
                      key={time}
                      type="button"
                      disabled={!open}
                      onClick={() => setSelectedTime(time)}
                      aria-pressed={selectedTime === time}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.03 }}
                      whileTap={open ? { scale: 0.95 } : undefined}
                      className={`min-h-[40px] w-full whitespace-nowrap px-1.5 py-2.5 rounded-full text-[11px] font-medium border sm:w-auto sm:px-5 sm:text-xs ${
                        !open
                          ? 'cursor-not-allowed border-[#f0e9dd] text-[#c9bdb0]'
                          : selectedTime === time
                          ? 'cursor-pointer bg-[#1a1412] text-[#e5be75] border-[#1a1412]'
                          : 'cursor-pointer border-[#e3d7c3] text-[#4a3f39] hover:border-[#9e7022]'
                      }`}
                    >
                      {time}
                    </motion.button>
                  );
                })}
              </div>

              {!bookingReady ? (
                <span className="px-6 py-3 rounded-full bg-[#efe6d8] text-[#7a581c]/80 text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  {!selectedDate || !selectedTime ? 'Pick a date & time' : 'Add your name & phone'}
                </span>
              ) : canSendSms ? (
                <a
                  href={bookingHref}
                  className="px-6 py-3 rounded-full bg-[#d4a24c] text-[#1a1412] text-xs font-semibold uppercase tracking-wider flex items-center gap-2 hover:bg-[#e5be75] transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Text to Book {shortDate(selectedDate)}
                </a>
              ) : (
                <div className="w-full sm:w-auto flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={copyMessage}
                    className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#d4a24c] text-[#1a1412] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#e5be75] transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Message copied' : 'Copy booking message'}
                  </button>
                  <p className="whitespace-nowrap text-[11px] text-[#61554e]">
                    Then text it to{' '}
                    <a
                      href={SALON_INFO.phoneHref}
                      className="font-semibold text-[#7a581c] underline"
                    >
                      {SALON_INFO.phone}
                    </a>
                  </p>
                </div>
              )}
            </div>

            <p className="mt-4 text-[11px] leading-snug text-[#61554e]">
              Please give 24 hours notice to cancel. Long styles may need a deposit.
            </p>

            {selectedDate && selectedTime && (
              <div className="mt-4 flex flex-col gap-2 rounded-2xl bg-[#faf7f2] px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7a581c]">
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Save the time
                </span>
                <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={saveCalendar}
                  className="flex items-center gap-1.5 rounded-full border border-[#9e7022]/50 px-3 py-1.5 text-[11px] font-medium text-[#7a581c] transition-colors hover:bg-[#efe6d8] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Apple or Outlook
                </button>
                <a
                  href={googleCalendarHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-full border border-[#9e7022]/50 px-3 py-1.5 text-[11px] font-medium text-[#7a581c] transition-colors hover:bg-[#efe6d8]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Google Calendar
                </a>
                </div>
              </div>
            )}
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

          {!bookingReady ? (
            <button
              type="button"
              onClick={() =>
                document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#faf7f2]/20 bg-[#faf7f2]/10 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#faf7f2]/60 sm:px-5 sm:text-xs"
            >
              Pick a time
            </button>
          ) : canSendSms ? (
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
              onClick={copyMessage}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#d4a24c] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1a1412] transition-colors hover:bg-[#e5be75] sm:px-5 sm:text-xs"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy message'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
