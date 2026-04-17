// src/pages/LandingPage.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "./supabaseClient";
import {
  X, Leaf, Flame, Mountain, UserRound, Stethoscope,
  CalendarCheck, Activity, ChevronRight, Star, Wind,
  ShieldCheck, Menu
} from "lucide-react";

// ─── AUTH MODAL ──────────────────────────────────────────────────────────────
function AuthModal({
  role,
  onClose,
  email,
  setEmail,
  password,
  setPassword,
  fullName,
  setFullName,
  city,
  setCity,
  mode,
  setMode,
  onSubmit,
  errorMessage,
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,26,15,0.75)", backdropFilter: "blur(6px)" }}
    >
      <div
        className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: "linear-gradient(160deg,#0f3020 0%,#0a1f14 100%)" }}
      >
        {/* Decorative top band */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-600" />

        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-emerald-400 text-xs uppercase tracking-widest font-semibold mb-1">
                {role === "patient" ? "Patient Portal" : "Doctor Portal"}
              </p>
              <h2 className="text-white text-2xl font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                {mode === "login" ? "Welcome Back" : "Begin Your Journey"}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-emerald-400 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </div>

          {/* Role Badge */}
          <div className="flex items-center gap-2 bg-emerald-900/40 border border-emerald-700/40 rounded-xl px-4 py-2.5 mb-6">
            {role === "patient"
              ? <UserRound size={16} className="text-emerald-400" />
              : <Stethoscope size={16} className="text-emerald-400" />}
            <span className="text-emerald-300 text-sm font-medium">
              {role === "patient" ? "Patient Account" : "Ayurvedic Doctor Account"}
            </span>
          </div>

          {/* Form */}
          <div className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-emerald-300 text-xs uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Priya Sharma"
                  className="w-full bg-white/5 border border-emerald-800/60 rounded-xl px-4 py-3 text-white placeholder-emerald-700 focus:outline-none focus:border-emerald-500 focus:bg-white/8 transition-all text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-emerald-300 text-xs uppercase tracking-wider mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-white/5 border border-emerald-800/60 rounded-xl px-4 py-3 text-white placeholder-emerald-700 focus:outline-none focus:border-emerald-500 transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-emerald-300 text-xs uppercase tracking-wider mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-emerald-800/60 rounded-xl px-4 py-3 text-white placeholder-emerald-700 focus:outline-none focus:border-emerald-500 transition-all text-sm"
              />
            </div>
            {mode === "register" && (
              <div>
                <label className="block text-emerald-300 text-xs uppercase tracking-wider mb-1.5">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Pune, Maharashtra"
                  className="w-full bg-white/5 border border-emerald-800/60 rounded-xl px-4 py-3 text-white placeholder-emerald-700 focus:outline-none focus:border-emerald-500 transition-all text-sm"
                />
              </div>
            )}
          </div>

          {/* CTA */}
          <button
            type="button"
            onClick={() => onSubmit(mode, role)}
            className="w-full mt-6 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-900/50 text-sm tracking-wide"
          >
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>
          {errorMessage && (
            <p className="text-red-300 text-sm mt-3 text-center">{errorMessage}</p>
          )}

          {/* Toggle */}
          <p className="text-center text-emerald-600 text-sm mt-5">
            {mode === "login" ? "New here? " : "Already have an account? "}
            <button
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="text-emerald-400 hover:text-emerald-300 font-medium underline underline-offset-2 transition-colors"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function DoctorLoginModal({
  email,
  setEmail,
  password,
  setPassword,
  onClose,
  onSignIn,
  onCreateClinic,
  errorMessage,
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,26,15,0.75)", backdropFilter: "blur(6px)" }}
    >
      <div
        className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: "linear-gradient(160deg,#0f3020 0%,#0a1f14 100%)" }}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-600" />
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-emerald-400 text-xs uppercase tracking-widest font-semibold mb-1">
                Doctor Portal
              </p>
              <h2 className="text-white text-2xl font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Welcome Back
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-emerald-400 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-emerald-300 text-xs uppercase tracking-wider mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-white/5 border border-emerald-800/60 rounded-xl px-4 py-3 text-white placeholder-emerald-700 focus:outline-none focus:border-emerald-500 transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-emerald-300 text-xs uppercase tracking-wider mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-emerald-800/60 rounded-xl px-4 py-3 text-white placeholder-emerald-700 focus:outline-none focus:border-emerald-500 transition-all text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onSignIn}
            className="w-full mt-6 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-900/50 text-sm tracking-wide"
          >
            Sign In
          </button>

          {errorMessage && (
            <p className="text-red-300 text-sm mt-3 text-center">{errorMessage}</p>
          )}

          <p className="text-center text-emerald-600 text-sm mt-5">
            New to the platform?{' '}
            <button
              type="button"
              onClick={onCreateClinic}
              className="text-emerald-400 hover:text-emerald-300 font-medium underline underline-offset-2 transition-colors"
            >
              Create a clinic profile
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar({ onAuth }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[#071a0f]/90 backdrop-blur-md shadow-lg shadow-black/30 border-b border-emerald-900/50"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
            <Leaf size={15} className="text-white" />
          </div>
          <span
            className="text-white font-bold text-lg tracking-tight"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Digital Panchakarma
          </span>
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => onAuth("patient")}
            className="flex items-center gap-2 bg-white/8 hover:bg-white/15 border border-white/15 text-emerald-200 hover:text-white px-5 py-2 rounded-full text-sm font-medium transition-all duration-200"
          >
            <UserRound size={14} />
            I am a Patient
          </button>
          <button
            onClick={() => onAuth("doctor")}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 shadow-md shadow-emerald-900/50"
          >
            <Stethoscope size={14} />
            I am a Doctor
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-emerald-300 hover:text-white p-1"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Menu size={22} />
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#071a0f]/95 backdrop-blur-md border-t border-emerald-900/50 px-6 py-4 flex flex-col gap-3">
          <button
            onClick={() => { onAuth("patient"); setMenuOpen(false); }}
            className="flex items-center gap-2 justify-center bg-white/8 border border-white/15 text-emerald-200 px-4 py-2.5 rounded-full text-sm font-medium"
          >
            <UserRound size={14} /> I am a Patient
          </button>
          <button
            onClick={() => { onAuth("doctor"); setMenuOpen(false); }}
            className="flex items-center gap-2 justify-center bg-emerald-600 text-white px-4 py-2.5 rounded-full text-sm font-semibold"
          >
            <Stethoscope size={14} /> I am a Doctor
          </button>
        </div>
      )}
    </header>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────
function Hero({ onAuth }) {
  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden"
      style={{
        background: "radial-gradient(ellipse 80% 60% at 50% 0%, #0d4a28 0%, #061510 55%, #030d08 100%)",
      }}
    >
      {/* Decorative circles */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full border border-emerald-900/30 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full border border-emerald-800/25 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[240px] h-[240px] rounded-full border border-emerald-700/20 pointer-events-none" />

      {/* Floating leaf blobs */}
      <div className="absolute top-20 left-16 w-24 h-24 rounded-full bg-emerald-600/10 blur-2xl pointer-events-none" />
      <div className="absolute bottom-32 right-20 w-36 h-36 rounded-full bg-teal-500/8 blur-3xl pointer-events-none" />

      {/* Sanskrit badge */}
      <div className="inline-flex items-center gap-2 bg-emerald-900/50 border border-emerald-700/50 rounded-full px-4 py-1.5 mb-8">
        <span className="text-emerald-400 text-xs">✦</span>
        <span className="text-emerald-300 text-xs uppercase tracking-widest font-medium">
          Ancient Wisdom · Modern Care
        </span>
        <span className="text-emerald-400 text-xs">✦</span>
      </div>

      {/* Main heading */}
      <h1
        className="text-white mb-4 leading-none"
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: "clamp(3rem, 9vw, 7rem)",
          fontWeight: 700,
          letterSpacing: "-0.02em",
          textShadow: "0 0 60px rgba(52,211,153,0.15)",
        }}
      >
        Digital
        <br />
        <span
          style={{
            background: "linear-gradient(135deg, #6ee7b7 0%, #34d399 40%, #14b8a6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Panchakarma
        </span>
      </h1>

      {/* Sanskrit sub-line */}
      <p
        className="text-emerald-500 text-lg mb-4 tracking-widest"
        style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}
      >
        पंचकर्म — Five Actions of Purification
      </p>

      <p className="text-emerald-300/70 text-base max-w-xl mb-10 leading-relaxed">
        Connect with certified Ayurvedic practitioners. Track your Agni, Ojas, and Dosha balance — right from your phone.
      </p>

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => onAuth("patient")}
          className="group flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-semibold px-8 py-3.5 rounded-full transition-all duration-200 shadow-xl shadow-emerald-900/60 text-sm"
        >
          <UserRound size={16} />
          Start as Patient
          <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
        <button
          onClick={() => onAuth("doctor")}
          className="flex items-center justify-center gap-2 bg-white/8 hover:bg-white/15 border border-white/20 text-white font-medium px-8 py-3.5 rounded-full transition-all duration-200 text-sm"
        >
          <Stethoscope size={16} />
          Join as Doctor
        </button>
      </div>

      {/* Trust row */}
      <div className="mt-16 flex flex-wrap justify-center gap-6 text-emerald-600 text-xs">
        {[
          { icon: <ShieldCheck size={12} />, label: "HIPAA-aligned" },
          { icon: <Star size={12} />, label: "Verified Ayurvedic Doctors" },
          { icon: <Activity size={12} />, label: "Real-time Health Tracking" },
        ].map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="text-emerald-500">{icon}</span>
            {label}
          </div>
        ))}
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-emerald-700">
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-emerald-700 to-transparent" />
      </div>
    </section>
  );
}

// ─── DOSHA SECTION ────────────────────────────────────────────────────────────
const DOSHAS = [
  {
    id: "vata",
    name: "Vāta",
    element: "Air & Ether",
    icon: Wind,
    sanskrit: "वात",
    color: "from-sky-900/60 to-indigo-900/40",
    accent: "sky-400",
    border: "border-sky-800/40",
    glow: "rgba(56,189,248,0.08)",
    description:
      "Governs movement, breathing, circulation, and nerve impulses. Vata energy is light, dry, and mobile. When in balance, it fosters creativity and vitality. When aggravated, anxiety and dryness manifest.",
    qualities: ["Creative", "Quick", "Light", "Adaptable"],
  },
  {
    id: "pitta",
    name: "Pitta",
    element: "Fire & Water",
    icon: Flame,
    sanskrit: "पित्त",
    color: "from-amber-900/60 to-orange-900/40",
    accent: "amber-400",
    border: "border-amber-800/40",
    glow: "rgba(251,191,36,0.08)",
    description:
      "Rules digestion, metabolism, intelligence, and transformation. Pitta energy is hot, sharp, and precise. In balance it brings intelligence and ambition. Out of balance, it causes inflammation and irritability.",
    qualities: ["Sharp", "Focused", "Warm", "Decisive"],
  },
  {
    id: "kapha",
    name: "Kapha",
    element: "Earth & Water",
    icon: Mountain,
    sanskrit: "कफ",
    color: "from-emerald-900/60 to-teal-900/40",
    accent: "emerald-400",
    border: "border-emerald-800/40",
    glow: "rgba(52,211,153,0.08)",
    description:
      "Provides structure, lubrication, stability, and immunity. Kapha energy is heavy, cool, and stable. In balance it nurtures calm and strength. When excessive, it leads to sluggishness and congestion.",
    qualities: ["Stable", "Nurturing", "Strong", "Patient"],
  },
];

function DoshaSection() {
  return (
    <section className="py-28 px-6 bg-[#040f08]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-emerald-500 text-xs uppercase tracking-widest font-semibold mb-3">The Three Doshas</p>
          <h2
            className="text-white mb-4"
            style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 700 }}
          >
            Your Unique Constitution
          </h2>
          <p className="text-emerald-400/60 max-w-xl mx-auto text-sm leading-relaxed">
            Ayurveda teaches that every person is a unique blend of three fundamental energies — or Doshas. Understanding your Prakriti is the first step to healing.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {DOSHAS.map((dosha) => {
            const Icon = dosha.icon;
            return (
              <div
                key={dosha.id}
                className={`relative rounded-3xl border ${dosha.border} bg-gradient-to-br ${dosha.color} p-7 group hover:-translate-y-1 transition-all duration-300 overflow-hidden`}
                style={{ boxShadow: `0 0 40px ${dosha.glow}` }}
              >
                {/* Sanskrit watermark */}
                <span
                  className="absolute -top-4 -right-2 text-8xl font-bold opacity-5 select-none pointer-events-none"
                  style={{ fontFamily: "'Cormorant Garamond', serif", color: "white" }}
                >
                  {dosha.sanskrit}
                </span>

                {/* Icon */}
                <div className={`w-11 h-11 rounded-2xl bg-${dosha.accent}/15 border border-${dosha.accent}/25 flex items-center justify-center mb-5`}>
                  <Icon size={20} className={`text-${dosha.accent}`} />
                </div>

                {/* Title */}
                <div className="mb-1">
                  <h3
                    className="text-white text-2xl font-bold"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    {dosha.name}
                  </h3>
                  <p className={`text-${dosha.accent} text-xs uppercase tracking-widest font-medium`}>
                    {dosha.element}
                  </p>
                </div>

                <p className="text-white/55 text-sm leading-relaxed mb-5">{dosha.description}</p>

                {/* Qualities */}
                <div className="flex flex-wrap gap-2">
                  {dosha.qualities.map((q) => (
                    <span
                      key={q}
                      className={`text-xs px-3 py-1 rounded-full bg-${dosha.accent}/10 text-${dosha.accent} border border-${dosha.accent}/20`}
                    >
                      {q}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── PROCESS SECTION ──────────────────────────────────────────────────────────
const STEPS = [
  {
    num: "01",
    icon: UserRound,
    title: "Register",
    subtitle: "Create Your Account",
    desc: "Sign up as a patient or an Ayurvedic doctor in under a minute. Choose your role and set up your profile.",
  },
  {
    num: "02",
    icon: Stethoscope,
    title: "Discover Doctors",
    subtitle: "Browse Verified Practitioners",
    desc: "Explore certified Ayurvedic doctors filtered by city, specialisation, and dosha expertise.",
  },
  {
    num: "03",
    icon: CalendarCheck,
    title: "Book Appointment",
    subtitle: "Request a Consultation",
    desc: "Send an appointment request at your preferred date and time. Your doctor approves with one click.",
  },
  {
    num: "04",
    icon: Activity,
    title: "Track Your Health",
    subtitle: "Monitor Agni, Ojas & More",
    desc: "Your doctor logs your Ayurvedic health metrics after each consultation so you can watch your balance improve.",
  },
];

function ProcessSection() {
  return (
    <section
      className="py-28 px-6 relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #040f08 0%, #061510 100%)" }}
    >
      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(#14532d 1px, transparent 1px), linear-gradient(90deg, #14532d 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="max-w-6xl mx-auto relative">
        <div className="text-center mb-16">
          <p className="text-emerald-500 text-xs uppercase tracking-widest font-semibold mb-3">How It Works</p>
          <h2
            className="text-white mb-4"
            style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 700 }}
          >
            Your Path to Balance
          </h2>
          <p className="text-emerald-400/60 max-w-md mx-auto text-sm leading-relaxed">
            Four simple steps from registration to ongoing wellness — guided by ancient knowledge, delivered through modern technology.
          </p>
        </div>

        <div className="relative">
          {/* Connector line (desktop) */}
          <div className="hidden lg:block absolute top-14 left-[calc(12.5%+1.5rem)] right-[calc(12.5%+1.5rem)] h-px bg-gradient-to-r from-transparent via-emerald-800/60 to-transparent" />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="flex flex-col items-center text-center group">
                  {/* Step bubble */}
                  <div className="relative mb-6">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-900/50 group-hover:scale-110 transition-transform duration-300">
                      <Icon size={22} className="text-white" />
                    </div>
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#061510] border-2 border-emerald-500 text-emerald-400 text-[9px] font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>

                  <div
                    className="text-emerald-500/50 text-5xl font-bold mb-2 leading-none"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    {step.num}
                  </div>

                  <h3 className="text-white font-bold text-lg mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    {step.title}
                  </h3>
                  <p className="text-emerald-500 text-xs uppercase tracking-wider mb-3 font-medium">{step.subtitle}</p>
                  <p className="text-emerald-400/55 text-sm leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-[#030d07] border-t border-emerald-900/40 py-10 px-6 text-center">
      <div className="flex items-center justify-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
          <Leaf size={11} className="text-white" />
        </div>
        <span className="text-emerald-300 font-bold text-base" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          Digital Panchakarma
        </span>
      </div>
      <p className="text-emerald-800 text-xs">
        © {new Date().getFullYear()} Digital Panchakarma. Built with Supabase + React.
      </p>
      <p
        className="text-emerald-700/50 text-xs mt-2"
        style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}
      >
        स्वस्थस्य स्वास्थ्यरक्षणं — Preserve the health of the healthy.
      </p>
    </footer>
  );
}

// ─── PAGE ROOT ────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [authModal, setAuthModal] = useState(null); // null | 'patient'
  const [showDoctorLogin, setShowDoctorLogin] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [city, setCity] = useState("");
  const [authError, setAuthError] = useState("");
  const navigate = useNavigate();

  const handleAuthSubmit = async (mode, role) => {
    setAuthError("");

    if (!email || !password) {
      setAuthError("Please enter both email and password.");
      return;
    }

    if (mode === "register") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role,
            city,
          },
        },
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      setAuthModal(null);
      navigate("/dashboard");
      return;
    }

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (!authData?.user?.id) {
      setAuthError('Authentication succeeded but user data was not returned.');
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single();

    if (profileError) {
      setAuthError(profileError.message);
      return;
    }

    setAuthModal(null);

    if (profile?.role === 'doctor') {
      navigate('/doctor-dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  const handleDoctorLogin = async () => {
    setAuthError("");

    if (!email || !password) {
      setAuthError("Please enter both email and password.");
      return;
    }

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (!authData?.user?.id) {
      setAuthError('Authentication succeeded but user data was not returned.');
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single();

    if (profileError) {
      setAuthError(profileError.message);
      return;
    }

    setShowDoctorLogin(false);

    if (profile?.role === 'doctor') {
      navigate('/doctor-dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <>
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&display=swap"
        rel="stylesheet"
      />

      <div className="min-h-screen" style={{ backgroundColor: "#030d07", color: "white" }}>
        <Navbar onAuth={(role) => { if (role === "doctor") setShowDoctorLogin(true); else { setAuthMode("login"); setAuthModal(role); } }} />
        <Hero onAuth={(role) => { if (role === "doctor") setShowDoctorLogin(true); else { setAuthMode("login"); setAuthModal(role); } }} />
        <DoshaSection />
        <ProcessSection />
        <Footer />

        {authModal && (
          <AuthModal
            role={authModal}
            onClose={() => { setAuthError(""); setAuthModal(null); }}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            fullName={fullName}
            setFullName={setFullName}
            city={city}
            setCity={setCity}
            mode={authMode}
            setMode={setAuthMode}
            onSubmit={handleAuthSubmit}
            errorMessage={authError}
          />
        )}
        {showDoctorLogin && (
          <DoctorLoginModal
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            onClose={() => { setAuthError(""); setShowDoctorLogin(false); }}
            onSignIn={handleDoctorLogin}
            onCreateClinic={() => { setShowDoctorLogin(false); navigate('/doctor-signup'); }}
            errorMessage={authError}
          />
        )}
      </div>
    </>
  );
}
