import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Search,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import {
  FUJI_CONFIG,
  extractReadableError,
  formatTimestamp,
} from "../blockchain/useCertiChain";

export default function VerifyPage({ verifyCertificateOnChain }) {
  const [certificateId, setCertificateId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!certificateId.trim()) {
      setError("Please enter a Certificate ID to verify.");
      return;
    }

    try {
      setLoading(true);
      const data = await verifyCertificateOnChain(certificateId);
      setResult(data);
    } catch (err) {
      setError(extractReadableError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCertificateId("");
    setResult(null);
    setError("");
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="text-center"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#16C8FF]/40 bg-[#101B30] shadow-glow">
          <ShieldCheck className="h-7 w-7 text-[#16C8FF]" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-4xl">
          VERIFY YOUR CERTIFICATE
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#91A3BC] sm:text-base">
          Enter your unique certificate ID to verify its authenticity on the
          blockchain.
        </p>
      </motion.div>

      {/* Centered Glassmorphism Verification Box */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="glass-panel mt-8 rounded-3xl border border-[#16C8FF]/30 p-6 shadow-glow sm:p-8"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#91A3BC]">
            Public Read-Only Verification (No Wallet Required)
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#20DDA0]/30 bg-[#20DDA0]/10 px-3 py-1 text-[11px] font-semibold text-[#20DDA0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#20DDA0]" />
            Avalanche Fuji RPC Connected
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#91A3BC]" />
            <input
              type="text"
              value={certificateId}
              onChange={(e) => setCertificateId(e.target.value)}
              placeholder="Enter Certificate ID"
              className="w-full rounded-xl border border-[#16C8FF]/25 bg-[#050914]/90 py-3.5 pl-12 pr-4 text-sm text-[#F4F8FF] placeholder-[#91A3BC]/60 transition focus:border-[#16C8FF] focus:outline-none focus:ring-2 focus:ring-[#16C8FF]/25"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16C8FF] to-[#4778FF] px-6 py-3.5 font-display text-sm font-bold tracking-wider text-[#050914] shadow-glow transition disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>VERIFYING...</span>
              </>
            ) : (
              <span>VERIFY ON BLOCKCHAIN</span>
            )}
          </motion.button>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-[#FF5C78]/40 bg-[#FF5C78]/10 px-4 py-3 text-sm text-[#FF5C78]">
            {error}
          </div>
        )}
      </motion.div>

      {/* Verification Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={`${result.certificateId}-${result.exists}-${result.isValid}`}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="mt-8"
          >
            {/* NOT FOUND STATE */}
            {!result.exists && (
              <div className="glass-panel rounded-3xl border border-[#FF5C78]/45 p-8 text-center shadow-glow-error">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF5C78]/15 text-[#FF5C78]">
                  <XCircle className="h-8 w-8" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold tracking-wider text-[#FF5C78]">
                  CERTIFICATE NOT FOUND
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#91A3BC]">
                  No certificate matching ID{" "}
                  <strong className="text-[#F4F8FF]">{result.certificateId}</strong>{" "}
                  was found on the Avalanche Fuji smart contract. Please verify the
                  ID and try again.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#FF5C78]/40 bg-[#FF5C78]/15 px-5 py-2.5 text-sm font-semibold text-[#F4F8FF] transition hover:bg-[#FF5C78]/25"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Try Again</span>
                </button>
              </div>
            )}

            {/* VERIFIED OR REVOKED CERTIFICATE LAYOUT */}
            {result.exists && (
              <div
                className={`certificate-pattern glass-panel rounded-3xl border p-7 sm:p-10 ${
                  result.isValid
                    ? "border-[#20DDA0]/55 shadow-glow-success"
                    : "border-[#FF5C78]/55 shadow-glow-error"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
                  <div className="flex items-center gap-3.5">
                    {result.isValid ? (
                      <motion.div
                        initial={{ scale: 0.5, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 280, damping: 18 }}
                        className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#20DDA0]/15 text-[#20DDA0] shadow-glow-success"
                      >
                        <CheckCircle2 className="h-7 w-7" />
                      </motion.div>
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF5C78]/15 text-[#FF5C78]">
                        <AlertTriangle className="h-7 w-7" />
                      </div>
                    )}
                    <div>
                      <h2
                        className={`font-display text-xl font-bold tracking-wider sm:text-2xl ${
                          result.isValid ? "text-[#20DDA0]" : "text-[#FF5C78]"
                        }`}
                      >
                        {result.isValid
                          ? "CERTIFICATE VERIFIED"
                          : "CERTIFICATE REVOKED"}
                      </h2>
                      <p className="text-xs text-[#91A3BC]">
                        {result.isValid
                          ? "Authentic record confirmed on Avalanche Fuji C-Chain."
                          : "This certificate was revoked by the issuing authority and is no longer valid."}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
                      result.isValid
                        ? "border-[#20DDA0]/40 bg-[#20DDA0]/15 text-[#20DDA0]"
                        : "border-[#FF5C78]/40 bg-[#FF5C78]/15 text-[#FF5C78]"
                    }`}
                  >
                    {result.isValid ? "Valid" : "Revoked"}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <DetailTile label="Student Name" value={result.studentName} />
                  <DetailTile label="Certificate ID" value={result.certificateId} />
                  <DetailTile label="Course Name" value={result.courseName} />
                  <DetailTile
                    label="Issuing Organization"
                    value={result.issuingOrganization}
                  />
                  <DetailTile
                    label="Issue Date"
                    value={formatTimestamp(result.issueDate)}
                  />
                  <div className="rounded-2xl border border-white/10 bg-[#050914]/70 p-4">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#91A3BC]">
                      Issuer Wallet Address
                    </span>
                    <a
                      href={`${FUJI_CONFIG.explorerUrl}/address/${result.issuer}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-[#16C8FF] hover:text-[#8DEBFF]"
                    >
                      <span>{result.issuer}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function DetailTile({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#050914]/70 p-4">
      <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#91A3BC]">
        {label}
      </span>
      <span className="mt-1.5 block break-words text-sm font-semibold text-[#F4F8FF]">
        {value}
      </span>
    </div>
  );
}

