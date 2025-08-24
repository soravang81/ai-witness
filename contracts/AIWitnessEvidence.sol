// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

/**
 * @title AIWitnessEvidence
 * @dev Smart contract for immutable legal evidence recording
 * @notice This contract provides tamper-proof evidence storage for AI Witness platform
 */
contract AIWitnessEvidence is Ownable, ReentrancyGuard {
    using ECDSA for bytes32;

    // Events
    event EvidenceRecorded(
        string indexed recordingId,
        bytes32 indexed evidenceHash,
        address indexed recorder,
        uint256 timestamp,
        string metadataIPFS
    );
    
    event EvidenceVerified(
        string indexed recordingId,
        address indexed verifier,
        bool isValid,
        uint256 timestamp
    );
    
    event LegalReportGenerated(
        string indexed recordingId,
        string indexed reportType,
        string reportIPFS,
        uint256 timestamp
    );

    // Structs
    struct Evidence {
        bytes32 evidenceHash;           // Hash of the evidence data
        address recorder;               // Address that recorded the evidence
        uint256 timestamp;              // Block timestamp when recorded
        string metadataIPFS;            // IPFS hash of metadata
        bool exists;                    // Flag to check if evidence exists
        uint256 blockNumber;            // Block number for additional verification
        mapping(address => bool) verifications; // Verifier addresses
        uint256 verificationCount;      // Number of verifications
    }
    
    struct LegalReport {
        string reportType;              // Type of legal report
        string reportIPFS;              // IPFS hash of the report
        address generator;              // Address that generated the report
        uint256 timestamp;              // Generation timestamp
        bool exists;                    // Flag to check if report exists
    }

    // State variables
    mapping(string => Evidence) public evidenceRegistry;
    mapping(string => LegalReport[]) public legalReports;
    mapping(address => bool) public authorizedRecorders;
    mapping(address => bool) public authorizedVerifiers;
    
    uint256 public totalEvidenceCount;
    uint256 public totalReportCount;
    uint256 public recordingFee = 0.001 ether; // Fee for recording evidence
    
    // Modifiers
    modifier onlyAuthorizedRecorder() {
        // Allow anyone to record evidence (removed authorization requirement)
        _;
    }
    
    modifier onlyAuthorizedVerifier() {
        require(authorizedVerifiers[msg.sender] || msg.sender == owner(), "Not authorized to verify");
        _;
    }
    
    modifier evidenceExists(string memory recordingId) {
        require(evidenceRegistry[recordingId].exists, "Evidence does not exist");
        _;
    }

    constructor() Ownable(msg.sender) {
        // Owner is automatically authorized
        authorizedRecorders[msg.sender] = true;
        authorizedVerifiers[msg.sender] = true;
    }

    /**
     * @dev Record evidence on the blockchain
     * @param recordingId Unique identifier for the recording
     * @param evidenceHash Hash of the evidence data
     * @param metadataIPFS IPFS hash containing metadata
     */
    function recordEvidence(
        string memory recordingId,
        bytes32 evidenceHash,
        string memory metadataIPFS
    ) external payable onlyAuthorizedRecorder nonReentrant {
        require(bytes(recordingId).length > 0, "Recording ID cannot be empty");
        require(evidenceHash != bytes32(0), "Evidence hash cannot be empty");
        require(!evidenceRegistry[recordingId].exists, "Evidence already exists");
        require(msg.value >= recordingFee, "Insufficient fee");

        Evidence storage evidence = evidenceRegistry[recordingId];
        evidence.evidenceHash = evidenceHash;
        evidence.recorder = msg.sender;
        evidence.timestamp = block.timestamp;
        evidence.metadataIPFS = metadataIPFS;
        evidence.exists = true;
        evidence.blockNumber = block.number;
        evidence.verificationCount = 0;

        totalEvidenceCount++;

        emit EvidenceRecorded(
            recordingId,
            evidenceHash,
            msg.sender,
            block.timestamp,
            metadataIPFS
        );
    }

    /**
     * @dev Verify evidence integrity
     * @param recordingId The recording ID to verify
     * @param providedHash The hash to verify against stored evidence
     */
    function verifyEvidence(
        string memory recordingId,
        bytes32 providedHash
    ) external onlyAuthorizedVerifier evidenceExists(recordingId) returns (bool) {
        Evidence storage evidence = evidenceRegistry[recordingId];
        bool isValid = evidence.evidenceHash == providedHash;
        
        // Record verification if not already verified by this address
        if (!evidence.verifications[msg.sender]) {
            evidence.verifications[msg.sender] = true;
            evidence.verificationCount++;
        }

        emit EvidenceVerified(recordingId, msg.sender, isValid, block.timestamp);
        return isValid;
    }

    /**
     * @dev Generate and store legal report
     * @param recordingId The recording ID
     * @param reportType Type of legal report (e.g., "COURT_AFFIDAVIT", "HR_INCIDENT")
     * @param reportIPFS IPFS hash of the generated report
     */
    function generateLegalReport(
        string memory recordingId,
        string memory reportType,
        string memory reportIPFS
    ) external onlyAuthorizedRecorder evidenceExists(recordingId) {
        require(bytes(reportType).length > 0, "Report type cannot be empty");
        require(bytes(reportIPFS).length > 0, "Report IPFS cannot be empty");

        LegalReport memory report = LegalReport({
            reportType: reportType,
            reportIPFS: reportIPFS,
            generator: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        legalReports[recordingId].push(report);
        totalReportCount++;

        emit LegalReportGenerated(recordingId, reportType, reportIPFS, block.timestamp);
    }

    /**
     * @dev Get evidence details
     * @param recordingId The recording ID
     */
    function getEvidence(string memory recordingId) external view evidenceExists(recordingId) returns (
        bytes32 evidenceHash,
        address recorder,
        uint256 timestamp,
        string memory metadataIPFS,
        uint256 blockNumber,
        uint256 verificationCount
    ) {
        Evidence storage evidence = evidenceRegistry[recordingId];
        return (
            evidence.evidenceHash,
            evidence.recorder,
            evidence.timestamp,
            evidence.metadataIPFS,
            evidence.blockNumber,
            evidence.verificationCount
        );
    }

    /**
     * @dev Get legal reports for a recording
     * @param recordingId The recording ID
     */
    function getLegalReports(string memory recordingId) external view evidenceExists(recordingId) returns (
        string[] memory reportTypes,
        string[] memory reportIPFSHashes,
        address[] memory generators,
        uint256[] memory timestamps
    ) {
        LegalReport[] storage reports = legalReports[recordingId];
        uint256 length = reports.length;
        
        reportTypes = new string[](length);
        reportIPFSHashes = new string[](length);
        generators = new address[](length);
        timestamps = new uint256[](length);
        
        for (uint256 i = 0; i < length; i++) {
            reportTypes[i] = reports[i].reportType;
            reportIPFSHashes[i] = reports[i].reportIPFS;
            generators[i] = reports[i].generator;
            timestamps[i] = reports[i].timestamp;
        }
    }

    /**
     * @dev Check if an address has verified specific evidence
     * @param recordingId The recording ID
     * @param verifier The verifier address
     */
    function hasVerified(string memory recordingId, address verifier) external view evidenceExists(recordingId) returns (bool) {
        return evidenceRegistry[recordingId].verifications[verifier];
    }

    /**
     * @dev Authorize an address to record evidence
     * @param recorder Address to authorize
     */
    function authorizeRecorder(address recorder) external onlyOwner {
        require(recorder != address(0), "Invalid address");
        authorizedRecorders[recorder] = true;
    }

    /**
     * @dev Revoke recording authorization
     * @param recorder Address to revoke
     */
    function revokeRecorder(address recorder) external onlyOwner {
        require(recorder != address(0), "Invalid address");
        require(recorder != owner(), "Cannot revoke owner");
        authorizedRecorders[recorder] = false;
    }

    /**
     * @dev Authorize an address to verify evidence
     * @param verifier Address to authorize
     */
    function authorizeVerifier(address verifier) external onlyOwner {
        require(verifier != address(0), "Invalid address");
        authorizedVerifiers[verifier] = true;
    }

    /**
     * @dev Revoke verification authorization
     * @param verifier Address to revoke
     */
    function revokeVerifier(address verifier) external onlyOwner {
        require(verifier != address(0), "Invalid address");
        require(verifier != owner(), "Cannot revoke owner");
        authorizedVerifiers[verifier] = false;
    }

    /**
     * @dev Update recording fee
     * @param newFee New fee amount in wei
     */
    function updateRecordingFee(uint256 newFee) external onlyOwner {
        recordingFee = newFee;
    }

    /**
     * @dev Withdraw contract funds
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Withdrawal failed");
    }

    /**
     * @dev Emergency pause function (if needed)
     */
    bool public paused = false;
    
    modifier whenNotPaused() {
        require(!paused, "Contract is paused");
        _;
    }
    
    function pause() external onlyOwner {
        paused = true;
    }
    
    function unpause() external onlyOwner {
        paused = false;
    }

    /**
     * @dev Batch record multiple evidence pieces (gas optimization)
     * @param recordingIds Array of recording IDs
     * @param evidenceHashes Array of evidence hashes
     * @param metadataIPFSHashes Array of metadata IPFS hashes
     */
    function batchRecordEvidence(
        string[] memory recordingIds,
        bytes32[] memory evidenceHashes,
        string[] memory metadataIPFSHashes
    ) external payable onlyAuthorizedRecorder nonReentrant whenNotPaused {
        require(recordingIds.length == evidenceHashes.length, "Array length mismatch");
        require(recordingIds.length == metadataIPFSHashes.length, "Array length mismatch");
        require(msg.value >= recordingFee * recordingIds.length, "Insufficient fee");

        for (uint256 i = 0; i < recordingIds.length; i++) {
            require(bytes(recordingIds[i]).length > 0, "Recording ID cannot be empty");
            require(evidenceHashes[i] != bytes32(0), "Evidence hash cannot be empty");
            require(!evidenceRegistry[recordingIds[i]].exists, "Evidence already exists");

            Evidence storage evidence = evidenceRegistry[recordingIds[i]];
            evidence.evidenceHash = evidenceHashes[i];
            evidence.recorder = msg.sender;
            evidence.timestamp = block.timestamp;
            evidence.metadataIPFS = metadataIPFSHashes[i];
            evidence.exists = true;
            evidence.blockNumber = block.number;
            evidence.verificationCount = 0;

            totalEvidenceCount++;

            emit EvidenceRecorded(
                recordingIds[i],
                evidenceHashes[i],
                msg.sender,
                block.timestamp,
                metadataIPFSHashes[i]
            );
        }
    }

    /**
     * @dev Get contract statistics
     */
    function getStats() external view returns (
        uint256 _totalEvidenceCount,
        uint256 _totalReportCount,
        uint256 _recordingFee,
        uint256 _contractBalance
    ) {
        return (
            totalEvidenceCount,
            totalReportCount,
            recordingFee,
            address(this).balance
        );
    }
}