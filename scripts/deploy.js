const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const network = await hre.ethers.provider.getNetwork();

  console.log("==========================================");
  console.log("Deploying CertiChain CertificateVerification");
  console.log("==========================================");
  console.log("Network Name   :", hre.network.name);
  console.log("Chain ID       :", network.chainId.toString());
  console.log("Deployer Wallet:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Wallet Balance :", hre.ethers.formatEther(balance), "AVAX");

  const CertificateVerification = await hre.ethers.getContractFactory(
    "CertificateVerification"
  );
  const contract = await CertificateVerification.deploy();

  const deployTx = contract.deploymentTransaction();
  console.log("Deploy Tx Hash :", deployTx ? deployTx.hash : "N/A");
  console.log("Waiting for confirmation...");

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("Contract Deployed At:", contractAddress);
  if (network.chainId === 43113n) {
    console.log(
      "Fuji Explorer Link  :",
      `https://subnets-test.avax.network/c-chain/address/${contractAddress}`
    );
    if (deployTx) {
      console.log(
        "Transaction Link    :",
        `https://subnets-test.avax.network/c-chain/tx/${deployTx.hash}`
      );
    }
  }

  // Export contract address and ABI for the frontend
  const artifact = await hre.artifacts.readArtifact("CertificateVerification");
  const frontendConfigPath = path.join(
    __dirname,
    "..",
    "frontend",
    "contract.json"
  );

  const contractData = {
    contractAddress,
    transactionHash: deployTx ? deployTx.hash : null,
    network: hre.network.name,
    chainId: Number(network.chainId),
    explorerBaseUrl: "https://subnets-test.avax.network/c-chain",
    owner: deployer.address,
    deployedAt: new Date().toISOString(),
    abi: artifact.abi,
  };

  fs.mkdirSync(path.dirname(frontendConfigPath), { recursive: true });
  fs.writeFileSync(
    frontendConfigPath,
    JSON.stringify(contractData, null, 2),
    "utf8"
  );

  // Also write a JS config file so the frontend works even without fetch()
  const frontendJsConfigPath = path.join(
    __dirname,
    "..",
    "frontend",
    "contract-config.js"
  );
  fs.writeFileSync(
    frontendJsConfigPath,
    `window.CERTICHAIN_CONTRACT = ${JSON.stringify(contractData, null, 2)};\n`,
    "utf8"
  );

  console.log("Saved ABI & address to:", frontendConfigPath);
  console.log("==========================================");
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});

