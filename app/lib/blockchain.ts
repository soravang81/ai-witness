import { ethers } from 'ethers';

// Type declarations for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}

// Contract ABI - this should match your deployed contract
const CONTRACT_ABI = [
  "function recordEvidence(string memory recordingId, bytes32 evidenceHash, string memory metadataIPFS) external payable",
  "function getEvidence(string memory recordingId) external view returns (bytes32 evidenceHash, address recorder, uint256 timestamp, string memory metadataIPFS, bool exists, uint256 blockNumber, uint256 verificationCount)",
  "function verifyEvidence(string memory recordingId) external returns (bool isValid)",
  "function generateLegalReport(string memory recordingId, string memory reportType, string memory reportIPFS) external",
  "function authorizeRecorder(address recorder) external",
  "function authorizeVerifier(address verifier) external",
  "function totalEvidenceCount() external view returns (uint256)",
  "function recordingFee() external view returns (uint256)"
];

// Contract address from your deployment
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || process.env.ETHEREUM_CONTRACT_ADDRESS || '0x6E012f070664d6dB4c3b5c1B53d51C539FCcAa07';

// Initialize provider and contract
const getProvider = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  return new ethers.JsonRpcProvider(process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL);
};

const getContract = async () => {
  const provider = getProvider();
  const signer = await provider.getSigner();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
};

// Blockchain integration functions
export const recordEvidenceOnChain = async (recordingId: string, evidenceHash: string, metadataIPFS: string) => {
  try {
    console.log('🔗 Connecting to blockchain...');
    const contract = await getContract();
    
    // Debug contract connection
    const contractAddress = await contract.getAddress();
    console.log('📋 Contract address:', contractAddress);
    
    // Try to read contract state
    try {
      const totalEvidence = await contract.totalEvidenceCount();
      console.log('📊 Total evidence count:', totalEvidence.toString());
    } catch (error: any) {
      console.log('⚠️ Could not read total evidence count:', error.message);
    }
    
    // Test contract accessibility
    try {
      const code = await contract.runner?.provider?.getCode(contractAddress);
      console.log('🔍 Contract code length:', code?.length || 'No code');
      if (!code || code === '0x') {
        throw new Error('Contract not deployed or no code at address');
      }
    } catch (error: any) {
      console.log('⚠️ Contract accessibility check failed:', error.message);
    }
    
    console.log('📝 Recording evidence on blockchain:', {
      recordingId,
      evidenceHash,
      metadataIPFS
    });

    // Get recording fee with fallback
    let fee;
    try {
      fee = await contract.recordingFee();
      console.log('💰 Recording fee:', ethers.formatEther(fee), 'ETH');
    } catch (error) {
      console.log('⚠️ Could not get recording fee from contract, using default');
      fee = ethers.parseEther('0.001'); // Default fee of 0.001 ETH
      console.log('💰 Using default fee:', ethers.formatEther(fee), 'ETH');
    }

    // Record evidence on blockchain
    const tx = await contract.recordEvidence(recordingId, evidenceHash, metadataIPFS, {
      value: fee
    });

    console.log('⏳ Transaction sent:', tx.hash);
    console.log('🔄 Waiting for confirmation...');

    // Wait for transaction confirmation
    const receipt = await tx.wait();
    
    console.log('✅ Transaction confirmed!', {
      hash: receipt.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString()
    });

    return {
      success: true,
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString()
    };

  } catch (error) {
    console.error('❌ Blockchain transaction failed:', error);
    throw error;
  }
};

export const verifyEvidenceOnChain = async (recordingId: string) => {
  try {
    console.log('🔍 Verifying evidence on blockchain...');
    const contract = await getContract();
    
    const tx = await contract.verifyEvidence(recordingId);
    const receipt = await tx.wait();
    
    console.log('✅ Evidence verified on blockchain:', receipt.hash);
    
    return {
      success: true,
      transactionHash: receipt.hash
    };
  } catch (error) {
    console.error('❌ Evidence verification failed:', error);
    throw error;
  }
};

export const getEvidenceFromChain = async (recordingId: string) => {
  try {
    console.log('📖 Reading evidence from blockchain...');
    const contract = await getContract();
    
    const evidence = await contract.getEvidence(recordingId);
    
    console.log('📋 Evidence from blockchain:', evidence);
    
    return {
      evidenceHash: evidence.evidenceHash,
      recorder: evidence.recorder,
      timestamp: evidence.timestamp.toString(),
      metadataIPFS: evidence.metadataIPFS,
      exists: evidence.exists,
      blockNumber: evidence.blockNumber.toString(),
      verificationCount: evidence.verificationCount.toString()
    };
  } catch (error) {
    console.error('❌ Failed to read evidence from blockchain:', error);
    throw error;
  }
};

export const generateLegalReportOnChain = async (recordingId: string, reportType: string, reportIPFS: string) => {
  try {
    console.log('📄 Generating legal report on blockchain...');
    const contract = await getContract();
    
    const tx = await contract.generateLegalReport(recordingId, reportType, reportIPFS);
    const receipt = await tx.wait();
    
    console.log('✅ Legal report generated on blockchain:', receipt.hash);
    
    return {
      success: true,
      transactionHash: receipt.hash
    };
  } catch (error) {
    console.error('❌ Legal report generation failed:', error);
    throw error;
  }
};

// Authorize wallet address as recorder
export const authorizeRecorder = async (walletAddress: string) => {
  try {
    console.log('🔐 Authorizing wallet as recorder:', walletAddress);
    const contract = await getContract();
    
    const tx = await contract.authorizeRecorder(walletAddress);
    console.log('⏳ Authorization transaction sent:', tx.hash);
    
    const receipt = await tx.wait();
    console.log('✅ Wallet authorized as recorder:', receipt.hash);
    
    return {
      success: true,
      transactionHash: receipt.hash
    };
  } catch (error) {
    console.error('❌ Authorization failed:', error);
    throw error;
  }
};

// Check if wallet is authorized
export const checkAuthorization = async (walletAddress: string): Promise<boolean> => {
  try {
    console.log('🔍 Checking authorization for:', walletAddress);
    const contract = await getContract();
    
    const isAuthorized = await contract.authorizedRecorders(walletAddress);
    console.log('📋 Authorization status:', isAuthorized);
    
    return isAuthorized;
  } catch (error) {
    console.error('❌ Authorization check failed:', error);
    return false;
  }
};

// Helper function to create a real evidence hash
export const createEvidenceHash = (recordingData: any): string => {
  // Create a deterministic hash from recording data
  const dataString = JSON.stringify({
    id: recordingData.id,
    timestamp: recordingData.createdAt,
    duration: recordingData.duration,
    size: recordingData.size,
    activities: recordingData.activities?.length || 0
  });
  
  return ethers.keccak256(ethers.toUtf8Bytes(dataString));
};

// Check if wallet is connected
export const checkWalletConnection = async (): Promise<boolean> => {
  if (typeof window === 'undefined') {
    return false;
  }
  
  // Check for various wallet providers
  const providers = [
    { name: 'MetaMask', provider: window.ethereum },
    { name: 'Backpack', provider: (window as any).backpack?.ethereum },
    { name: 'Phantom', provider: (window as any).phantom?.ethereum },
    { name: 'Solflare', provider: (window as any).solflare?.ethereum },
  ];
  
  for (const { name, provider } of providers) {
    if (provider) {
      try {
        const ethersProvider = new ethers.BrowserProvider(provider);
        const accounts = await ethersProvider.listAccounts();
        if (accounts.length > 0) {
          console.log(`✅ Found connected ${name} wallet`);
          return true;
        }
      } catch (error) {
        console.log(`${name} provider check failed:`, error);
      }
    }
  }
  
  return false;
};

// Connect wallet with multiple provider support
export const connectWallet = async () => {
  if (typeof window === 'undefined') {
    throw new Error('No wallet providers available');
  }
  
  // Try different wallet providers in order
  const providers = [
    { name: 'MetaMask', provider: window.ethereum },
    { name: 'Backpack', provider: (window as any).backpack?.ethereum },
    { name: 'Phantom', provider: (window as any).phantom?.ethereum },
    { name: 'Solflare', provider: (window as any).solflare?.ethereum },
  ];
  
  for (const { name, provider } of providers) {
    if (provider) {
      try {
        console.log(`🔗 Attempting to connect ${name}...`);
        const ethersProvider = new ethers.BrowserProvider(provider);
        const accounts = await ethersProvider.send('eth_requestAccounts', []);
        console.log(`✅ Connected to ${name}:`, accounts[0]);
        return accounts[0];
      } catch (error) {
        console.log(`❌ Failed to connect ${name}:`, error);
      }
    }
  }
  
  throw new Error('No wallet providers available or all connection attempts failed');
};

// Disconnect wallet
export const disconnectWallet = () => {
  // Clear any stored wallet state
  if (typeof window !== 'undefined') {
    // You can add localStorage cleanup here if needed
    console.log('🔌 Wallet disconnected');
  }
};

// Get current wallet provider
export const getCurrentProvider = () => {
  if (typeof window === 'undefined') {
    return null;
  }
  
  const providers = [
    { name: 'MetaMask', provider: window.ethereum },
    { name: 'Backpack', provider: (window as any).backpack?.ethereum },
    { name: 'Phantom', provider: (window as any).phantom?.ethereum },
    { name: 'Solflare', provider: (window as any).solflare?.ethereum },
  ];
  
  for (const { name, provider } of providers) {
    if (provider && provider.selectedAddress) {
      return { name, provider };
    }
  }
  
  return null;
};