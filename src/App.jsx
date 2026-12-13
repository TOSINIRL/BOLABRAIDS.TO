import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  MapPin,
  Clock,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Check,
  Sparkles,
  MessageSquare,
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

const UNAVAILABLE_DAYS = [1, 2, 3, 4, 5, 24, 25, 26];

export default function App() {
  const [selectedService, setSelectedService] = useState(SERVICES[0]);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [selectedDay, setSelectedDay] = useState(13);
  const [selectedTime, setSelectedTime] = useState('1:00 PM');
  const [openFaq, setOpenFaq] = useState(0);
  const [lookbookFilter, setLookbookFilter] = useState('All Styles');

  const toggleAddOn = (id) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addOnTotal = selectedAddOns.reduce((sum, id) => {
    const found = ADD_ONS.find((a) => a.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  const estimatedTotal = selectedService.basePrice + addOnTotal;

  const filteredLookbook =
    lookbookFilter === 'All Styles'
      ? LOOKBOOK_ITEMS
      : LOOKBOOK_ITEMS.filter((item) => item.category === lookbookFilter);

  const smsText = encodeURIComponent(
    `Hi BOLA Braiding! I'd like to book ${selectedService.name} on Dec ${selectedDay}, 2026 at ${selectedTime}. Estimated total: $${estimatedTotal} CAD.`
  );

  const handleSelectService = (service) => {
    setSelectedService(service);
    document.getElementById('estimator')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#faf5f0] text-[#271a1e]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#7c2d48] text-[#faf5f0] shadow-md">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-[#e6c28b]/60 bg-[#5c1e34] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#e6c28b]" />
            </div>
            <div>
              <span className="font-display text-xl font-semibold tracking-wide text-[#faf5f0]">
                {SALON_INFO.name}
              </span>
              <span className="block text-[9px] uppercase tracking-[0.24em] text-[#e6c28b] -mt-1">
                {SALON_INFO.subtitle}
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium tracking-[0.16em] uppercase">
            <a href="#home" className="hover:text-[#e6c28b] transition-colors">
              Home
            </a>
            <a href="#services" className="hover:text-[#e6c28b] transition-colors">
              Services
            </a>
            <a href="#pricing" className="hover:text-[#e6c28b] transition-colors">
              Pricing
            </a>
            <a href="#booking" className="hover:text-[#e6c28b] transition-colors">
              Booking
            </a>
            <a href="#contact" className="hover:text-[#e6c28b] transition-colors">
              Contact
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="home"
        className="relative min-h-[540px] flex items-center bg-gradient-to-br from-[#3b1522] via-[#5c1e34] to-[#240d15] text-[#faf5f0] overflow-hidden"
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.2, 0.32, 0.2] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 -top-24 w-[480px] h-[480px] rounded-full bg-[#e6c28b]/20 blur-[110px]"
        />

        <div className="max-w-6xl mx-auto px-5 py-20 w-full relative z-10">
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="text-xs uppercase tracking-[0.25em] text-[#e6c28b] mb-4"
          >
            BOLA BRAIDING • TORONTO
          </motion.p>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="text-5xl sm:text-6xl md:text-7xl font-semibold leading-[1.03] max-w-2xl"
          >
            Where Beauty <br />
            Meets <span className="italic font-normal text-[#f3d9b1]">Artistry</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="text-xs sm:text-sm uppercase tracking-[0.18em] text-[#f3e5dc]/80 mt-5"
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
              className="px-7 py-3.5 rounded-full bg-[#faf5f0] text-[#5c1e34] text-xs font-semibold uppercase tracking-[0.15em] flex items-center gap-2 shadow-lg"
            >
              Book Your Appointment
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.a>
            <a
              href={SALON_INFO.phoneHref}
              className="px-6 py-3.5 rounded-full border border-[#e6c28b]/50 text-[#faf5f0] text-xs font-medium uppercase tracking-[0.15em] hover:bg-white/10 transition-colors"
            >
              Call / Text {SALON_INFO.phone}
            </a>
          </motion.div>

          <div className="mt-14 pt-6 border-t border-white/15 flex flex-wrap justify-between items-center text-xs text-[#f3e5dc]/75 gap-4">
            <span>TORONTO, ONTARIO • {SALON_INFO.address}</span>
            <span>Women&apos;s &amp; Men&apos;s Hairstyles • Walk-ins Welcome</span>
          </div>
        </div>
      </section>

      {/* Marquee Strip */}
      <div className="bg-[#f3eae2] border-y border-[#e4d5c9] py-3 overflow-hidden">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
          className="flex whitespace-nowrap gap-10 text-xs font-medium tracking-[0.2em] uppercase text-[#7c2d48]"
        >
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-10">
              <span>Braids</span>
              <span>•</span>
              <span>Sew-Ins</span>
              <span>•</span>
              <span className="italic font-display text-sm normal-case tracking-normal">
                Your crown, your way
              </span>
              <span>•</span>
              <span>$50 Silk Press</span>
              <span>•</span>
              <span>For Him</span>
              <span>•</span>
              <span>Walk-ins Welcome</span>
              <span>•</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Our Services */}
      <section id="services" className="max-w-6xl mx-auto px-5 py-20">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl sm:text-5xl font-semibold text-[#271a1e]">
            Our Services
          </h2>
          <p className="text-sm text-[#6b555c] mt-2">
            Expert care for your natural hair journey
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
              whileHover={{ y: -5 }}
              className="bg-white rounded-xl border border-[#eadfd7] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div
                className={`h-36 bg-gradient-to-br ${service.accent} p-4 flex items-end justify-between text-white`}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] bg-black/25 px-2.5 py-1 rounded-full">
                  {service.time}
                </span>
                <span className="font-display text-xl font-semibold">
                  ${service.basePrice}+
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-[#271a1e]">
                    {service.name}
                  </h3>
                  <p className="text-xs text-[#6b555c] mt-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>
                <button
                  onClick={() => handleSelectService(service)}
                  className="mt-5 self-start px-4 py-1.5 rounded-full border border-[#7c2d48]/40 text-[#7c2d48] hover:bg-[#7c2d48] hover:text-white text-[11px] font-semibold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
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
          <h2 className="text-4xl sm:text-5xl font-semibold">Price List</h2>
          <p className="text-sm text-[#6b555c] mt-2">
            Quality service at transparent prices
          </p>
        </div>

        <div className="rounded-3xl bg-[#7c2d48] p-6 sm:p-10 shadow-xl">
          <div className="grid md:grid-cols-3 gap-6">
            {PRICE_LIST.map((col) => (
              <div
                key={col.title}
                className="bg-[#faf5f0] rounded-2xl p-6 text-[#271a1e] shadow-sm"
              >
                <h3 className="text-center font-display text-2xl font-semibold tracking-wide text-[#7c2d48] pb-4 border-b border-[#e4d5c9]">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-3.5">
                  {col.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center justify-between text-sm border-b border-dashed border-[#e4d5c9] pb-2 last:border-none"
                    >
                      <span className="text-[#4a373d]">{item.name}</span>
                      <span className="font-semibold text-[#7c2d48]">{item.price}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Braid Length Guide */}
      <section className="max-w-6xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#7c2d48] font-semibold">
            Find Your Exact Tier
          </p>
          <h2 className="text-4xl font-semibold mt-1">Braid &amp; Loc Length Guide</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {LENGTH_GUIDE.map((tier, idx) => (
            <motion.div
              key={tier.title}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl border border-[#eadfd7] p-7 text-center shadow-sm"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#faf5f0] border border-[#e4d5c9] flex items-center justify-center font-display text-xl font-semibold text-[#7c2d48]">
                0{idx + 1}
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#7c2d48] text-white text-[10px] font-semibold tracking-widest uppercase">
                {tier.badge}
              </span>
              <h3 className="text-2xl font-semibold mt-3">{tier.title}</h3>
              <p className="text-xs font-medium text-[#9e4763] mt-1">{tier.subtitle}</p>
              <p className="text-xs text-[#6b555c] mt-3 leading-relaxed">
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
          <p className="text-sm text-[#6b555c] mt-2">
            Select your desired protective style and add-ons to preview your estimated investment.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#eadfd7] p-6 sm:p-10 shadow-sm grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#7c2d48] font-semibold mb-3">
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
                          ? 'bg-[#7c2d48] text-white shadow-md'
                          : 'bg-[#faf5f0] text-[#4a373d] hover:bg-[#f0e4dc]'
                      }`}
                    >
                      {service.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#7c2d48] font-semibold mb-3">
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
                          ? 'border-[#7c2d48] bg-[#7c2d48]/10 text-[#7c2d48]'
                          : 'border-[#e4d5c9] text-[#6b555c] hover:border-[#7c2d48]/50'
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
            className="lg:col-span-5 rounded-2xl bg-[#7c2d48] text-white p-7 shadow-lg"
          >
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#e6c28b]">
              Your Estimate
            </p>
            <h3 className="text-3xl font-semibold mt-1">{selectedService.name}</h3>

            <div className="grid grid-cols-2 gap-4 my-6 py-4 border-y border-white/15">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/70">
                  Estimated Total
                </p>
                <p className="text-2xl font-semibold mt-1">${estimatedTotal} CAD</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/70">
                  Chair Time
                </p>
                <p className="text-2xl font-semibold mt-1">{selectedService.time}</p>
              </div>
            </div>

            <a
              href="#booking"
              className="w-full py-3 rounded-full bg-[#faf5f0] text-[#5c1e34] font-semibold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white transition-colors"
            >
              Book This Style <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Book Your Appointment Calendar */}
      <section id="booking" className="max-w-4xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <h2 className="text-4xl sm:text-5xl font-semibold">Book Your Appointment</h2>
          <p className="text-sm text-[#6b555c] mt-2">
            Select a date to check availability &amp; send your booking text
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#eadfd7] p-6 sm:p-10 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <button className="p-2 rounded-full hover:bg-[#faf5f0] text-[#7c2d48]">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h3 className="text-2xl font-semibold">December 2026</h3>
            <button className="p-2 rounded-full hover:bg-[#faf5f0] text-[#7c2d48]">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs text-[#6b555c] mb-3">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={i} className="font-semibold">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2 text-center">
            <span />
            <span />
            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
              const unavailable = UNAVAILABLE_DAYS.includes(day);
              const selected = selectedDay === day;
              return (
                <button
                  key={day}
                  disabled={unavailable}
                  onClick={() => setSelectedDay(day)}
                  className={`h-10 w-10 mx-auto rounded-full text-xs font-medium transition-all ${
                    unavailable
                      ? 'text-zinc-300 cursor-not-allowed'
                      : selected
                      ? 'bg-[#7c2d48] text-white shadow-md cursor-pointer'
                      : 'hover:bg-[#faf5f0] text-[#271a1e] cursor-pointer'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-[#eadfd7] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {['10:00 AM', '1:00 PM', '4:00 PM'].map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`px-4 py-2 rounded-full text-xs font-medium border cursor-pointer ${
                    selectedTime === time
                      ? 'bg-[#7c2d48] text-white border-[#7c2d48]'
                      : 'border-[#e4d5c9] text-[#4a373d] hover:border-[#7c2d48]'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>

            <a
              href={`${SALON_INFO.smsHref}?&body=${smsText}`}
              className="px-6 py-3 rounded-full bg-[#7c2d48] text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-2 hover:bg-[#5c1e34] transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Text to Book Dec {selectedDay}
            </a>
          </div>
        </div>
      </section>

      {/* Before Your Appointment FAQ */}
      <section className="max-w-4xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-semibold">Before Your Appointment</h2>
          <p className="text-sm text-[#6b555c] mt-2">
            Quick hair prep guidelines and salon policies to ensure a smooth session.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="bg-white rounded-2xl border border-[#eadfd7] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between font-medium text-sm sm:text-base cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#7c2d48] transition-transform ${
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
                      <p className="px-6 pb-5 text-xs sm:text-sm text-[#6b555c] leading-relaxed">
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
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#7c2d48] font-semibold">
            {SALON_INFO.handle}
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold mt-1">Client Lookbook</h2>
          <p className="text-sm text-[#6b555c] mt-2">
            Fresh braids, crisp parts, and protective styles straight from our Toronto chair.
          </p>

          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {LOOKBOOK_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setLookbookFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  lookbookFilter === cat
                    ? 'bg-[#7c2d48] text-white'
                    : 'bg-white border border-[#e4d5c9] text-[#4a373d] hover:border-[#7c2d48]'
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
                className={`h-64 rounded-2xl bg-gradient-to-br ${item.gradient} p-6 flex flex-col justify-end text-white shadow-md`}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#e6c28b]">
                  {item.label}
                </span>
                <p className="font-display text-xl font-semibold mt-1">{item.caption}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Footer / Contact */}
      <footer id="contact" className="bg-[#7c2d48] text-[#faf5f0] py-12">
        <div className="max-w-6xl mx-auto px-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl font-semibold">{SALON_INFO.name}</h3>
            <p className="text-xs text-[#f3e5dc]/80 mt-1 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#e6c28b]" />
              {SALON_INFO.fullAddress}
            </p>
            <p className="text-xs text-[#f3e5dc]/80 mt-1 flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#e6c28b]" />
              Call or Text: {SALON_INFO.phone} • Walk-ins Welcome
            </p>
          </div>

          <a
            href={SALON_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 rounded-full bg-[#faf5f0] text-[#5c1e34] text-xs font-semibold uppercase tracking-wider flex items-center gap-2"
          >
            <Camera className="w-4 h-4" />
            {SALON_INFO.handle}
          </a>
        </div>
      </footer>
    </div>
  );
}
