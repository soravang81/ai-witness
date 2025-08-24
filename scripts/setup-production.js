const { hre } = require("hardhat");
const dotenv = require("dotenv");
dotenv.config();

async function setupProduction() {
    console.log("Setting up AI Witness for production...");

    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
    const contract = await ethers.getContractAt("AIWitnessEvidence", contractAddress);

    // Backend service accounts
    const backendAddresses = [
        process.env.BACKEND_WALLET_1,
        process.env.BACKEND_WALLET_2,
        process.env.BACKEND_WALLET_3
    ].filter(Boolean);

    // Legal authority addresses
    const legalAuthorityAddresses = [
        process.env.LEGAL_AUTHORITY_1,
        process.env.LEGAL_AUTHORITY_2
    ].filter(Boolean);

    // Authorize backend services
    for (const address of backendAddresses) {
        console.log(`Authorizing backend service: ${address}`);
        await contract.authorizeRecorder(address);
        await contract.authorizeVerifier(address);
    }

    // Authorize legal authorities
    for (const address of legalAuthorityAddresses) {
        console.log(`Authorizing legal authority: ${address}`);
        await contract.authorizeVerifier(address);
    }

    // Set production recording fee (0.001 ETH)
    const productionFee = ethers.utils.parseEther("0.001");
    await contract.updateRecordingFee(productionFee);
    console.log(`Recording fee set to: ${ethers.utils.formatEther(productionFee)} ETH`);

    console.log("Production setup completed!");
}

setupProduction()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
