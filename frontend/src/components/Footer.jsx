import React from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { FUJI_CONFIG, shortenAddress } from "../blockchain/useCertiChain";

export default function Footer({ contractAddress, onNavigate }) {
  const explorerUrl = contractAddress
    ? `${FUJI_CONFIG.explorerUrl}/address/${contractAddress}`
    : FUJI_CONFIG.explorerUrl;

  return (
    <footer className="mt-24 border-t border-[#16C8FF]/15 bg-[#050914]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#16C8FF]" />
              <span className="font-display text-lg font-bold tracking-[0.14em] text-[#F4F8FF]">
                CERTICHAIN
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#91A3BC]">
              A decentralized certificate verification platform powered by Avalanche
              blockchain. Tamper-resistant records, instant public proof.
            </p>
          </div>

          <div>
            <h4 className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#8DEBFF]">
              Navigation
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-[#91A3BC]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("home")}
                  className="transition hover:text-[#16C8FF]"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("verify")}
                  className="transition hover:text-[#16C8FF]"
                >
                  Verify Certificate
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("issue")}
                  className="transition hover:text-[#16C8FF]"
                >
                  Issue Certificate
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("admin")}
                  className="transition hover:text-[#16C8FF]"
                >
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#8DEBFF]">
              Blockchain Network
            </h4>
            <div className="mt-3 space-y-2.5 text-sm text-[#91A3BC]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#16C8FF]/25 bg-[#101B30] px-3 py-1 text-xs font-medium text-[#8DEBFF]">
                <span className="h-2 w-2 rounded-full bg-[#20DDA0]" />
                Avalanche Fuji Testnet (Chain ID: 43113)
              </div>
              {contractAddress && (
                <div>
                  <a
                    href={explorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16C8FF] hover:text-[#8DEBFF]"
                  >
                    <span>Contract: {shortenAddress(contractAddress)}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#16C8FF]/10 pt-6 text-xs text-[#91A3BC]">
          <span>&copy; {new Date().getFullYear()} CERTICHAIN. Trust. Verify. Prove.</span>
          <span>Powered by Avalanche Fuji C-Chain</span>
        </div>
      </div>
    </footer>
  );
}

