const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateVerification", function () {
  let contract;
  let owner;
  let unauthorizedUser;

  const SAMPLE_CERT = {
    id: "CERT-2026-001",
    studentName: "Alice Johnson",
    courseName: "Blockchain Fundamentals & Smart Contracts",
    issuingOrganization: "National University of Technology",
  };

  beforeEach(async function () {
    [owner, unauthorizedUser] = await ethers.getSigners();
    const CertificateVerification = await ethers.getContractFactory(
      "CertificateVerification"
    );
    contract = await CertificateVerification.deploy();
    await contract.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the deployer as the contract owner", async function () {
      expect(await contract.owner()).to.equal(owner.address);
    });
  });

  describe("Certificate Issuance", function () {
    it("1. Should issue a certificate successfully and emit CertificateIssued event", async function () {
      const tx = await contract.issueCertificate(
        SAMPLE_CERT.id,
        SAMPLE_CERT.studentName,
        SAMPLE_CERT.courseName,
        SAMPLE_CERT.issuingOrganization
      );
      const receipt = await tx.wait();
      const block = await ethers.provider.getBlock(receipt.blockNumber);

      await expect(tx)
        .to.emit(contract, "CertificateIssued")
        .withArgs(
          SAMPLE_CERT.id,
          SAMPLE_CERT.studentName,
          SAMPLE_CERT.courseName,
          SAMPLE_CERT.issuingOrganization,
          block.timestamp,
          owner.address
        );
    });

    it("4. Should reject duplicate certificate IDs", async function () {
      await contract.issueCertificate(
        SAMPLE_CERT.id,
        SAMPLE_CERT.studentName,
        SAMPLE_CERT.courseName,
        SAMPLE_CERT.issuingOrganization
      );

      await expect(
        contract.issueCertificate(
          SAMPLE_CERT.id,
          "Bob Smith",
          "Another Course",
          "Another University"
        )
      ).to.be.revertedWith("Certificate ID already exists");
    });

    it("5. Should reject unauthorized certificate issuance from non-owner", async function () {
      await expect(
        contract
          .connect(unauthorizedUser)
          .issueCertificate(
            SAMPLE_CERT.id,
            SAMPLE_CERT.studentName,
            SAMPLE_CERT.courseName,
            SAMPLE_CERT.issuingOrganization
          )
      ).to.be.revertedWith("Access denied: caller is not the contract owner");
    });

    it("Should reject empty input fields", async function () {
      await expect(
        contract.issueCertificate(
          "",
          SAMPLE_CERT.studentName,
          SAMPLE_CERT.courseName,
          SAMPLE_CERT.issuingOrganization
        )
      ).to.be.revertedWith("Certificate ID cannot be empty");

      await expect(
        contract.issueCertificate(
          SAMPLE_CERT.id,
          "",
          SAMPLE_CERT.courseName,
          SAMPLE_CERT.issuingOrganization
        )
      ).to.be.revertedWith("Student name cannot be empty");

      await expect(
        contract.issueCertificate(
          SAMPLE_CERT.id,
          SAMPLE_CERT.studentName,
          "",
          SAMPLE_CERT.issuingOrganization
        )
      ).to.be.revertedWith("Course name cannot be empty");

      await expect(
        contract.issueCertificate(
          SAMPLE_CERT.id,
          SAMPLE_CERT.studentName,
          SAMPLE_CERT.courseName,
          ""
        )
      ).to.be.revertedWith("Issuing organization cannot be empty");
    });
  });

  describe("Certificate Retrieval & Verification", function () {
    beforeEach(async function () {
      await contract.issueCertificate(
        SAMPLE_CERT.id,
        SAMPLE_CERT.studentName,
        SAMPLE_CERT.courseName,
        SAMPLE_CERT.issuingOrganization
      );
    });

    it("2. Should retrieve stored certificate information via getCertificate()", async function () {
      const [
        certificateId,
        studentName,
        courseName,
        issuingOrganization,
        issueDate,
        issuer,
        isValid,
      ] = await contract.getCertificate(SAMPLE_CERT.id);

      expect(certificateId).to.equal(SAMPLE_CERT.id);
      expect(studentName).to.equal(SAMPLE_CERT.studentName);
      expect(courseName).to.equal(SAMPLE_CERT.courseName);
      expect(issuingOrganization).to.equal(SAMPLE_CERT.issuingOrganization);
      expect(issueDate).to.be.gt(0);
      expect(issuer).to.equal(owner.address);
      expect(isValid).to.equal(true);
    });

    it("3. Should verify a valid certificate successfully via verifyCertificate()", async function () {
      // Also verify using a non-owner account to confirm public access
      const [
        exists,
        isValid,
        studentName,
        courseName,
        issuingOrganization,
        issueDate,
        issuer,
      ] = await contract
        .connect(unauthorizedUser)
        .verifyCertificate(SAMPLE_CERT.id);

      expect(exists).to.equal(true);
      expect(isValid).to.equal(true);
      expect(studentName).to.equal(SAMPLE_CERT.studentName);
      expect(courseName).to.equal(SAMPLE_CERT.courseName);
      expect(issuingOrganization).to.equal(SAMPLE_CERT.issuingOrganization);
      expect(issueDate).to.be.gt(0);
      expect(issuer).to.equal(owner.address);
    });

    it("Should report exists=false for a nonexistent certificate", async function () {
      const [exists, isValid] = await contract.verifyCertificate("CERT-UNKNOWN");
      expect(exists).to.equal(false);
      expect(isValid).to.equal(false);

      await expect(
        contract.getCertificate("CERT-UNKNOWN")
      ).to.be.revertedWith("Certificate does not exist");
    });
  });

  describe("Certificate Revocation", function () {
    beforeEach(async function () {
      await contract.issueCertificate(
        SAMPLE_CERT.id,
        SAMPLE_CERT.studentName,
        SAMPLE_CERT.courseName,
        SAMPLE_CERT.issuingOrganization
      );
    });

    it("6. Should allow owner to revoke a certificate and emit CertificateRevoked event", async function () {
      const tx = await contract.revokeCertificate(SAMPLE_CERT.id);
      const receipt = await tx.wait();
      const block = await ethers.provider.getBlock(receipt.blockNumber);

      await expect(tx)
        .to.emit(contract, "CertificateRevoked")
        .withArgs(SAMPLE_CERT.id, owner.address, block.timestamp);
    });

    it("7. Should return isValid=false when verifying a revoked certificate", async function () {
      await contract.revokeCertificate(SAMPLE_CERT.id);

      const [
        exists,
        isValid,
        studentName,
        courseName,
        issuingOrganization,
        issueDate,
        issuer,
      ] = await contract.verifyCertificate(SAMPLE_CERT.id);

      expect(exists).to.equal(true);
      expect(isValid).to.equal(false);
      expect(studentName).to.equal(SAMPLE_CERT.studentName);
      expect(courseName).to.equal(SAMPLE_CERT.courseName);
      expect(issuingOrganization).to.equal(SAMPLE_CERT.issuingOrganization);
      expect(issueDate).to.be.gt(0);
      expect(issuer).to.equal(owner.address);
    });

    it("Should reject revocation by non-owner or for nonexistent/already revoked certificates", async function () {
      await expect(
        contract.connect(unauthorizedUser).revokeCertificate(SAMPLE_CERT.id)
      ).to.be.revertedWith("Access denied: caller is not the contract owner");

      await expect(
        contract.revokeCertificate("CERT-DOES-NOT-EXIST")
      ).to.be.revertedWith("Certificate does not exist");

      await contract.revokeCertificate(SAMPLE_CERT.id);
      await expect(
        contract.revokeCertificate(SAMPLE_CERT.id)
      ).to.be.revertedWith("Certificate is already revoked");
    });
  });
});

