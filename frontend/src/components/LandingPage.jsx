import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Database,
  SearchCheck,
  Lock,
  Eye,
  KeyRound,
  Network,
  FileBadge2,
} from "lucide-react";
import HeroWebGL from "./HeroWebGL";

const STEPS = [
  {
    num: "01",
    title: "ISSUE",
    desc: "Authorized administrators issue digital certificates.",
    icon: FileBadge2,
  },
  {
    num: "02",
    title: "RECORD",
    desc: "Certificate records are stored on Avalanche blockchain.",
    icon: Database,
  },
  {
    num: "03",
    title: "VERIFY",
    desc: "Anyone can verify certificate authenticity using a unique certificate ID.",
    icon: SearchCheck,
  },
];

const BENEFITS = [
  {
    title: "Tamper-Resistant Records",
    desc: "Once recorded on Avalanche Fuji, certificate data cannot be silently altered or forged.",
    icon: Lock,
  },
  {
    title: "Transparent Verification",
    desc: "Employers and institutions can independently inspect on-chain proof in seconds.",
    icon: Eye,
  },
  {
    title: "Secure Issuance",
    desc: "Smart contract ownership restricts certificate issuance and revocation to the authorized wallet.",
    icon: KeyRound,
  },
  {
    title: "Decentralized Infrastructure",
    desc: "Public blockchain availability eliminates single-point-of-failure verification bottlenecks.",
    icon: Network,
  },
];

const TRUST_CAPABILITIES = [
  "SECURE CERTIFICATE RECORDS",
  "DECENTRALIZED VERIFICATION",
  "AVALANCHE FUJI TESTNET",
];

export default function LandingPage({ onNavigate }) {
  return (
    <div className="space-y-24 pb-8">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-8 lg:pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#16C8FF]/35 bg-[#101B30]/90 px-4 py-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#8DEBFF] shadow-glow">
              <span className="h-2 w-2 rounded-full bg-[#16C8FF]" />
              POWERED BY AVALANCHE BLOCKCHAIN
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight text-[#F4F8FF] sm:text-5xl lg:text-6xl">
              TRUST IS BUILT.
              <br />
              <span className="bg-gradient-to-r from-[#16C8FF] via-[#8DEBFF] to-[#4778FF] bg-clip-text text-transparent">
                PROOF IS ON-CHAIN.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#91A3BC] sm:text-lg">
              Verify digital certificates with confidence. CertiChain uses Avalanche
              blockchain technology to make certificate verification transparent,
              reliable, and tamper-resistant.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => onNavigate("verify")}
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#16C8FF] to-[#4778FF] px-6 py-3.5 font-display text-sm font-bold tracking-wider text-[#050914] shadow-glow-strong transition hover:brightness-110"
              >
                <span>VERIFY CERTIFICATE</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => onNavigate("issue")}
                className="inline-flex items-center gap-2.5 rounded-xl border border-[#16C8FF]/40 bg-[#101B30]/80 px-6 py-3.5 font-display text-sm font-bold tracking-wider text-[#F4F8FF] backdrop-blur-md transition hover:border-[#8DEBFF] hover:bg-[#101B30]"
              >
                <ShieldCheck className="h-4 w-4 text-[#16C8FF]" />
                <span>ISSUE CERTIFICATE</span>
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <HeroWebGL />
          </motion.div>
        </div>

        {/* TRUST INDICATORS */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="mt-8 grid gap-4 sm:grid-cols-3"
        >
          {TRUST_CAPABILITIES.map((label) => (
            <div
              key={label}
              className="glass-panel flex items-center justify-center gap-3 rounded-2xl px-5 py-4 text-center"
            >
              <span className="h-2 w-2 rounded-full bg-[#16C8FF] shadow-glow" />
              <span className="font-display text-xs font-semibold tracking-[0.18em] text-[#8DEBFF]">
                {label}
              </span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <span className="font-display text-xs font-semibold uppercase tracking-[0.24em] text-[#16C8FF]">
            Protocol Workflow
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#F4F8FF] sm:text-4xl">
            How CertiChain Works
          </h2>
        </motion.div>

        <div className="relative grid gap-8 md:grid-cols-3">
          {/* Desktop horizontal connecting line */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-[2px] origin-left bg-gradient-to-r from-[#16C8FF]/20 via-[#16C8FF]/70 to-[#4778FF]/40 md:block"
          />

          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: idx * 0.14 }}
                whileHover={{ y: -4 }}
                className="glass-panel relative rounded-2xl p-7 shadow-glow"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#16C8FF]/40 bg-[#0A1224] font-display text-sm font-bold text-[#8DEBFF] shadow-glow">
                    {step.num}
                  </div>
                  <Icon className="h-6 w-6 text-[#16C8FF]" />
                </div>
                <h3 className="font-display text-lg font-bold tracking-wider text-[#F4F8FF]">
                  {step.num} &ndash; {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#91A3BC]">
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* WHY CERTICHAIN (ABOUT) */}
      <section id="about-section" className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <span className="font-display text-xs font-semibold uppercase tracking-[0.24em] text-[#16C8FF]">
            Why CertiChain
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#F4F8FF] sm:text-4xl">
            Built for Verifiable Digital Trust
          </h2>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                className="glass-panel rounded-2xl p-6 transition hover:border-[#16C8FF]/40"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#4778FF]/40 bg-[#4778FF]/15 text-[#8DEBFF]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#F4F8FF]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#91A3BC]">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* BOTTOM CALL TO ACTION */}
      <section className="mx-auto max-w-5xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="glass-panel relative overflow-hidden rounded-3xl border border-[#16C8FF]/30 p-10 text-center shadow-glow-strong sm:p-14"
        >
          <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-[#16C8FF]/15 blur-[80px]" />
          <h2 className="relative font-display text-2xl font-bold tracking-tight text-[#F4F8FF] sm:text-4xl">
            YOUR ACHIEVEMENT DESERVES PROOF.
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm text-[#91A3BC] sm:text-base">
            Verify your certificate in seconds with blockchain-powered transparency.
          </p>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => onNavigate("verify")}
            className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#16C8FF] to-[#4778FF] px-7 py-3.5 font-display text-sm font-bold tracking-wider text-[#050914] shadow-glow"
          >
            <span>VERIFY A CERTIFICATE</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </motion.div>
      </section>
    </div>
  );
}

