// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title CertificateRegistry
/// @notice On-chain registry for issuing and verifying student certificates.
///         Rich metadata lives off-chain on IPFS; only its hash is stored here.
contract CertificateRegistry {
    /// @notice Address allowed to issue and revoke certificates.
    address public admin;

    struct Certificate {
        string studentName;
        string course;
        string ipfsHash;   // reference to off-chain metadata (IPFS CID)
        uint256 issuedAt;
        bool valid;
    }

    /// @notice certificateId => Certificate data
    mapping(bytes32 => Certificate) private certificates;

    event CertificateIssued(bytes32 indexed certificateId, string studentName, string ipfsHash);
    event CertificateRevoked(bytes32 indexed certificateId);
    event AdminTransferred(address indexed previousAdmin, address indexed newAdmin);

    error NotAdmin();
    error AlreadyIssued();
    error NotFound();
    error ZeroAddress();

    modifier onlyAdmin() {
        if (msg.sender != admin) revert NotAdmin();
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /// @notice Issue a new certificate. Only the admin can call this.
    /// @param certificateId A unique id (e.g. keccak256 of student+course+timestamp).
    function issueCertificate(
        bytes32 certificateId,
        string calldata studentName,
        string calldata course,
        string calldata ipfsHash
    ) external onlyAdmin {
        if (certificates[certificateId].valid) revert AlreadyIssued();

        certificates[certificateId] = Certificate({
            studentName: studentName,
            course: course,
            ipfsHash: ipfsHash,
            issuedAt: block.timestamp,
            valid: true
        });

        emit CertificateIssued(certificateId, studentName, ipfsHash);
    }

    /// @notice Revoke a certificate issued by mistake. Only admin.
    function revokeCertificate(bytes32 certificateId) external onlyAdmin {
        if (!certificates[certificateId].valid) revert NotFound();
        certificates[certificateId].valid = false;
        emit CertificateRevoked(certificateId);
    }

    /// @notice Verify a certificate. Anyone can call this for free (view).
    /// @return valid Whether the certificate exists and is currently valid.
    function verifyCertificate(bytes32 certificateId)
        external
        view
        returns (bool valid, string memory studentName, string memory course, string memory ipfsHash, uint256 issuedAt)
    {
        Certificate memory cert = certificates[certificateId];
        return (cert.valid, cert.studentName, cert.course, cert.ipfsHash, cert.issuedAt);
    }

    /// @notice Transfer admin rights. Only current admin, no zero address.
    function transferAdmin(address newAdmin) external onlyAdmin {
        if (newAdmin == address(0)) revert ZeroAddress();
        emit AdminTransferred(admin, newAdmin);
        admin = newAdmin;
    }
}
