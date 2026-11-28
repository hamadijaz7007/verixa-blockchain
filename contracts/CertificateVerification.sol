// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/**
 * @title CertificateVerification
 * @dev Simple, beginner-friendly smart contract for issuing, verifying,
 *      and revoking digital academic or course certificates on Avalanche Fuji.
 */
contract CertificateVerification {
    // Wallet address of the administrator who deployed the contract
    address public owner;

    // Structure representing a single digital certificate
    struct Certificate {
        string certificateId;
        string studentName;
        string courseName;
        string issuingOrganization;
        uint256 issueDate;
        address issuer;
        bool isValid;
        bool exists;
    }

    // Mapping from a unique Certificate ID string to its Certificate details
    mapping(string => Certificate) private certificates;

    // Event emitted whenever a new certificate is issued
    event CertificateIssued(
        string certificateId,
        string studentName,
        string courseName,
        string issuingOrganization,
        uint256 issueDate,
        address indexed issuer
    );

    // Event emitted whenever an existing certificate is revoked
    event CertificateRevoked(
        string certificateId,
        address indexed revokedBy,
        uint256 revokedAt
    );

    // Restricts certain administrative functions to the contract owner only
    modifier onlyOwner() {
        require(msg.sender == owner, "Access denied: caller is not the contract owner");
        _;
    }

    /**
     * @dev Sets the deployer wallet as the contract owner.
     */
    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Issues a new certificate and records it permanently on the blockchain.
     * @param _certificateId Unique identifier for the certificate (e.g., "CERT-2026-001")
     * @param _studentName Full name of the recipient student
     * @param _courseName Name of the completed course or program
     * @param _issuingOrganization Name of the university or organization issuing the certificate
     */
    function issueCertificate(
        string memory _certificateId,
        string memory _studentName,
        string memory _courseName,
        string memory _issuingOrganization
    ) external onlyOwner {
        require(bytes(_certificateId).length > 0, "Certificate ID cannot be empty");
        require(bytes(_studentName).length > 0, "Student name cannot be empty");
        require(bytes(_courseName).length > 0, "Course name cannot be empty");
        require(bytes(_issuingOrganization).length > 0, "Issuing organization cannot be empty");
        require(!certificates[_certificateId].exists, "Certificate ID already exists");

        uint256 currentTimestamp = block.timestamp;

        certificates[_certificateId] = Certificate({
            certificateId: _certificateId,
            studentName: _studentName,
            courseName: _courseName,
            issuingOrganization: _issuingOrganization,
            issueDate: currentTimestamp,
            issuer: msg.sender,
            isValid: true,
            exists: true
        });

        emit CertificateIssued(
            _certificateId,
            _studentName,
            _courseName,
            _issuingOrganization,
            currentTimestamp,
            msg.sender
        );
    }

    /**
     * @dev Verifies whether a certificate exists and is currently valid.
     *      Anyone can call this read-only function without paying gas.
     * @param _certificateId Unique identifier of the certificate to verify
     * @return exists True if the certificate exists on-chain
     * @return isValid True if the certificate exists and has not been revoked
     * @return studentName Name of the student
     * @return courseName Name of the course
     * @return issuingOrganization Name of the issuing organization
     * @return issueDate Unix timestamp when the certificate was issued
     * @return issuer Wallet address that issued the certificate
     */
    function verifyCertificate(string memory _certificateId)
        external
        view
        returns (
            bool exists,
            bool isValid,
            string memory studentName,
            string memory courseName,
            string memory issuingOrganization,
            uint256 issueDate,
            address issuer
        )
    {
        Certificate memory cert = certificates[_certificateId];
        if (!cert.exists) {
            return (false, false, "", "", "", 0, address(0));
        }

        return (
            true,
            cert.isValid,
            cert.studentName,
            cert.courseName,
            cert.issuingOrganization,
            cert.issueDate,
            cert.issuer
        );
    }

    /**
     * @dev Retrieves full stored details of an existing certificate.
     * @param _certificateId Unique identifier of the certificate
     */
    function getCertificate(string memory _certificateId)
        external
        view
        returns (
            string memory certificateId,
            string memory studentName,
            string memory courseName,
            string memory issuingOrganization,
            uint256 issueDate,
            address issuer,
            bool isValid
        )
    {
        require(certificates[_certificateId].exists, "Certificate does not exist");
        Certificate memory cert = certificates[_certificateId];

        return (
            cert.certificateId,
            cert.studentName,
            cert.courseName,
            cert.issuingOrganization,
            cert.issueDate,
            cert.issuer,
            cert.isValid
        );
    }

    /**
     * @dev Revokes an existing certificate by setting its validity status to false.
     *      Only the contract owner can revoke certificates.
     * @param _certificateId Unique identifier of the certificate to revoke
     */
    function revokeCertificate(string memory _certificateId) external onlyOwner {
        require(bytes(_certificateId).length > 0, "Certificate ID cannot be empty");
        require(certificates[_certificateId].exists, "Certificate does not exist");
        require(certificates[_certificateId].isValid, "Certificate is already revoked");

        certificates[_certificateId].isValid = false;

        emit CertificateRevoked(_certificateId, msg.sender, block.timestamp);
    }
}

