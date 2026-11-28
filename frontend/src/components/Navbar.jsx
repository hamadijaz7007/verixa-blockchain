import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  Menu,
  X,
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
} from "lucide-react";
import { shortenAddress, getNetworkName } from "../blockchain/useCertiChain";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "issue", label: "Issue Certificate" },
  { id: "verify", label: "Verify Certificate" },
  { id: "admin", label: "Admin" },
  { id: "about", label: "About" },
];

export default function Navbar({
  activeTab,
  onNavigate,
  currentAccount,
  currentChainId,
  isConnected,
  isFuji,
  onConnectWallet,
  onSwitchToFuji,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (id) => {
    if (id === "about") {
      onNavigate("home", "about-section");
    } else {
      onNavigate(id);
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <div className="mx-auto max-w-7xl">
        <div className="glass-nav rounded-2xl px-4 py-3 shadow-glow transition-all">
          <div className="flex items-center justify-between gap-4">
            {/* Custom Shield + Checkmark + Blockchain Logo */}
            <button
              type="button"
              onClick={() => handleNavClick("home")}
              className="group flex items-center gap-3 text-left focus:outline-none"
            >
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#16C8FF]/40 bg-gradient-to-br from-[#16C8FF]/20 to-[#4778FF]/25 shadow-glow transition-transform duration-200 group-hover:scale-105">
                <svg
                  viewBox="0 0 32 32"
                  className="h-6 w-6"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M16 3L5 8.2V15.6C5 22.1 9.7 27.9 16 29.5C22.3 27.9 27 22.1 27 15.6V8.2L16 3Z"
                    stroke="#16C8FF"
                    strokeWidth="2"
                    fill="rgba(22, 200, 255, 0.1)"
                  />
                  <path
                    d="M11.5 16.2L14.5 19.2L21 12.7"
                    stroke="#8DEBFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="16" cy="3" r="1.8" fill="#8DEBFF" />
                  <circle cx="5" cy="8.2" r="1.5" fill="#4778FF" />
                  <circle cx="27" cy="8.2" r="1.5" fill="#4778FF" />
                </svg>
              </div>
              <div>
                <div className="font-display text-base font-bold tracking-[0.14em] text-[#F4F8FF]">
                  VERISYL
                </div>
                <div className="text-[10px] font-medium tracking-[0.18em] text-[#91A3BC]">
                  TRUST. VERIFY. PROVE.
                </div>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`relative px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? "text-[#F4F8FF]"
                        : "text-[#91A3BC] hover:text-[#F4F8FF]"
                    }`}
                    whileHover="hover"
                    animate={isActive ? "active" : "idle"}
                  >
                    {/* Animated underline for active state */}
                    <motion.span
                      layoutId="activeNavUnderline"
                      className="absolute bottom-0 left-1/2 h-[2px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#16C8FF] to-[#4778FF]"
                      variants={{
                        active: { width: "60%", opacity: 1 },
                        idle: { width: "0%", opacity: 0 },
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                    {/* Hover glow — no border, no box */}
                    <motion.span
                      className="absolute inset-0 rounded-lg"
                      variants={{
                        hover: { backgroundColor: "rgba(22,200,255,0.07)" },
                        idle: { backgroundColor: "rgba(22,200,255,0)" },
                        active: { backgroundColor: "rgba(22,200,255,0.05)" },
                      }}
                      transition={{ duration: 0.18 }}
                    />
                    <span className="relative z-10">{item.label}</span>
                  </motion.button>
                );
              })}
            </nav>

            {/* Right Wallet Controls */}
            <div className="hidden items-center gap-2.5 sm:flex">
              <motion.button
                whileHover={{ opacity: 0.85 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onConnectWallet}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#8DEBFF] transition-colors duration-200 hover:text-[#F4F8FF]"
              >
                <Wallet className="h-4 w-4 text-[#16C8FF]" />
                <span>
                  {isConnected ? shortenAddress(currentAccount) : "Connect Wallet"}
                </span>
              </motion.button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#16C8FF]/25 bg-[#101B30]/70 text-[#F4F8FF] lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden lg:hidden"
              >
                <div className="mt-3 flex flex-col gap-1 border-t border-[#16C8FF]/15 pt-3">
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                        activeTab === item.id
                          ? "bg-[#16C8FF]/15 text-[#8DEBFF]"
                          : "text-[#91A3BC] hover:bg-[#101B30]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onConnectWallet();
                      setMobileOpen(false);
                    }}
                    className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-[#16C8FF]/40 bg-[#16C8FF]/15 px-4 py-2.5 text-sm font-semibold text-[#F4F8FF]"
                  >
                    <Wallet className="h-4 w-4 text-[#16C8FF]" />
                    <span>
                      {isConnected ? shortenAddress(currentAccount) : "Connect Wallet"}
                    </span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Wrong Network Alert Bar */}
        <AnimatePresence>
          {isConnected && !isFuji && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FF5C78]/40 bg-[#FF5C78]/15 px-4 py-2.5 text-xs text-[#F4F8FF] backdrop-blur-md"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#FF5C78]" />
                <span>
                  MetaMask is on <strong>{getNetworkName(currentChainId)}</strong>. Switch
                  to <strong>Avalanche Fuji C-Chain (43113)</strong> to issue or revoke
                  certificates.
                </span>
              </div>
              <button
                type="button"
                onClick={onSwitchToFuji}
                className="flex items-center gap-1.5 rounded-lg bg-[#FF5C78] px-3 py-1.5 font-semibold text-white transition hover:brightness-110"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                <span>Switch to Avalanche Fuji</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

