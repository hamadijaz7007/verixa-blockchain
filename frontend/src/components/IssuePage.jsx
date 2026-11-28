import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FilePlus2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Award,
} from "lucide-react";
import {
  extractReadableError,
  shortenAddress,
} from "../blockchain/useCertiChain";

export default function IssuePage({
  isConnected,
  isFuji,
  isOwner,
  contractOwner,
  currentAccount,
  issueCertificateOnChain,
}) {
  const [form, setForm] = useState({
    studentName: "",
    certificateId: "",
    courseName: "",
    issuingOrganization: "",
  });

  const [status, setStatus] = useState("idle"); // idle | signing | pending | success | error
  const [txHash, setTxHash] = useState("");
  const [explorerTxUrl, setExplorerTxUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedCert, setConfirmedCert] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setTxHash("");
    setExplorerTxUrl("");

    if (
      !form.studentName.trim() ||
      !form.certificateId.trim() ||
      !form.courseName.trim() ||
      !form.issuingOrganization.trim()
    ) {
      setStatus("error");
      setErrorMsg(
        "All fields (Student Name, Certificate ID, Course Name, Issuing Organization) are required."
      );
      return;
    }

    try {
      setStatus("signing");
      const snapshot = { ...form };
      const res = await issueCertificateOnChain(snapshot, (submittedHash) => {
        setTxHash(submittedHash);
        setStatus("pending");
      });

      setTxHash(res.txHash);
      setExplorerTxUrl(res.explorerTxUrl);
      setConfirmedCert({
        ...snapshot,
        blockNumber: res.blockNumber,
        confirmedAt: new Date().toLocaleString(),
      });
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMsg(extractReadableError(err));
    }
  };

  const previewData = confirmedCert || form;
  const isConfirmedPreview = Boolean(confirmedCert);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-10"
      >
        <span className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#16C8FF]">
          Admin Issuance Portal
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-4xl">
          CERTIFICATE ISSUANCE
        </h1>
        <p className="mt-2 text-sm text-[#91A3BC] sm:text-base">
          Create a permanent and verifiable digital certificate.
        </p>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: FORM */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="glass-panel rounded-3xl p-6 shadow-glow sm:p-8 lg:col-span-6"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <FilePlus2 className="h-5 w-5 text-[#16C8FF]" />
              <h2 className="font-display text-lg font-bold text-[#F4F8FF]">
                Certificate Details
              </h2>
            </div>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                !isConnected
                  ? "border-white/15 bg-white/5 text-[#91A3BC]"
                  : isOwner
                  ? "border-[#20DDA0]/40 bg-[#20DDA0]/15 text-[#20DDA0]"
                  : "border-[#FF5C78]/40 bg-[#FF5C78]/15 text-[#FF5C78]"
              }`}
            >
              {!isConnected
                ? "Connect Wallet"
                : isOwner
                ? "Authorized Owner"
                : "Not Contract Owner"}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="Student Name"
              placeholder="e.g., Alice Johnson"
              value={form.studentName}
              onChange={handleChange("studentName")}
            />
            <FormField
              label="Certificate ID"
              placeholder="e.g., CERT-2026-101"
              value={form.certificateId}
              onChange={handleChange("certificateId")}
            />
            <FormField
              label="Course Name"
              placeholder="e.g., Blockchain & Smart Contract Engineering"
              value={form.courseName}
              onChange={handleChange("courseName")}
            />
            <FormField
              label="Issuing Organization"
              placeholder="e.g., Department of Computer Science"
              value={form.issuingOrganization}
              onChange={handleChange("issuingOrganization")}
            />

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              disabled={status === "signing" || status === "pending"}
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#16C8FF] to-[#4778FF] px-6 py-3.5 font-display text-sm font-bold tracking-wider text-[#050914] shadow-glow transition disabled:opacity-60"
            >
              {status === "signing" || status === "pending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {status === "signing"
                      ? "WAITING FOR METAMASK..."
                      : "CONFIRMING ON AVALANCHE FUJI..."}
                  </span>
                </>
              ) : (
                <span>ISSUE CERTIFICATE</span>
              )}
            </motion.button>
          </form>

          {/* Transaction Status Box */}
          {status === "pending" && txHash && (
            <div className="mt-5 rounded-2xl border border-[#16C8FF]/35 bg-[#16C8FF]/10 p-4 text-xs text-[#F4F8FF]">
              <div className="font-semibold text-[#8DEBFF]">
                Transaction Submitted — Waiting for confirmation...
              </div>
              <div className="mt-1 break-all text-[#91A3BC]">Tx: {txHash}</div>
            </div>
          )}

          {status === "success" && (
            <div className="mt-5 rounded-2xl border border-[#20DDA0]/45 bg-[#20DDA0]/10 p-4 text-xs text-[#F4F8FF]">
              <div className="flex items-center gap-2 font-semibold text-[#20DDA0]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Certificate Issued On-Chain!</span>
              </div>
              <div className="mt-1.5 break-all text-[#91A3BC]">
                Tx Hash: <span className="text-[#F4F8FF]">{txHash}</span>
              </div>
              {explorerTxUrl && (
                <a
                  href={explorerTxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#16C8FF] hover:text-[#8DEBFF]"
                >
                  <span>View on Avalanche Fuji Explorer</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}

          {status === "error" && errorMsg && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#FF5C78]/45 bg-[#FF5C78]/10 p-4 text-xs text-[#FF5C78]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-[#91A3BC]">
            <span>
              Connected:{" "}
              <strong className="text-[#F4F8FF]">
                {isConnected ? shortenAddress(currentAccount) : "Disconnected"}
              </strong>
            </span>
            <span>
              Contract Owner:{" "}
              <strong className="text-[#F4F8FF]">
                {contractOwner ? shortenAddress(contractOwner) : "N/A"}
              </strong>
            </span>
            <span>
              Network:{" "}
              <strong className={isFuji ? "text-[#20DDA0]" : "text-[#FF5C78]"}>
                {isFuji ? "Avalanche Fuji" : "Switch to Fuji"}
              </strong>
            </span>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: LIVE DIGITAL CERTIFICATE PREVIEW */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6"
        >
          <div
            className={`certificate-pattern glass-panel relative overflow-hidden rounded-3xl border p-7 sm:p-9 ${
              isConfirmedPreview
                ? "border-[#20DDA0]/55 shadow-glow-success"
                : "border-[#16C8FF]/30 shadow-glow"
            }`}
          >
            {/* Preview vs Confirmed Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
              <div className="flex items-center gap-2.5">
                <Award className="h-6 w-6 text-[#16C8FF]" />
                <div>
                  <div className="font-display text-sm font-bold tracking-[0.18em] text-[#F4F8FF]">
                    CERTICHAIN
                  </div>
                  <div className="text-[10px] tracking-[0.16em] text-[#91A3BC]">
                    DIGITAL CREDENTIAL
                  </div>
                </div>
              </div>

              <span
                className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  isConfirmedPreview
                    ? "border-[#20DDA0]/45 bg-[#20DDA0]/15 text-[#20DDA0]"
                    : "border-[#16C8FF]/40 bg-[#16C8FF]/15 text-[#8DEBFF]"
                }`}
              >
                {isConfirmedPreview
                  ? "Confirmed On-Chain"
                  : "Live Preview (Not Yet On-Chain)"}
              </span>
            </div>

            <div className="py-8 text-center">
              <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#91A3BC]">
                Certificate of Completion
              </div>
              <div className="mt-2 text-xs text-[#91A3BC]">
                This is to certify that
              </div>

              <div className="mt-3 font-display text-2xl font-bold text-[#F4F8FF] sm:text-3xl">
                {previewData.studentName.trim() || "Student Full Name"}
              </div>

              <div className="mt-3 text-xs text-[#91A3BC]">
                has successfully completed the course
              </div>

              <div className="mt-2 font-display text-lg font-semibold text-[#8DEBFF] sm:text-xl">
                {previewData.courseName.trim() || "Course or Program Name"}
              </div>

              <div className="mt-4 text-xs text-[#91A3BC]">
                Issued by{" "}
                <strong className="text-[#F4F8FF]">
                  {previewData.issuingOrganization.trim() || "Issuing Organization"}
                </strong>
              </div>
            </div>

            <div className="grid gap-3 border-t border-white/10 pt-5 text-xs sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#050914]/70 p-3">
                <span className="block text-[10px] uppercase tracking-wider text-[#91A3BC]">
                  Certificate ID
                </span>
                <span className="mt-1 block font-semibold text-[#F4F8FF]">
                  {previewData.certificateId.trim() || "CERT-XXXX-XXX"}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#050914]/70 p-3">
                <span className="block text-[10px] uppercase tracking-wider text-[#91A3BC]">
                  Issue Date
                </span>
                <span className="mt-1 block font-semibold text-[#F4F8FF]">
                  {isConfirmedPreview
                    ? confirmedCert.confirmedAt
                    : "Pending On-Chain Timestamp"}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] text-[#91A3BC]">
              <span className="inline-flex items-center gap-1.5 text-[#8DEBFF]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16C8FF]" />
                Avalanche Fuji Verification Badge
              </span>
              {isConfirmedPreview && (
                <span>Block #{confirmedCert.blockNumber}</span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FormField({ label, placeholder, value, onChange }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#91A3BC]">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#16C8FF]/20 bg-[#050914]/85 px-4 py-3 text-sm text-[#F4F8FF] placeholder-[#91A3BC]/50 transition focus:border-[#16C8FF] focus:outline-none focus:ring-2 focus:ring-[#16C8FF]/25"
      />
    </div>
  );
}

