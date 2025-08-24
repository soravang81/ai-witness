const { ethers, hre } = require("hardhat");
const dotenv = require("dotenv");
dotenv.config();

async function main() {
    console.log("Deploying AI Witness Evidence Contract...");

    // Get the contract factory
    const AIWitnessEvidence = await ethers.getContractFactory("AIWitnessEvidence");
    
    // Deploy the contract
    const contract = await AIWitnessEvidence.deploy();
    console.log("Contract address:", contract.target);
    await contract.waitForDeployment();

    const contractAddress = await contract.getAddress();
    console.log("AIWitnessEvidence deployed to:", contractAddress);

    // Verify the contract on Etherscan (optional)
    const network = await ethers.provider.getNetwork();
    if (network.name !== "hardhat" && network.name !== "localhost") {
        console.log("Waiting for block confirmations...");
        await contract.waitForDeployment();
        
        console.log("Verifying contract on Etherscan...");
        try {
            await hre.run("verify:verify", {
                address: contractAddress,
                constructorArguments: [],
            });
        } catch (e) {
            console.log("Verification failed:", e.message);
        }
    }

    // Set up initial configuration
    console.log("Setting up initial configuration...");
    
    // Authorize the backend service account
    const backendAddress = process.env.NEXT_PUBLIC_BACKEND_WALLET_ADDRESS;
    if (backendAddress) {
        const tx1 = await contract.authorizeRecorder(backendAddress);
        await tx1.wait();
        console.log("Backend authorized as recorder");
        
        const tx2 = await contract.authorizeVerifier(backendAddress);
        await tx2.wait();
        console.log("Backend authorized as verifier");
    }

    console.log("Deployment completed successfully!");
    
    return {
        contractAddress: contractAddress
    };
}

// Handle deployment errors
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Deployment failed:", error);
        process.exit(1);
    });