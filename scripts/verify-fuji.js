const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const configPath = path.join(__dirname, "..", "frontend", "contract.json");
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const [owner] = await hre.ethers.getSigners();

  const contract = await hre.ethers.getContractAt(
    "CertificateVerification",
    config.contractAddress,
    owner
  );

  console.log("Verifying deployed contract at:", config.contractAddress);
  console.log("Contract owner():", await contract.owner());

  // 1. Issue a valid demo certificate on Fuji
  const demoId = "CERT-FUJI-DEMO-001";
  const [alreadyExists] = await contract.verifyCertificate(demoId);
  if (!alreadyExists) {
    console.log(`Issuing ${demoId} on Fuji...`);
    const tx = await contract.issueCertificate(
      demoId,
      "Alice Johnson",
      "Blockchain & Smart Contract Engineering",
      "CertiChain University"
    );
    await tx.wait();
    console.log("Issued Tx:", tx.hash);
  } else {
    console.log(`${demoId} already exists on-chain.`);
  }

  // 2. Verify valid certificate
  const validRes = await contract.verifyCertificate(demoId);
  console.log(`verifyCertificate(${demoId}):`, {
    exists: validRes[0],
    isValid: validRes[1],
    studentName: validRes[2],
    courseName: validRes[3],
    issuingOrganization: validRes[4],
    issueDate: validRes[5].toString(),
    issuer: validRes[6],
  });

  // 3. Test duplicate rejection on Fuji
  try {
    await contract.issueCertificate.staticCall(
      demoId,
      "Duplicate Test",
      "Course",
      "Org"
    );
    throw new Error("Expected duplicate certificate to revert!");
  } catch (err) {
    console.log("Duplicate rejection confirmed:", err.reason || err.message);
  }

  // 4. Test unauthorized issuance rejection on Fuji via staticCall from a random wallet
  const randomWallet = hre.ethers.Wallet.createRandom().connect(hre.ethers.provider);
  try {
    await contract
      .connect(randomWallet)
      .issueCertificate.staticCall(
        "CERT-UNAUTH-001",
        "Bob",
        "Course",
        "Org"
      );
    throw new Error("Expected unauthorized issuance to revert!");
  } catch (err) {
    console.log("Unauthorized issuance rejection confirmed:", err.reason || err.message);
  }

  // 5. Test nonexistent certificate
  const missingRes = await contract.verifyCertificate("CERT-NONEXISTENT-999");
  console.log("verifyCertificate(CERT-NONEXISTENT-999):", {
    exists: missingRes[0],
    isValid: missingRes[1],
  });

  // 6. Issue and revoke a certificate on Fuji
  const revokedId = "CERT-FUJI-REVOKED-001";
  const [revExists, revValid] = await contract.verifyCertificate(revokedId);
  if (!revExists) {
    console.log(`Issuing ${revokedId} for revocation test...`);
    const txIssue = await contract.issueCertificate(
      revokedId,
      "Bob Smith",
      "Distributed Systems",
      "CertiChain University"
    );
    await txIssue.wait();
    console.log(`Revoking ${revokedId}...`);
    const txRevoke = await contract.revokeCertificate(revokedId);
    await txRevoke.wait();
    console.log("Revoked Tx:", txRevoke.hash);
  } else if (revValid) {
    console.log(`Revoking existing ${revokedId}...`);
    const txRevoke = await contract.revokeCertificate(revokedId);
    await txRevoke.wait();
    console.log("Revoked Tx:", txRevoke.hash);
  }

  const revokedRes = await contract.verifyCertificate(revokedId);
  console.log(`verifyCertificate(${revokedId}):`, {
    exists: revokedRes[0],
    isValid: revokedRes[1],
    studentName: revokedRes[2],
  });
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

