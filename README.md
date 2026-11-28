# CertiChain – Blockchain-Based Certificate Verification System

CertiChain is a beginner-friendly, decentralized web application built on the **Avalanche Fuji C-Chain Testnet**. It enables an authorized institution (the smart contract owner) to issue and revoke digital certificates on-chain, while allowing anyone (employers, universities, or students) to verify a certificate's authenticity instantly—without needing a crypto wallet.

---

## Project Objectives

- Prevent fake or forged academic and course certificates.
- Store tamper-proof certificate records permanently on the Avalanche Fuji blockchain.
- Provide a clean, simple web interface to **issue**, **revoke**, and **verify** certificates.
- Allow public, gas-free, wallet-free verification directly from the blockchain.

---

## Technologies Used

- **Smart Contract Language:** Solidity (`^0.8.26`)
- **Smart Contract Framework:** Hardhat (`^2.30.0`) + Hardhat Toolbox
- **Blockchain Network:** Avalanche Fuji C-Chain Testnet (Chain ID: `43113`)
- **Wallet Integration:** MetaMask
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Blockchain Library:** Ethers.js (`v6`)

---

## Main Features

1. **Owner-Restricted Certificate Issuance:** Only the wallet that deployed the smart contract can issue new certificates.
2. **Duplicate & Empty Input Protection:** Prevents blank fields and duplicate Certificate IDs.
3. **Immutable On-Chain Records:** Stores Certificate ID, Student Name, Course Name, Issuing Organization, Issue Date, Issuer Wallet Address, and Validity Status.
4. **Certificate Revocation:** Allows the contract owner to revoke an existing certificate if needed.
5. **Public Wallet-Free Verification:** Anyone can verify a Certificate ID via the public Avalanche Fuji RPC endpoint and see whether it is **CERTIFICATE VERIFIED**, **CERTIFICATE REVOKED**, or **CERTIFICATE NOT FOUND**.
6. **Automatic Network Detection:** Prompts the user to switch to or add Avalanche Fuji C-Chain if MetaMask is on a different network.

---

## How Blockchain Is Used & System Workflow

1. **Deployment:** The administrator deploys `CertificateVerification.sol` to Avalanche Fuji. The deployer's wallet becomes the contract `owner`.
2. **Issuing a Certificate:** The administrator connects MetaMask, fills out the certificate form, and signs the `issueCertificate()` transaction. Avalanche Fuji validates and permanently stores the certificate data and emits a `CertificateIssued` event.
3. **Verifying a Certificate:** Any user enters a Certificate ID on the Verify page. The frontend uses Ethers.js with a read-only Fuji RPC provider to call `verifyCertificate()` on the smart contract and displays the authentic on-chain record.
4. **Revoking a Certificate:** If a certificate is invalidated, the owner calls `revokeCertificate()`, setting `isValid` to `false` on-chain. Subsequent verifications immediately display **CERTIFICATE REVOKED**.

---

## Folder Structure

```text
Block chain/
├── contracts/
│   └── CertificateVerification.sol   # Solidity smart contract
├── scripts/
│   └── deploy.js                     # Hardhat deployment & ABI export script
├── test/
│   └── CertificateVerification.test.js # Automated smart contract tests
├── frontend/
│   ├── index.html                    # Web UI markup
│   ├── style.css                     # White & dark-blue responsive styling
│   ├── app.js                        # MetaMask & Ethers.js blockchain logic
│   └── contract.json                 # Deployed contract address & ABI (auto-generated)
├── artifacts/                        # Compiled contract artifacts (auto-generated)
├── hardhat.config.js                 # Hardhat & Avalanche Fuji configuration
├── package.json                      # Project dependencies & scripts
├── .env.example                      # Environment variable template
├── .gitignore                        # Git ignore rules (protects .env)
└── README.md                         # Project documentation
```

---

## Installation Instructions

1. **Install Node.js (LTS)** from [nodejs.org](https://nodejs.org/) if not already installed.
2. **Install project dependencies** in the project root folder:
   ```bash
   npm install
   ```
   *(On Windows PowerShell, if `npm` script execution is disabled, use `npm.cmd install` and `npx.cmd`.)*

---

## Environment Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
2. Open `.env` and fill in your Avalanche Fuji RPC URL and dedicated testnet MetaMask private key:
   ```env
   FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
   PRIVATE_KEY=your_testnet_wallet_private_key_here
   ```
   > **Security Warning:** Never commit `.env` to GitHub, never share your private key or seed phrase, and never use a wallet holding real mainnet funds.

---

## Smart Contract Compilation & Testing

Compile the Solidity contract:
```bash
npx hardhat compile
```

Run the automated test suite:
```bash
npx hardhat test
```

---

## Avalanche Fuji Deployment Instructions

1. **Install MetaMask** from [metamask.io](https://metamask.io/) and create/select a testnet account.
2. **Add Avalanche Fuji C-Chain** in MetaMask (or click **Switch to Avalanche Fuji** in the CertiChain web app):
   - **Network Name:** Avalanche Fuji C-Chain
   - **RPC URL:** `https://api.avax-test.network/ext/bc/C/rpc`
   - **Chain ID:** `43113`
   - **Currency Symbol:** `AVAX`
   - **Block Explorer:** `https://subnets-test.avax.network/c-chain`
3. **Get Free Test AVAX:** Visit the official Avalanche Faucet at [core.app/tools/testnet-faucet](https://core.app/tools/testnet-faucet/?subnet=c&token=c) (select **Fuji (C-Chain)**) and request test AVAX for your MetaMask address.
4. **Deploy the Smart Contract:**
   ```bash
   npx hardhat run scripts/deploy.js --network fuji
   ```
   The deploy script will deploy the contract, print the contract address and transaction hash, and automatically save the address and ABI to `frontend/contract.json`.

---

## Running the Frontend Locally

Start a simple local static server from the project root:

```bash
python -m http.server 8080 --directory frontend
```
Then open your browser at:
```text
http://localhost:8080
```

---

## How to Use the Application

1. **Verify Without a Wallet:** Go to **Verify Certificate**, enter a Certificate ID, and click **Verify Certificate**.
2. **Connect Wallet (Admin):** Click **Connect Wallet** in the top bar and approve MetaMask. If on another network, click **Switch to Avalanche Fuji**.
3. **Issue Certificate:** Open **Issue Certificate**, enter Student Name, Certificate ID, Course Name, and Issuing Organization, then click **Issue Certificate** and confirm the transaction in MetaMask.
4. **Revoke Certificate:** In the **Revoke Certificate** panel, enter an existing Certificate ID and confirm in MetaMask.

---

## Deployed Contract & Explorer Links (Avalanche Fuji)

- **Network:** Avalanche Fuji C-Chain (Chain ID `43113`)
- **Contract Address:** `0x12fcEc3C30DD10C6752fD4eafA9A2528c6bBc73E`
- **Deployment Transaction:** `0xe04af05b048ebc81f62a5643c48f6a9ef22fcdd62648009f700a8fedb8eb0c4a`
- **Contract Explorer Link:** https://subnets-test.avax.network/c-chain/address/0x12fcEc3C30DD10C6752fD4eafA9A2528c6bBc73E
- **Deployment Tx Link:** https://subnets-test.avax.network/c-chain/tx/0xe04af05b048ebc81f62a5643c48f6a9ef22fcdd62648009f700a8fedb8eb0c4a

