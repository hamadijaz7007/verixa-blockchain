import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/Navbar";
import LandingPage from "./components/LandingPage";
import VerifyPage from "./components/VerifyPage";
import IssuePage from "./components/IssuePage";
import AdminDashboard from "./components/AdminDashboard";
import Footer from "./components/Footer";
import { useCertiChain } from "./blockchain/useCertiChain";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [globalError, setGlobalError] = useState("");
  const chain = useCertiChain();

  const handleNavigate = (tab, anchorId = null) => {
    setActiveTab(tab);
    if (anchorId) {
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleConnectWallet = async () => {
    setGlobalError("");
    try {
      await chain.connectWallet();
    } catch (err) {
      setGlobalError(err.message);
    }
  };

  const handleSwitchToFuji = async () => {
    setGlobalError("");
    try {
      await chain.switchToFujiNetwork();
    } catch (err) {
      setGlobalError(err.message);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#050914] text-[#F4F8FF]">
      {/* Subtle Background Grid & Ambient Radial Glow */}
      <div className="bg-cyber-grid pointer-events-none fixed inset-0 z-0" />
      <div className="pointer-events-none fixed -left-40 -top-40 z-0 h-96 w-96 rounded-full bg-[#16C8FF]/10 blur-[120px]" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 z-0 h-96 w-96 rounded-full bg-[#4778FF]/10 blur-[120px]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeTab={activeTab}
          onNavigate={handleNavigate}
          currentAccount={chain.currentAccount}
          currentChainId={chain.currentChainId}
          isConnected={chain.isConnected}
          isFuji={chain.isFuji}
          onConnectWallet={handleConnectWallet}
          onSwitchToFuji={handleSwitchToFuji}
        />

        {globalError && (
          <div className="mx-auto mt-3 w-full max-w-7xl px-4">
            <div className="flex items-center justify-between rounded-xl border border-[#FF5C78]/40 bg-[#FF5C78]/15 px-4 py-3 text-xs text-[#FF5C78]">
              <span>{globalError}</span>
              <button
                type="button"
                onClick={() => setGlobalError("")}
                className="font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {activeTab === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <LandingPage onNavigate={handleNavigate} />
              </motion.div>
            )}

            {activeTab === "verify" && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <VerifyPage
                  verifyCertificateOnChain={chain.verifyCertificateOnChain}
                />
              </motion.div>
            )}

            {activeTab === "issue" && (
              <motion.div
                key="issue"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <IssuePage
                  isConnected={chain.isConnected}
                  isFuji={chain.isFuji}
                  isOwner={chain.isOwner}
                  contractOwner={chain.contractOwner}
                  currentAccount={chain.currentAccount}
                  issueCertificateOnChain={chain.issueCertificateOnChain}
                />
              </motion.div>
            )}

            {activeTab === "admin" && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <AdminDashboard
                  contractAddress={chain.contractAddress}
                  contractOwner={chain.contractOwner}
                  currentAccount={chain.currentAccount}
                  currentChainId={chain.currentChainId}
                  isConnected={chain.isConnected}
                  isFuji={chain.isFuji}
                  isOwner={chain.isOwner}
                  recentSessionTxs={chain.recentSessionTxs}
                  onConnectWallet={handleConnectWallet}
                  onSwitchToFuji={handleSwitchToFuji}
                  onNavigate={handleNavigate}
                  revokeCertificateOnChain={chain.revokeCertificateOnChain}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer
          contractAddress={chain.contractAddress}
          onNavigate={handleNavigate}
        />
      </div>
    </div>
  );
}

