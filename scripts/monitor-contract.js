const { hre } = require("hardhat");
const { ethers } = hre;

const dotenv = require("dotenv");
dotenv.config();

async function monitorContract() {
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
    const contract = await ethers.getContractAt("AIWitnessEvidence", contractAddress);

    console.log("Starting contract monitoring...");

    // Listen for evidence recording events
    contract.on("EvidenceRecorded", (recordingId, evidenceHash, recorder, timestamp, metadataIPFS, event) => {
        console.log(`📹 Evidence Recorded: ${recordingId}`);
        console.log(`   Hash: ${evidenceHash}`);
        console.log(`   Recorder: ${recorder}`);
        console.log(`   IPFS: ${metadataIPFS}`);
        console.log(`   Block: ${event.blockNumber}`);
        console.log(`   Gas Used: ${event.gasUsed}`);
        console.log('---');
    });

    // Listen for verification events
    contract.on("EvidenceVerified", (recordingId, verifier, isValid, timestamp, event) => {
        console.log(`🔍 Evidence Verified: ${recordingId}`);
        console.log(`   Valid: ${isValid}`);
        console.log(`   Verifier: ${verifier}`);
        console.log(`   Block: ${event.blockNumber}`);
        console.log('---');
    });

    // Listen for legal reports
    contract.on("LegalReportGenerated", (recordingId, reportType, reportIPFS, timestamp, event) => {
        console.log(`⚖️ Legal Report Generated: ${recordingId}`);
        console.log(`   Type: ${reportType}`);
        console.log(`   IPFS: ${reportIPFS}`);
        console.log(`   Block: ${event.blockNumber}`);
        console.log('---');
    });

    // Periodic stats logging
    setInterval(async () => {
        try {
            const stats = await contract.getStats();
            console.log(`📊 Contract Stats:`);
            console.log(`   Total Evidence: ${stats._totalEvidenceCount}`);
            console.log(`   Total Reports: ${stats._totalReportCount}`);
            console.log(`   Balance: ${ethers.utils.formatEther(stats._contractBalance)} ETH`);
            console.log(`   Fee: ${ethers.utils.formatEther(stats._recordingFee)} ETH`);
            console.log('===');
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    }, 60000); // Every minute
}

if (require.main === module) {
    monitorContract().catch(console.error);
}

// ===== SECURITY AUDIT CHECKLIST =====
/*
SMART CONTRACT SECURITY CHECKLIST ✅

✅ Access Control
- onlyOwner modifiers for admin functions
- Role-based permissions (recorder/verifier)
- Cannot revoke owner permissions

✅ Reentrancy Protection
- ReentrancyGuard on payable functions
- Checks-Effects-Interactions pattern

✅ Input Validation
- Non-empty string validation
- Non-zero hash validation
- Array length matching in batch operations

✅ Integer Overflow/Underflow
- Using Solidity 0.8+ (built-in protection)
- SafeMath not needed

✅ Gas Optimization
- Efficient storage patterns
- Batch operations for multiple records
- Minimal external calls

✅ Emergency Controls
- Pause/unpause functionality
- Emergency withdrawal for owner

✅ Event Logging
- Comprehensive event emission
- Indexed parameters for filtering

✅ External Dependencies
- Using OpenZeppelin battle-tested contracts
- Minimal external dependencies

✅ Timestamp Dependence
- Using block.timestamp appropriately
- No critical logic dependent on exact timing

✅ Denial of Service Protection
- Gas limits considered
- No unbounded loops
- Proper fee handling

✅ Front-running Protection
- Evidence hashes prevent manipulation
- Immutable records once created
*/