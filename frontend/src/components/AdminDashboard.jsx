import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  Network,
  ShieldAlert,
  FilePlus2,
  SearchCheck,
  ExternalLink,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRightLeft,
} from "lucide-react";
import {
  FUJI_CONFIG,
  extractReadableError,
  getNetworkName,
  shortenAddress,
} from "../blockchain/useCertiChain";

export default function AdminDashboard({
  contractAddress,
  contractOwner,
  currentAccount,
  currentChainId,
  isConnected,
  isFuji,
  isOwner,
  recentSessionTxs,
  onConnectWallet,
  onSwitchToFuji,
  onNavigate,
  revokeCertificateOnChain,
}) {
  const [revokeId, setRevokeId] = useState("");
  const [revokeStatus, setRevokeStatus] = useState("idle");
  const [revokeTxHash, setRevokeTxHash] = useState("");
  const [revokeExplorerUrl, setRevokeExplorerUrl] = useState("");
  const [revokeError, setRevokeError] = useState("");

  const handleRevoke = async (e) => {
    e.preventDefault();
    setRevokeError("");
    setRevokeTxHash("");
    setRevokeExplorerUrl("");

    if (!revokeId.trim()) {
      setRevokeStatus("error");
      setRevokeError("Please enter a Certificate ID to revoke.");
      return;
    }

    try {
      setRevokeStatus("signing");
      const res = await revokeCertificateOnChain(revokeId, (hash) => {
        setRevokeTxHash(hash);
        setRevokeStatus("pending");
      });
      setRevokeTxHash(res.txHash);
      setRevokeExplorerUrl(res.explorerTxUrl);
      setRevokeStatus("success");
      setRevokeId("");
    } catch (err) {
      setRevokeStatus("error");
      setRevokeError(extractReadableError(err));
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-8 flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <span className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#16C8FF]">
            Administration
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-4xl">
            ADMIN DASHBOARD
          </h1>
          <p className="mt-2 text-sm text-[#91A3BC]">
            Manage wallet connection, Avalanche Fuji status, and on-chain certificate
            actions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate("issue")}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#16C8FF] to-[#4778FF] px-4 py-2.5 font-display text-xs font-bold tracking-wider text-[#050914] shadow-glow"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>ISSUE CERTIFICATE</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("verify")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#16C8FF]/35 bg-[#101B30] px-4 py-2.5 font-display text-xs font-bold tracking-wider text-[#F4F8FF]"
          >
            <SearchCheck className="h-4 w-4 text-[#16C8FF]" />
            <span>VERIFY CERTIFICATE</span>
          </button>
        </div>
      </motion.div>

      {/* Status Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#91A3BC]">
              Wallet Status
            </span>
            <Wallet className="h-5 w-5 text-[#16C8FF]" />
          </div>
          <div className="mt-3 font-display text-lg font-bold text-[#F4F8FF]">
            {isConnected ? shortenAddress(currentAccount) : "Not Connected"}
          </div>
          <div className="mt-2 text-xs text-[#91A3BC]">
            {isConnected
              ? isOwner
                ? "Authorized Contract Owner"
                : "Connected (Non-Owner Account)"
              : "Connect MetaMask to perform admin actions."}
          </div>
          {!isConnected && (
            <button
              type="button"
              onClick={onConnectWallet}
              className="mt-4 rounded-xl bg-[#16C8FF]/20 px-3.5 py-2 text-xs font-semibold text-[#8DEBFF] transition hover:bg-[#16C8FF]/30"
            >
              Connect MetaMask
            </button>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#91A3BC]">
              Network Indicator
            </span>
            <Network className="h-5 w-5 text-[#16C8FF]" />
          </div>
          <div className="mt-3 font-display text-lg font-bold text-[#F4F8FF]">
            {isConnected ? getNetworkName(currentChainId) : "Fuji Read-Only"}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                !isConnected || isFuji ? "bg-[#20DDA0]" : "bg-[#FF5C78]"
              }`}
            />
            <span className="text-[#91A3BC]">
              Target: Avalanche Fuji (Chain ID 43113)
            </span>
          </div>
          {isConnected && !isFuji && (
            <button
              type="button"
              onClick={onSwitchToFuji}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#FF5C78] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span>Switch to Fuji</span>
            </button>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#91A3BC]">
              Smart Contract
            </span>
            <ExternalLink className="h-4 w-4 text-[#16C8FF]" />
          </div>
          <div className="mt-3 font-display text-lg font-bold text-[#F4F8FF]">
            {contractAddress ? shortenAddress(contractAddress) : "Not Loaded"}
          </div>
          <div className="mt-2 text-xs text-[#91A3BC]">
            Owner: {contractOwner ? shortenAddress(contractOwner) : "N/A"}
          </div>
          {contractAddress && (
            <a
              href={`${FUJI_CONFIG.explorerUrl}/address/${contractAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#16C8FF] hover:text-[#8DEBFF]"
            >
              <span>Inspect on Fuji Explorer</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Management & Session Transactions */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Revoke Certificate Card */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-5 w-5 text-[#FF5C78]" />
              <h2 className="font-display text-lg font-bold text-[#F4F8FF]">
                Revoke Certificate
              </h2>
            </div>
            <span className="rounded-full border border-[#FF5C78]/35 bg-[#FF5C78]/10 px-3 py-1 text-[11px] font-semibold text-[#FF5C78]">
              Owner Only
            </span>
          </div>

          <p className="mt-4 text-sm text-[#91A3BC]">
            Permanently mark an existing on-chain certificate as revoked. Subsequent
            verifications will display <strong className="text-[#F4F8FF]">CERTIFICATE REVOKED</strong>.
          </p>

          <form onSubmit={handleRevoke} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#91A3BC]">
                Certificate ID
              </label>
              <input
                type="text"
                value={revokeId}
                onChange={(e) => setRevokeId(e.target.value)}
                placeholder="e.g., CERT-2026-101"
                className="w-full rounded-xl border border-[#FF5C78]/25 bg-[#050914]/85 px-4 py-3 text-sm text-[#F4F8FF] placeholder-[#91A3BC]/50 transition focus:border-[#FF5C78] focus:outline-none focus:ring-2 focus:ring-[#FF5C78]/25"
              />
            </div>

            <button
              type="submit"
              disabled={revokeStatus === "signing" || revokeStatus === "pending"}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5C78] px-5 py-3 font-display text-sm font-bold tracking-wider text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {revokeStatus === "signing" || revokeStatus === "pending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {revokeStatus === "signing"
                      ? "WAITING FOR METAMASK..."
                      : "CONFIRMING REVOCATION..."}
                  </span>
                </>
              ) : (
                <span>REVOKE CERTIFICATE</span>
              )}
            </button>
          </form>

          {revokeStatus === "pending" && revokeTxHash && (
            <div className="mt-4 rounded-xl border border-[#16C8FF]/35 bg-[#16C8FF]/10 p-3.5 text-xs text-[#8DEBFF]">
              Revocation submitted: {revokeTxHash}
            </div>
          )}

          {revokeStatus === "success" && (
            <div className="mt-4 rounded-xl border border-[#20DDA0]/45 bg-[#20DDA0]/10 p-4 text-xs text-[#F4F8FF]">
              <div className="flex items-center gap-2 font-semibold text-[#20DDA0]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Certificate Revoked On-Chain</span>
              </div>
              {revokeExplorerUrl && (
                <a
                  href={revokeExplorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#16C8FF] hover:text-[#8DEBFF]"
                >
                  <span>View Tx on Fuji Explorer</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}

          {revokeStatus === "error" && revokeError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#FF5C78]/45 bg-[#FF5C78]/10 p-3.5 text-xs text-[#FF5C78]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{revokeError}</span>
            </div>
          )}
        </div>

        {/* Real Session Transactions (No fabricated data) */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-6">
          <h2 className="border-b border-white/10 pb-4 font-display text-lg font-bold text-[#F4F8FF]">
            Recent Session Transactions
          </h2>

          {recentSessionTxs.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-[#050914]/50 p-6 text-center text-sm text-[#91A3BC]">
              No transactions have been submitted in this browser session yet.
              Confirmed issuances and revocations will appear here with real Fuji
              transaction hashes.
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {recentSessionTxs.map((tx) => (
                <div
                  key={tx.txHash}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#050914]/70 p-4 text-xs"
                >
                  <div>
                    <span
                      className={`font-bold ${
                        tx.type === "Issued" ? "text-[#20DDA0]" : "text-[#FF5C78]"
                      }`}
                    >
                      {tx.type}
                    </span>{" "}
                    &middot;{" "}
                    <strong className="text-[#F4F8FF]">{tx.certificateId}</strong>
                    <div className="mt-1 text-[#91A3BC]">
                      Block #{tx.blockNumber} &middot; {tx.timestamp}
                    </div>
                  </div>
                  <a
                    href={`${FUJI_CONFIG.explorerUrl}/tx/${tx.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#16C8FF] hover:text-[#8DEBFF]"
                  >
                    <span>Explorer</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

