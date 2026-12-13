import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Phone,
  MapPin,
  Clock,
  Camera,
  Scissors,
  Calendar,
  ArrowUpRight,
  X,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';
import { SALON_INFO, CATEGORIES, STYLES, SPECIALS } from './data/salonData';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: i * 0.08,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function App() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [bookingStyle, setBookingStyle] = useState(null);
  const [clientName, setClientName] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const filteredStyles =
    activeCategory === 'All'
      ? STYLES
      : STYLES.filter((style) => style.category === activeCategory);

  const openBooking = (styleName = 'General Appointment') => {
    setBookingStyle(styleName);
    setSubmitted(false);
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const smsBody = encodeURIComponent(
    `Hi BOLA Braiding! I'd like to book: ${bookingStyle || 'Appointment'}${
      preferredDate ? ` on ${preferredDate}` : ''
    }${clientName ? `. Name: ${clientName}` : ''}${notes ? `. Notes: ${notes}` : ''}`
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.14, 0.22, 0.14],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-amber-500/20 blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1.1, 1, 1.1],
            opacity: [0.1, 0.18, 0.1],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/3 -right-40 w-[480px] h-[480px] rounded-full bg-yellow-600/15 blur-[130px]"
        />
      </div>

      {/* Top Marquee Ticker */}
      <div className="relative z-20 bg-amber-500/10 border-b border-amber-500/20 py-2 overflow-hidden">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="flex whitespace-nowrap gap-10 text-xs font-medium tracking-widest uppercase text-amber-300/90"
        >
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-10">
              <span>✦ 396 College St Unit 10, Toronto</span>
              <span>✦ Walk-ins Welcome</span>
              <span>✦ $50 Silk Press Special</span>
              <span>✦ Women&apos;s &amp; Men&apos;s Hairstyles</span>
              <span>✦ Call or Text 647-613-1359</span>
              <span>✦ We&apos;re Hiring Hairstylists</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Floating Navbar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#09090b]/75 border-b border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-700 p-[1px]">
              <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center">
                <Scissors className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div>
              <span className="font-display text-xl font-semibold tracking-wide gold-gradient-text">
                BOLA Braiding
              </span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-zinc-400 -mt-1">
                Hair Salon • Toronto
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm text-zinc-300">
            <a href="#styles" className="hover:text-amber-300 transition-colors">
              Styles &amp; Pricing
            </a>
            <a href="#specials" className="hover:text-amber-300 transition-colors">
              Specials
            </a>
            <a href="#visit" className="hover:text-amber-300 transition-colors">
              Visit Us
            </a>
          </nav>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => openBooking('Appointment')}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-600 text-zinc-950 font-semibold text-sm shadow-lg shadow-amber-500/20 hover:shadow-amber-500/35 transition-shadow cursor-pointer"
          >
            Book Now
          </motion.button>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-5 pt-16 pb-20 md:pt-24 md:pb-28">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/90 border border-amber-500/30 text-amber-300 text-xs font-medium tracking-wide"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Downtown Toronto • {SALON_INFO.address}</span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={1}
                className="text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.05] tracking-tight"
              >
                Crown Your Style with{' '}
                <span className="gold-gradient-text italic">Precision &amp; Care</span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={2}
                className="text-zinc-400 text-base sm:text-lg max-w-xl leading-relaxed"
              >
                {SALON_INFO.tagline}. From tension-free boho knotless braids to crisp
                men&apos;s stitch cornrows and silky sew-ins—crafted in the heart of
                Toronto.
              </motion.p>

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={3}
                className="flex flex-wrap gap-3 pt-2"
              >
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => openBooking('Appointment')}
                  className="px-6 py-3.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-zinc-950 font-semibold text-sm flex items-center gap-2 shadow-xl shadow-amber-500/20 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  Book Your Chair
                </motion.button>

                <motion.a
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  href={SALON_INFO.phoneHref}
                  className="px-6 py-3.5 rounded-full bg-zinc-900 border border-zinc-700 hover:border-amber-500/50 text-zinc-100 font-medium text-sm flex items-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4 text-amber-400" />
                  Call / Text {SALON_INFO.phone}
                </motion.a>
              </motion.div>

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={4}
                className="flex flex-wrap items-center gap-6 pt-4 text-xs text-zinc-400"
              >
                {SALON_INFO.badges.map((badge) => (
                  <span key={badge} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    {badge}
                  </span>
                ))}
              </motion.div>
            </div>

            {/* Hero Right Showcase Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl bg-gradient-to-b from-zinc-900/90 to-zinc-950 border border-amber-500/25 p-7 gold-border-glow">
                <div className="flex items-center justify-between pb-5 border-b border-zinc-800">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-amber-400">
                      Featured Offer
                    </p>
                    <h3 className="text-2xl font-semibold mt-1">$50 Silk Press</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-medium border border-amber-500/30">
                    Toronto Special
                  </span>
                </div>

                <div className="py-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-zinc-200">
                        {SALON_INFO.address}
                      </p>
                      <p className="text-xs text-zinc-400">{SALON_INFO.city}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-zinc-200">
                        Walk-ins Welcome
                      </p>
                      <p className="text-xs text-zinc-400">
                        Call or text ahead for same-day availability
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Camera className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-zinc-200">
                        {SALON_INFO.handle}
                      </p>
                      <p className="text-xs text-zinc-400">
                        Follow for daily braid inspo &amp; holiday deals
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => openBooking('$50 Silk Press Special')}
                  className="w-full py-3 rounded-xl bg-zinc-800/80 hover:bg-amber-500 hover:text-zinc-950 text-amber-300 font-medium text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  Claim $50 Silk Press
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Styles & Categories Section */}
        <section id="styles" className="max-w-6xl mx-auto px-5 py-16">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-amber-400 mb-2">
                Our Craft
              </p>
              <h2 className="text-4xl sm:text-5xl font-semibold">
                Signature <span className="gold-gradient-text italic">Hairstyles</span>
              </h2>
            </div>

            {/* Animated Category Tabs */}
            <div className="inline-flex p-1.5 rounded-full bg-zinc-900 border border-zinc-800 self-start">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isActive ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeCategoryPill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-300 to-amber-500"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Animated Style Cards Grid */}
          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredStyles.map((style) => (
                <motion.div
                  key={style.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6 }}
                  className={`group rounded-2xl bg-gradient-to-b ${style.gradient} border border-zinc-800/90 hover:border-amber-500/40 p-6 flex flex-col justify-between transition-colors`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="px-2.5 py-1 rounded-full bg-zinc-950/70 border border-zinc-800 text-[11px] uppercase tracking-wider text-amber-300">
                        {style.tag}
                      </span>
                      <span className="text-xs text-zinc-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400/80" />
                        {style.duration}
                      </span>
                    </div>

                    <h3 className="text-2xl font-semibold text-zinc-100 group-hover:text-amber-300 transition-colors">
                      {style.name}
                    </h3>
                    <p className="text-sm text-zinc-400 mt-2.5 leading-relaxed">
                      {style.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-zinc-800/80 flex items-center justify-between">
                    <span className="text-base font-semibold text-amber-300">
                      {style.price}
                    </span>
                    <button
                      onClick={() => openBooking(style.name)}
                      className="text-xs font-medium text-zinc-200 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                    >
                      Book Style <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* Specials & Hiring Section */}
        <section id="specials" className="max-w-6xl mx-auto px-5 py-16">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="mb-10"
          >
            <p className="text-xs uppercase tracking-[0.22em] text-amber-400 mb-2">
              Salon Highlights
            </p>
            <h2 className="text-4xl sm:text-5xl font-semibold">
              Specials &amp; <span className="gold-gradient-text italic">Opportunities</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {SPECIALS.map((item, idx) => (
              <motion.div
                key={item.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-60px' }}
                custom={idx}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/40 p-6 transition-colors"
              >
                <span className="text-xs uppercase tracking-widest text-amber-400">
                  {item.subtitle}
                </span>
                <h3 className="text-2xl font-semibold mt-2 text-zinc-100">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Visit / Contact Section */}
        <section id="visit" className="max-w-6xl mx-auto px-5 py-16 pb-24">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 border border-amber-500/25 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8"
          >
            <div className="space-y-3 max-w-xl">
              <p className="text-xs uppercase tracking-[0.22em] text-amber-400">
                Visit BOLA Braiding
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold">
                {SALON_INFO.fullAddress}
              </h2>
              <p className="text-zinc-400 text-sm sm:text-base">
                Walk-ins are always welcome! Call or text{' '}
                <span className="text-amber-300 font-medium">{SALON_INFO.phone}</span>{' '}
                to reserve your chair or ask about hair prep.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                href={SALON_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <MapPin className="w-4 h-4 text-amber-400" />
                Get Directions
              </motion.a>

              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                href={SALON_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-zinc-950 text-sm font-semibold flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                {SALON_INFO.handle}
              </motion.a>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 py-8 text-center text-xs text-zinc-500">
        <p>
          © {new Date().getFullYear()} BOLA Braiding Hair Salon • {SALON_INFO.fullAddress} •{' '}
          {SALON_INFO.phone}
        </p>
      </footer>

      {/* Animated Booking Modal */}
      <AnimatePresence>
        {bookingStyle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setBookingStyle(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-zinc-900 border border-amber-500/30 p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs uppercase tracking-widest text-amber-400">
                    Book Your Chair
                  </p>
                  <h3 className="text-2xl font-semibold mt-0.5">{bookingStyle}</h3>
                </div>
                <button
                  onClick={() => setBookingStyle(null)}
                  className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!submitted ? (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Tosin"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-amber-400 outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Preferred Date &amp; Time
                    </label>
                    <input
                      type="text"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      placeholder="e.g. Saturday at 2:00 PM"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-amber-400 outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Notes (length, hair color, etc.)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Mid-back length, 1B..."
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-amber-400 outline-none text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-300 to-amber-500 text-zinc-950 font-semibold text-sm cursor-pointer"
                  >
                    Prepare Booking Text
                  </button>
                </form>
              ) : (
                <div className="text-center space-y-4 py-4">
                  <CheckCircle2 className="w-12 h-12 text-amber-400 mx-auto" />
                  <h4 className="text-xl font-semibold">Ready to Send!</h4>
                  <p className="text-sm text-zinc-400">
                    Tap below to text your booking request directly to{' '}
                    <span className="text-amber-300">{SALON_INFO.phone}</span>.
                  </p>
                  <a
                    href={`${SALON_INFO.smsHref}?&body=${smsBody}`}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-300 to-amber-500 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Send Text to {SALON_INFO.phone}
                  </a>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
