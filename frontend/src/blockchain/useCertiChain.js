import { useCallback, useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import contractData from "../../contract.json";

export const FUJI_CONFIG = {
  chainIdNumber: 43113,
  chainIdHex: "0xA869",
  chainName: "Avalanche Fuji C-Chain",
  rpcUrl: "https://api.avax-test.network/ext/bc/C/rpc",
  fallbackRpcUrl: "https://avalanche-fuji-c-chain-rpc.publicnode.com",
  currencySymbol: "AVAX",
  currencyDecimals: 18,
  explorerUrl: "https://subnets-test.avax.network/c-chain",
};

export function shortenAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatTimestamp(unixSeconds) {
  const num = Number(unixSeconds);
  if (!num) return "N/A";
  return new Date(num * 1000).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getNetworkName(chainId) {
  if (chainId === FUJI_CONFIG.chainIdNumber) return "Avalanche Fuji";
  if (chainId === 43114) return "Avalanche Mainnet";
  if (chainId === 1) return "Ethereum Mainnet";
  if (chainId === 11155111) return "Sepolia Testnet";
  if (chainId === 31337) return "Hardhat Local";
  return chainId ? `Chain ID ${chainId}` : "Not Connected";
}

export function extractReadableError(err) {
  if (!err) return "Unexpected blockchain error.";
  if (err.code === "ACTION_REJECTED" || err.code === 4001) {
    return "Transaction rejected by user in MetaMask.";
  }
  if (err.reason) return err.reason;

  const nestedMsg =
    err?.info?.error?.data?.message ||
    err?.info?.error?.message ||
    err?.error?.data?.message ||
    err?.error?.message ||
    err?.data?.message;

  if (nestedMsg) return nestedMsg;
  if (err.shortMessage && err.shortMessage !== "could not coalesce error") {
    return err.shortMessage;
  }
  return err.message || "Unexpected blockchain error.";
}

function createFujiReadProvider(url = FUJI_CONFIG.rpcUrl) {
  return new ethers.JsonRpcProvider(url, FUJI_CONFIG.chainIdNumber, {
    staticNetwork: true,
  });
}

/**
 * Preserves the exact CertiChain Ethers.js + MetaMask + Avalanche Fuji integration.
 * Uses the deployed contract address & ABI from frontend/contract.json without modifying backend logic.
 */
export function useCertiChain() {
  const contractAddress = contractData?.contractAddress || null;
  const contractAbi = contractData?.abi || null;
  const deployTxHash = contractData?.transactionHash || null;

  const [contractOwner, setContractOwner] = useState(contractData?.owner || null);
  const [currentAccount, setCurrentAccount] = useState(null);
  const [currentChainId, setCurrentChainId] = useState(null);
  const [signer, setSigner] = useState(null);
  const [walletError, setWalletError] = useState("");
  const [recentSessionTxs, setRecentSessionTxs] = useState([]);

  const readProvider = useMemo(() => createFujiReadProvider(FUJI_CONFIG.rpcUrl), []);
  const fallbackProvider = useMemo(
    () => createFujiReadProvider(FUJI_CONFIG.fallbackRpcUrl),
    []
  );

  // Sync live owner() from Fuji (falls back to fallback RPC or contract.json owner)
  useEffect(() => {
    let active = true;
    async function fetchOwner() {
      if (!contractAddress || !contractAbi) return;
      try {
        const readContract = new ethers.Contract(contractAddress, contractAbi, readProvider);
        const onChainOwner = await readContract.owner();
        if (active) setContractOwner(onChainOwner);
      } catch {
        try {
          const fbContract = new ethers.Contract(
            contractAddress,
            contractAbi,
            fallbackProvider
          );
          const onChainOwner = await fbContract.owner();
          if (active) setContractOwner(onChainOwner);
        } catch {
          if (active && contractData?.owner) {
            setContractOwner(contractData.owner);
          }
        }
      }
    }
    fetchOwner();
    return () => {
      active = false;
    };
  }, [contractAddress, contractAbi, readProvider, fallbackProvider]);

  const syncWalletState = useCallback(async () => {
    if (!window.ethereum) {
      setCurrentAccount(null);
      setCurrentChainId(null);
      setSigner(null);
      return;
    }

    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      const chainHex = await window.ethereum.request({ method: "eth_chainId" });
      setCurrentChainId(parseInt(chainHex, 16));

      if (accounts && accounts.length > 0) {
        setCurrentAccount(ethers.getAddress(accounts[0]));
        const nextSigner = await browserProvider.getSigner();
        setSigner(nextSigner);
      } else {
        setCurrentAccount(null);
        setSigner(null);
      }
    } catch (err) {
      console.error("Failed to sync MetaMask state:", err);
    }
  }, []);

  useEffect(() => {
    syncWalletState();
    if (!window.ethereum) return;

    const handleAccountsChanged = () => syncWalletState();
    const handleChainChanged = () => syncWalletState();

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [syncWalletState]);

  const connectWallet = useCallback(async () => {
    setWalletError("");
    if (!window.ethereum) {
      const msg =
        "MetaMask was not detected. Please install MetaMask to connect your wallet.";
      setWalletError(msg);
      throw new Error(msg);
    }
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" });
      await syncWalletState();
    } catch (err) {
      const msg =
        err.code === 4001
          ? "Wallet connection was rejected in MetaMask."
          : `Could not connect wallet: ${err.message}`;
      setWalletError(msg);
      throw new Error(msg);
    }
  }, [syncWalletState]);

  const switchToFujiNetwork = useCallback(async () => {
    setWalletError("");
    if (!window.ethereum) {
      const msg = "MetaMask is required to switch networks.";
      setWalletError(msg);
      throw new Error(msg);
    }
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: FUJI_CONFIG.chainIdHex }],
      });
      await syncWalletState();
    } catch (switchError) {
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: FUJI_CONFIG.chainIdHex,
              chainName: FUJI_CONFIG.chainName,
              nativeCurrency: {
                name: "Avalanche",
                symbol: FUJI_CONFIG.currencySymbol,
                decimals: FUJI_CONFIG.currencyDecimals,
              },
              rpcUrls: [FUJI_CONFIG.rpcUrl],
              blockExplorerUrls: [FUJI_CONFIG.explorerUrl],
            },
          ],
        });
        await syncWalletState();
      } else {
        const msg = `Failed to switch network: ${switchError.message}`;
        setWalletError(msg);
        throw new Error(msg);
      }
    }
  }, [syncWalletState]);

  const isConnected = Boolean(currentAccount);
  const isFuji = currentChainId === FUJI_CONFIG.chainIdNumber;
  const isOwner = Boolean(
    isConnected &&
      contractOwner &&
      currentAccount.toLowerCase() === contractOwner.toLowerCase()
  );
  const isContractReady = Boolean(contractAddress && Array.isArray(contractAbi));

  const validateAdminPreconditions = useCallback(() => {
    if (!isContractReady) {
      throw new Error(
        "Smart contract is not deployed yet. Deploy the contract to Avalanche Fuji first."
      );
    }
    if (!window.ethereum || !currentAccount || !signer) {
      throw new Error("Please connect your MetaMask wallet first.");
    }
    if (!isFuji) {
      throw new Error(
        "Please switch MetaMask to the Avalanche Fuji C-Chain (Chain ID 43113)."
      );
    }
    if (contractOwner && !isOwner) {
      throw new Error(
        `Unauthorized wallet. Only the contract owner (${shortenAddress(
          contractOwner
        )}) can perform this action.`
      );
    }
  }, [isContractReady, currentAccount, signer, isFuji, contractOwner, isOwner]);

  // Read-only verification (works without connecting MetaMask)
  const verifyCertificateOnChain = useCallback(
    async (certificateId) => {
      if (!isContractReady) {
        throw new Error("Smart contract configuration is not available.");
      }
      const trimmedId = certificateId.trim();
      if (!trimmedId) {
        throw new Error("Please enter a Certificate ID to verify.");
      }

      let result;
      try {
        const readContract = new ethers.Contract(
          contractAddress,
          contractAbi,
          readProvider
        );
        result = await readContract.verifyCertificate(trimmedId);
      } catch {
        const fbContract = new ethers.Contract(
          contractAddress,
          contractAbi,
          fallbackProvider
        );
        result = await fbContract.verifyCertificate(trimmedId);
      }

      const [
        exists,
        isValid,
        studentName,
        courseName,
        issuingOrganization,
        issueDate,
        issuer,
      ] = result;

      return {
        certificateId: trimmedId,
        exists,
        isValid,
        studentName,
        courseName,
        issuingOrganization,
        issueDate: Number(issueDate),
        issuer,
      };
    },
    [isContractReady, contractAddress, contractAbi, readProvider, fallbackProvider]
  );

  // Admin: issueCertificate()
  const issueCertificateOnChain = useCallback(
    async ({ certificateId, studentName, courseName, issuingOrganization }, onSubmitted) => {
      validateAdminPreconditions();

      const contract = new ethers.Contract(contractAddress, contractAbi, signer);
      const tx = await contract.issueCertificate(
        certificateId.trim(),
        studentName.trim(),
        courseName.trim(),
        issuingOrganization.trim()
      );

      if (onSubmitted) {
        onSubmitted(tx.hash);
      }

      const receipt = await tx.wait();
      const record = {
        type: "Issued",
        certificateId: certificateId.trim(),
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        timestamp: new Date().toLocaleTimeString(),
      };
      setRecentSessionTxs((prev) => [record, ...prev].slice(0, 5));

      return {
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        explorerTxUrl: `${FUJI_CONFIG.explorerUrl}/tx/${tx.hash}`,
      };
    },
    [validateAdminPreconditions, contractAddress, contractAbi, signer]
  );

  // Admin: revokeCertificate()
  const revokeCertificateOnChain = useCallback(
    async (certificateId, onSubmitted) => {
      validateAdminPreconditions();

      const contract = new ethers.Contract(contractAddress, contractAbi, signer);
      const tx = await contract.revokeCertificate(certificateId.trim());

      if (onSubmitted) {
        onSubmitted(tx.hash);
      }

      const receipt = await tx.wait();
      const record = {
        type: "Revoked",
        certificateId: certificateId.trim(),
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        timestamp: new Date().toLocaleTimeString(),
      };
      setRecentSessionTxs((prev) => [record, ...prev].slice(0, 5));

      return {
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        explorerTxUrl: `${FUJI_CONFIG.explorerUrl}/tx/${tx.hash}`,
      };
    },
    [validateAdminPreconditions, contractAddress, contractAbi, signer]
  );

  return {
    contractAddress,
    contractOwner,
    deployTxHash,
    currentAccount,
    currentChainId,
    isConnected,
    isFuji,
    isOwner,
    isContractReady,
    walletError,
    recentSessionTxs,
    connectWallet,
    switchToFujiNetwork,
    verifyCertificateOnChain,
    issueCertificateOnChain,
    revokeCertificateOnChain,
  };
}

