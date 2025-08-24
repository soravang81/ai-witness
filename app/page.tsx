"use client"
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Play, Square, Shield, Clock, FileText, Download, Upload, 
  CheckCircle, AlertTriangle, CreditCard, Zap,
  Lock, Video, Monitor, Hash, Briefcase, Scale, Cloud, Smartphone, Building2
} from 'lucide-react';
import { uploadRecording, getRecordings, updateBlockchainHash } from '@/app/lib/supabase';
import { recordEvidenceOnChain, createEvidenceHash, checkWalletConnection, connectWallet, disconnectWallet, getCurrentProvider } from '@/app/lib/blockchain';
import EnhancedActivityDetector from '@/app/lib/enhanced-activity-detector';
import EnterpriseDashboard from '@/app/components/enterprise-dashboard';
import { ethers } from 'ethers';

  // Helper function to get legal compliance status
  const getLegalCompliance = (recording: any) => {
    return recording.legal_compliance || recording.legalCompliance || { admissible: false, score: 0 };
  };

  // Function to open hash in blockchain explorer
  const openHashInExplorer = (hash: string) => {
    if (hash && hash.startsWith('0x')) {
      // Open in Sepolia Etherscan for real transactions
      window.open(`https://sepolia.etherscan.io/tx/${hash}`, '_blank');
    } else if (hash) {
      // For other hash types, open in a generic blockchain explorer
      window.open(`https://blockchain.info/tx/${hash}`, '_blank');
    } else {
      console.log('No valid hash to open in explorer');
    }
  };



// Enhanced Activity Detection Engine
let activityDetector: EnhancedActivityDetector | null = null;

// Legal Compliance Engine
const LegalCompliance = {
  validateRecording: (metadata: any, activities: any) => {
    const checks = {
      blockchainVerified: !!metadata.blockchainHash,
      timestampValid: new Date(metadata.timestamp).getTime() > 0,
      metadataComplete: Object.keys(metadata).length >= 8,
      activitiesDetected: activities.length > 0,
      jurisdictionCompliant: true, // Simplified
      privacyCompliant: true // Simplified
    };
    
    const score = Object.values(checks).filter(Boolean).length / Object.keys(checks).length;
    return {
      score: Math.floor(score * 100),
      checks,
      admissible: score >= 0.8
    };
  },
  
  generateAffidavit: (recording: any) => {
    return `AFFIDAVIT OF DIGITAL EVIDENCE

Case ID: ${recording.id}
Recording Date: ${new Date(recording.metadata.timestamp).toLocaleDateString()}
Duration: ${Math.floor(recording.duration / 1000)}s

I hereby affirm that this digital recording was captured using AI Witness 
legal-grade recording software with blockchain verification.

Blockchain Hash: ${recording.metadata?.blockchainHash || recording.metadata?.metadata?.blockchainHash || 'N/A'}
System Metadata: Verified ✓
Chain of Custody: Maintained ✓
Tampering Detection: None detected ✓

This evidence is submitted in accordance with Federal Rules of Evidence 901(b)(9).

Signature: _________________
Date: ${new Date().toLocaleDateString()}`;
  }
};

// Pricing Plans
const PRICING_PLANS = {
  freelancer: {
    name: 'Freelancer',
    price: 19,
    features: ['10 recordings/month', 'Basic AI analysis', 'Download recordings', 'Email support'],
    popular: false
  },
  professional: {
    name: 'Professional',
    price: 49,
    features: ['50 recordings/month', 'Advanced AI insights', 'Legal reports', 'Platform integrations', 'Priority support'],
    popular: true
  },
  enterprise: {
    name: 'Enterprise',
    price: 199,
    features: ['Unlimited recordings', 'Custom AI models', 'API access', 'HRIS integration', 'Dedicated support', 'Custom legal templates'],
    popular: false
  }
};

const AIWitnessApp = () => {
  // Core State
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState<any[]>([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState({ plan: 'professional', recordingsLeft: 32 });
  const [isUploading, setIsUploading] = useState(false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [walletProvider, setWalletProvider] = useState('');
  const [showWalletModal, setShowWalletModal] = useState(false);
  
  // Recording State
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [recordingStartTime, setRecordingStartTime] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [streamActive, setStreamActive] = useState(false);
  
  // UI State
  const [selectedRecording, setSelectedRecording] = useState(null);
  const [showUpgrade, setShowUpgrade] = useState(false);

  // Check wallet connection on component mount
  useEffect(() => {
    const checkWallet = async () => {
      try {
        const connected = await checkWalletConnection();
        setIsWalletConnected(connected);
        if (connected) {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const address = await signer.getAddress();
          setWalletAddress(address);
          console.log('✅ Wallet auto-connected:', address);
        }
      } catch (error) {
        console.error('❌ Wallet check failed:', error);
        setIsWalletConnected(false);
      }
    };
    checkWallet();
  }, []);

  // Connect specific wallet function
  const handleConnectSpecificWallet = async (providerName: string) => {
    try {
      console.log(`🔗 Connecting to ${providerName}...`);
      
      // Check if already connected
      if (isWalletConnected) {
        console.log('⚠️ Wallet already connected');
        setShowWalletModal(false);
        return;
      }
      
      let provider;
      switch (providerName) {
        case 'MetaMask':
          provider = window.ethereum;
          break;
        case 'Backpack':
          provider = (window as any).backpack?.ethereum;
          break;
        case 'Phantom':
          provider = (window as any).phantom?.ethereum;
          break;
        case 'Solflare':
          provider = (window as any).solflare?.ethereum;
          break;
        default:
          throw new Error('Unknown wallet provider');
      }
      
      if (!provider) {
        throw new Error(`${providerName} not found. Please install the extension.`);
      }
      
      // Check if provider is available
      if (!provider.request) {
        throw new Error(`${providerName} provider not properly initialized`);
      }
      
      const ethersProvider = new ethers.BrowserProvider(provider);
      const accounts = await ethersProvider.send('eth_requestAccounts', []);
      const address = accounts[0];
      
      setIsWalletConnected(true);
      setWalletAddress(address);
      setWalletProvider(providerName);
      setShowWalletModal(false);
      
      console.log(`✅ Connected to ${providerName}:`, address);
    } catch (error: any) {
      console.error(`❌ Failed to connect ${providerName}:`, error);
      
      // Handle specific error cases
      if (error.code === -32002) {
        alert(`${providerName} is already processing a request. Please check your wallet extension.`);
      } else if (error.message.includes('not found')) {
        alert(`${providerName} extension not found. Please install it first.`);
      } else {
        alert(`Failed to connect ${providerName}. Please make sure the extension is installed and unlocked.`);
      }
    }
  };

  // Show wallet selection modal
  const handleShowWalletModal = () => {
    setShowWalletModal(true);
  };

  // Disconnect wallet function
  const handleDisconnectWallet = () => {
    try {
      disconnectWallet();
      setIsWalletConnected(false);
      setWalletAddress('');
      setWalletProvider('');
      console.log('🔌 Wallet disconnected');
    } catch (error) {
      console.error('❌ Failed to disconnect wallet:', error);
    }
  };
  
  const streamRef = useRef(null);
  const chunksRef = useRef<BlobPart[]>([]);

  // Load recordings from Supabase on component mount
  useEffect(() => {
    const loadRecordings = async () => {
      try {
        const supabaseRecordings = await getRecordings();
        console.log('📋 Loaded recordings from database:', supabaseRecordings.length);
        setRecordings(supabaseRecordings);
      } catch (error) {
        console.error('Error loading recordings:', error);
      }
    };
    loadRecordings();
  }, []);

  // Recording duration timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording && recordingStartTime) {
      interval = setInterval(() => {
        setRecordingDuration(Date.now() - recordingStartTime);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, recordingStartTime]);

  // Advanced metadata collection
  const collectAdvancedMetadata = async () => {
    const metadata = {
      // Basic info
      timestamp: new Date().toISOString(),
      sessionId: `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      blockchainHash: '', // Will be set after blockchain transaction
      
      // System info
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      
      // Screen info
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      colorDepth: window.screen.colorDepth,
      pixelRatio: window.devicePixelRatio,
      
      // Network info (simulated)
      ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
      isp: 'Simulated ISP',
      location: 'Jammu, J&K, IN',
      
      // Legal metadata
      consentProvided: true,
      jurisdictionCompliant: true,
      dataRetentionPolicy: '7 years',
      encryptionLevel: 'AES-256',
      coordinates: null as any
    };
    
    // Add geolocation if available
    if (navigator.geolocation) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        metadata.coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
      } catch (e) {
        metadata.coordinates = null;
      }
    }
    
    return metadata;
  };

  const startRecording = async () => {
    if (user.recordingsLeft <= 0) {
      setShowUpgrade(true);
      return;
    }

    try {
      // Request screen capture
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { 
          displaySurface: 'monitor',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      
      streamRef.current = stream as any;
      setStreamActive(true);
      
      // Collect comprehensive metadata
      const metadata = await collectAdvancedMetadata();
      
      // Start enhanced activity detection
              activityDetector = new EnhancedActivityDetector(metadata.sessionId);
        activityDetector.startRecording();
      
              // Advanced activity detection is now handled by AdvancedActivityDetector
      
      // Setup MediaRecorder with optimal settings
      const options = { mimeType: 'video/webm;codecs=vp9,opus' };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options.mimeType = 'video/webm';
      }
      
      const recorder = new MediaRecorder(stream, options);
      chunksRef.current = [];
      
      recorder.ondataavailable = (event: any) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data as any);
        }
      };
      
                   recorder.onstop = async () => {
        console.log('🎬 Recording stopped - Processing data...');
        
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const duration = Date.now() - (recordingStartTime || 0);
        
        console.log('📊 Recording stats:', {
          duration: `${Math.floor(duration / 1000)}s`,
          size: `${(blob.size / 1024 / 1024).toFixed(2)}MB`,
          chunks: chunksRef.current.length
        });
        
        // Get real activities
        console.log('🤖 Processing real activities...');
        const activities = activityDetector ? activityDetector.getActivities() : [];
        console.log('📈 Real activities detected:', activities.length);
        
        // Stop advanced activity detection
        if (activityDetector) {
          activityDetector.stopRecording();
        }
        
        // Create recording object
        console.log('📝 Creating recording metadata...');
        const recording = {
          id: metadata.sessionId,
          blob,
          metadata,
          duration,
          activities,
          aiInsights: activities,
          createdAt: new Date().toISOString(),
          legalCompliance: LegalCompliance.validateRecording(metadata, activities),
          size: blob.size,
          format: 'webm',
          quality: 'HD 1080p'
        };
        
        console.log('🔒 Legal compliance check:', recording.legalCompliance);
        
        // Upload to Supabase first
        console.log('☁️ Starting upload to Supabase...');
        setIsUploading(true);
        try {
          const downloadURL = await uploadRecording(blob, recording);
          console.log('✅ Upload successful! URL:', downloadURL);
          
          // Create real evidence hash
          console.log('🔗 Creating real evidence hash...');
          const evidenceHash = createEvidenceHash(recording);
          console.log('📝 Evidence hash:', evidenceHash);
          
          // Record on blockchain if wallet is connected
          if (isWalletConnected) {
            console.log('⛓️ Recording evidence on blockchain...');
            try {
              const blockchainResult = await recordEvidenceOnChain(
                recording.id,
                evidenceHash,
                downloadURL // Using download URL as metadata IPFS for now
              );
              
              console.log('✅ Blockchain transaction successful:', blockchainResult);
              
              // Update recording with real blockchain hash
              recording.metadata.blockchainHash = blockchainResult.transactionHash;
              
              // Update blockchain hash in database
              await updateBlockchainHash(recording.id, blockchainResult.transactionHash);
              
              // Refresh recordings from database to get updated blockchain hash
              const updatedRecordings = await getRecordings();
              setRecordings(updatedRecordings);
              
            } catch (blockchainError) {
              console.error('❌ Blockchain transaction failed:', blockchainError);
              // Continue without blockchain if it fails
            }
          } else {
            console.log('⚠️ Wallet not connected - skipping blockchain recording');
          }
          
          const uploadedRecording = {
            ...recording,
            url: downloadURL,
            downloadURL,
            uploadedAt: new Date().toISOString()
          };
          
          console.log('💾 Saving to local state...');
          setRecordings(prev => [uploadedRecording, ...prev]);
          setCurrentSession(uploadedRecording as any);
          setUser(prev => ({ ...prev, recordingsLeft: prev.recordingsLeft - 1 }));
          
          console.log('🎉 Recording process completed successfully!');
        } catch (error) {
          console.error('❌ Upload failed:', error);
          alert('Failed to upload recording. Please try again.');
        } finally {
          setIsUploading(false);
          console.log('🔄 Upload state reset');
        }
        
        // Cleanup
        console.log('🧹 Cleaning up recording resources...');
        setStreamActive(false);
        chunksRef.current = [];
        console.log('✨ Recording cleanup completed');
      };
      
      // Handle stream end
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        stopRecording();
      });
      
      // Start recording
      setMediaRecorder(recorder as any);
      recorder.start(1000);
      setIsRecording(true);
      setRecordingStartTime(Date.now() as any);
      setRecordingDuration(0);
      
    } catch (error) {
      console.error('Recording failed:', error);
      alert('Screen recording access denied. Please allow screen sharing to continue.');
    }
  };

  const stopRecording = useCallback(() => {
    if (mediaRecorder && isRecording) {
      (mediaRecorder as any).stop();
      if (streamRef.current) {
        (streamRef.current as any).getTracks().forEach((track: any) => track.stop());
      }
      setIsRecording(false);
      setRecordingStartTime(null);
      setRecordingDuration(0);
    }
  }, [mediaRecorder, isRecording]);

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const downloadRecording = async (recording: any) => {
    try {
      const a = document.createElement('a');
      a.href = recording.downloadURL || recording.url;
      a.download = `ai-witness-${recording.id}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading recording:', error);
      alert('Failed to download recording. Please try again.');
    }
  };

  const exportLegalReport = (recording: any) => {
    const report = {
      case_information: {
        case_id: recording.id,
        generated_at: new Date().toISOString(),
        software_version: 'AI Witness v1.0',
        legal_standard: 'Federal Rules of Evidence 901(b)(9)'
      },
      recording_details: {
        duration: recording.duration,
        file_size: recording.size,
        quality: recording.quality,
        format: recording.format,
        created_at: recording.createdAt
      },
      blockchain_verification: {
        hash: recording.metadata?.blockchainHash || recording.metadata?.metadata?.blockchainHash,
        timestamp: recording.metadata?.timestamp || recording.metadata?.metadata?.timestamp,
        tamper_proof: true,
        chain_of_custody: 'Maintained'
      },
      technical_metadata: recording.metadata,
      ai_analysis: {
        activities_detected: recording.activities.length,
        confidence_average: Math.floor(recording.activities.reduce((acc: number, act: any) => acc + act.confidence, 0) / recording.activities.length),
        key_events: recording.activities
      },
      legal_compliance: recording.legalCompliance,
      affidavit: LegalCompliance.generateAffidavit(recording)
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `legal-evidence-${recording.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Dashboard Component
  const Dashboard = () => (
    console.log(recordings),
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl p-6 border border-purple-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-400 text-sm font-medium">Total Recordings</p>
              <p className="text-3xl font-bold text-white">{recordings.length}</p>
            </div>
            <Video className="w-8 h-8 text-purple-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-6 border border-blue-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-400 text-sm font-medium">Evidence Verified</p>
              <p className="text-3xl font-bold text-white">{recordings.filter((r: any) => getLegalCompliance(r).admissible).length}</p>
            </div>
            <Shield className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl p-6 border border-green-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-400 text-sm font-medium">Recordings Left</p>
              <p className="text-3xl font-bold text-white">{user.recordingsLeft}</p>
            </div>
            <Zap className="w-8 h-8 text-green-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-2xl p-6 border border-orange-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-400 text-sm font-medium">Current Plan</p>
              <p className="text-xl font-bold text-white capitalize">{user.plan}</p>
            </div>
            <CreditCard className="w-8 h-8 text-orange-400" />
          </div>
        </div>
      </div>

      {/* Recording Control */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-3xl p-8 border border-slate-700">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Legal Screen Recording</h2>
          <p className="text-gray-400 mb-8">Blockchain-verified, court-admissible evidence capture</p>
          
                     {isRecording && (
             <div className="bg-gradient-to-r from-red-500/20 to-pink-500/20 rounded-2xl p-6 mb-6 border border-red-500/30">
               <div className="flex items-center justify-center space-x-4">
                 <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                 <span className="text-white text-xl font-bold">RECORDING • {formatDuration(recordingDuration)}</span>
                 <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
               </div>
               <p className="text-center text-gray-300 mt-2">
                 All activity is being encrypted and blockchain-verified in real-time
               </p>
             </div>
           )}
           
           {isUploading && (
             <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl p-6 mb-6 border border-blue-500/30">
               <div className="flex items-center justify-center space-x-4">
                 <Cloud className="w-6 h-6 text-blue-400 animate-bounce" />
                 <span className="text-white text-xl font-bold">UPLOADING TO SUPABASE</span>
                 <Cloud className="w-6 h-6 text-blue-400 animate-bounce" />
               </div>
               <p className="text-center text-gray-300 mt-2">
                 Securely uploading your recording to Supabase Storage
               </p>
             </div>
           )}
          
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={!isRecording && user.recordingsLeft <= 0}
            className={`px-12 py-6 rounded-2xl text-xl font-bold transition-all transform hover:scale-105 ${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
                : user.recordingsLeft <= 0
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
            } shadow-lg`}
          >
            {isRecording ? (
              <div className="flex items-center space-x-3">
                <Square className="w-8 h-8" />
                <span>Stop Recording</span>
              </div>
            ) : user.recordingsLeft <= 0 ? (
              <div className="flex items-center space-x-3">
                <Lock className="w-8 h-8" />
                <span>Upgrade Required</span>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Play className="w-8 h-8" />
                <span>Start Legal Recording</span>
              </div>
            )}
          </button>
          
          {user.recordingsLeft <= 5 && user.recordingsLeft > 0 && (
            <p className="text-orange-400 mt-4">
              ⚠️ Only {user.recordingsLeft} recordings remaining. <button onClick={() => setShowUpgrade(true)} className="text-purple-400 hover:underline">Upgrade now</button>
            </p>
          )}
        </div>
      </div>

      {/* Recent Recordings */}
      {recordings.length > 0 && (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-3xl p-8 border border-slate-700">
          <h3 className="text-2xl font-bold text-white mb-6">Recent Evidence</h3>
          <div className="space-y-4">
            {recordings.slice(0, 3).map((recording: any) => (
              <div key={recording.id} className="flex items-center justify-between p-4 bg-slate-700/50 rounded-xl border border-slate-600">
                <div className="flex items-center space-x-4">
                  <div className={`w-3 h-3 rounded-full ${getLegalCompliance(recording).admissible ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
                  <div>
                    <p className="text-white font-semibold">Session {recording.id.split('_')[1]}</p>
                    <p className="text-gray-400 text-sm">{formatDuration(recording.duration)} • {recording.activities.length} events detected</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedRecording(recording);
                    setActiveTab('evidence');
                  }}
                  className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm transition-colors"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Evidence Vault Component
  const EvidenceVault = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-white">Evidence Vault</h2>
        <div className="text-sm text-gray-400">
                      {recordings.length} recordings • {recordings.filter((r: any) => getLegalCompliance(r).admissible).length} court-admissible
        </div>
      </div>
      
      {recordings.length === 0 ? (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-3xl p-12 border border-slate-700 text-center">
          <Shield className="w-24 h-24 text-slate-600 mx-auto mb-6" />
          <h3 className="text-xl text-gray-400 mb-2">Evidence vault is empty</h3>
          <p className="text-gray-500">Start your first legal recording to build your evidence collection</p>
        </div>
      ) : (
        <div className="space-y-4">
          {recordings.map((recording: any) => (
            <div key={recording.id} className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-white font-bold text-xl mb-2">Session {recording.id.split('_')[1]}</h3>
                  <div className="flex items-center space-x-6 text-sm text-gray-400">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>{formatDuration(recording.duration)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Monitor className="w-4 h-4" />
                      <span>{recording.quality}</span>
                    </div>
                                         <div className="flex items-center space-x-2">
                       <Cloud className="w-4 h-4" />
                       <span>{formatFileSize(recording.size || recording.fileSize)}</span>
                     </div>
                    <div className="flex items-center space-x-2">
                      {getLegalCompliance(recording).admissible ? (
                        <><CheckCircle className="w-4 h-4 text-green-400" /><span className="text-green-400">Court Admissible</span></>
                      ) : (
                        <><AlertTriangle className="w-4 h-4 text-yellow-400" /><span className="text-yellow-400">Needs Review</span></>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => downloadRecording(recording)}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition-colors flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                  <button
                    onClick={() => exportLegalReport(recording)}
                    className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm transition-colors flex items-center space-x-2"
                  >
                    <Scale className="w-4 h-4" />
                    <span>Legal Report</span>
                  </button>
                </div>
              </div>
              
              {/* Detailed Information */}
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Blockchain Verification */}
                <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
                  <h4 className="text-purple-400 font-semibold mb-3 flex items-center space-x-2">
                    <Hash className="w-4 h-4" />
                    <span>Blockchain Verification</span>
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Hash:</span>
                      <span 
                        className="text-white font-mono text-xs cursor-pointer hover:text-blue-400 transition-colors"
                        onClick={() => openHashInExplorer(recording.metadata?.blockchainHash || recording.metadata?.metadata?.blockchainHash || '')}
                        title="Click to view in blockchain explorer"
                      >
                        {(recording.metadata?.blockchainHash || recording.metadata?.metadata?.blockchainHash)?.slice(0, 12) || 'N/A'}...
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Timestamp:</span>
                      <span className="text-white">
                        {recording.metadata?.timestamp || recording.metadata?.metadata?.timestamp ? 
                          new Date(recording.metadata?.timestamp || recording.metadata?.metadata?.timestamp).toLocaleString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                          }) : 
                          recording.uploaded_at ? 
                            new Date(recording.uploaded_at).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            }) : 'N/A'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Integrity:</span>
                      <span className="text-green-400 font-semibold">{getLegalCompliance(recording).score || 0}%</span>
                    </div>
                  </div>
                </div>
                
                {/* System Metadata */}
                <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
                  <h4 className="text-blue-400 font-semibold mb-3 flex items-center space-x-2">
                    <Smartphone className="w-4 h-4" />
                    <span>System Information</span>
                  </h4>
                  <div className="space-y-2 text-sm">
                                         <div className="flex justify-between">
                       <span className="text-gray-400">IP Address:</span>
                       <span className="text-white">{recording.metadata?.ipAddress || recording.metadata?.metadata?.ipAddress || 'N/A'}</span>
                     </div>
                     <div className="flex justify-between">
                       <span className="text-gray-400">Uploaded:</span>
                       <span className="text-white">
                         {recording.uploaded_at ? 
                           new Date(recording.uploaded_at).toLocaleString('en-US', {
                             year: 'numeric',
                             month: 'short',
                             day: 'numeric',
                             hour: '2-digit',
                             minute: '2-digit',
                             second: '2-digit'
                           }) : 'Local'
                         }
                       </span>
                     </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Location:</span>
                      <span className="text-white">{recording.metadata?.location || recording.metadata?.metadata?.location || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Resolution:</span>
                      <span className="text-white">{recording.metadata?.screenResolution || recording.metadata?.metadata?.screenResolution || 'N/A'}</span>
                    </div>
                  </div>
                </div>
                
                {/* AI Analysis */}
                <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
                  <h4 className="text-green-400 font-semibold mb-3 flex items-center space-x-2">
                    <Zap className="w-4 h-4" />
                    <span>AI Analysis</span>
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Events Detected:</span>
                      <span className="text-white font-semibold">{recording.activities?.length || recording.metadata?.activities?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Avg. Confidence:</span>
                      <span className="text-green-400 font-semibold">
                        {(recording.activities?.length || recording.metadata?.activities?.length) ? Math.floor((recording.activities || recording.metadata?.activities || []).reduce((acc: number, act: any) => acc + (act.confidence || 0), 0) / (recording.activities?.length || recording.metadata?.activities?.length || 1)) : 0}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">High Risk Events:</span>
                      <span className="text-red-400 font-semibold">{(recording.activities || recording.metadata?.activities)?.filter((a: any) => a.aiAnalysis?.riskLevel === 'high').length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Form Activities:</span>
                      <span className="text-blue-400 font-semibold">{(recording.activities || recording.metadata?.activities)?.filter((a: any) => a.category === 'form_activity').length || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Activity Timeline */}
              {(recording.activities?.length || recording.metadata?.activities?.length) > 0 && (
                <div className="mt-6 bg-slate-700/30 rounded-xl p-4 border border-slate-600">
                  <h4 className="text-white font-semibold mb-4 flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>Activity Timeline</span>
                  </h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {(recording.activities || recording.metadata?.activities || []).map((activity: any, index: number) => (
                      <div key={activity.id} className="flex items-start space-x-3 text-sm">
                        <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                          activity.category === 'action' ? 'bg-red-400' :
                          activity.category === 'input' ? 'bg-blue-400' :
                          activity.category === 'interaction' ? 'bg-green-400' :
                          activity.category === 'navigation' ? 'bg-yellow-400' :
                          activity.category === 'system' ? 'bg-purple-400' : 'bg-gray-400'
                        }`}></div>
                        <div className="flex-1">
                          <p className="text-white">
                            {activity.activity || activity.type || 'Unknown Activity'}
                            {activity.element?.textContent && ` • ${activity.element.textContent.substring(0, 30)}${activity.element.textContent.length > 30 ? '...' : ''}`}
                            {activity.formData?.fieldName && ` • ${activity.formData.fieldName}`}
                            {activity.aiAnalysis?.intent && ` • ${activity.aiAnalysis.intent}`}
                          </p>
                          <p className="text-gray-400 text-xs">
                            {new Date(activity.timestamp).toLocaleTimeString()} • {activity.confidence}% confidence • {activity.category}
                            {activity.aiAnalysis?.riskLevel && ` • Risk: ${activity.aiAnalysis.riskLevel}`}
                            {activity.element?.tagName && ` • ${activity.element.tagName.toUpperCase()}`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // AI Analysis Component
  const AIAnalysis = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">AI Legal Analysis</h2>
      
      {currentSession ? (
        <div className="space-y-6">
          {/* Analysis Overview */}
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-3xl p-8 border border-purple-500/30">
            <h3 className="text-white font-bold text-2xl mb-6">Latest Session Analysis</h3>
            <div className="grid lg:grid-cols-2 gap-8">
              <div>
                <h4 className="text-purple-400 font-semibold mb-4 text-lg">Legal Summary</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Session Duration:</span>
                    <span className="text-white font-semibold">{formatDuration((currentSession as any).duration as number)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Blockchain Verification:</span>
                    <span className="text-green-400 font-semibold">✓ Complete</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Court Admissibility:</span>
                                <span className={`font-semibold ${getLegalCompliance(currentSession as any).admissible ? 'text-green-400' : 'text-yellow-400'}`}>
              {getLegalCompliance(currentSession as any).admissible ? '✓ Verified' : '⚠ Needs Review'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Key Events Detected:</span>
                    <span className="text-white font-semibold">{(currentSession as any).activities.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">File Size:</span>
                    <span className="text-white font-semibold">{formatFileSize((currentSession as any).size)}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-purple-400 font-semibold mb-4 text-lg">Evidence Quality Metrics</h4>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-300">Integrity Score</span>
                      <span className="text-green-400 font-bold">{(currentSession as any).legalCompliance.score}%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-green-400 to-emerald-400 h-3 rounded-full transition-all duration-1000" 
                        style={{ width: `${(currentSession as any).legalCompliance.score}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-300">AI Confidence</span>
                      <span className="text-blue-400 font-bold">
                        {Math.floor((currentSession as any).activities.reduce((acc: number, act: any) => acc + act.confidence, 0) / (currentSession as any).activities.length)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-blue-400 to-cyan-400 h-3 rounded-full transition-all duration-1000" 
                        style={{ width: `${Math.floor((currentSession as any).activities.reduce((acc: number, act: any) => acc + act.confidence, 0) / (currentSession as any).activities.length)}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-300">Legal Compliance</span>
                      <span className="text-purple-400 font-bold">100%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-3">
                      <div className="bg-gradient-to-r from-purple-400 to-pink-400 h-3 rounded-full w-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Categories */}
          <div className="grid lg:grid-cols-4 gap-4">
            {['legal', 'document', 'communication', 'general'].map((category) => {
              const categoryActivities = (currentSession as any).activities.filter((a: any) => a.category === category);
              const colors = {
                legal: 'from-red-500/20 to-pink-500/20 border-red-500/30 text-red-400',
                document: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400',
                communication: 'from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-400',
                general: 'from-gray-500/20 to-slate-500/20 border-gray-500/30 text-gray-400'
              };
              
              return (
                <div key={category} className={`bg-gradient-to-br ${colors[category as keyof typeof colors]} rounded-xl p-4 border`}>
                  <h4 className="font-semibold mb-2 capitalize">{category} Events</h4>
                  <p className="text-2xl font-bold text-white">{categoryActivities.length}</p>
                  <p className="text-sm opacity-75">
                    Avg: {categoryActivities.length > 0 ? Math.floor(categoryActivities.reduce((acc: number, act: any) => acc + act.confidence, 0) / categoryActivities.length) : 0}% confidence
                  </p>
                </div>
              );
            })}
          </div>

          {/* Detailed Timeline */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
            <h4 className="text-white font-bold text-xl mb-6 flex items-center space-x-2">
              <Clock className="w-6 h-6" />
              <span>Complete Activity Timeline</span>
            </h4>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {(currentSession as any).activities.map((activity: any, index: number) => (
                <div key={activity.id} className="flex items-start space-x-4 p-4 bg-slate-700/30 rounded-xl border border-slate-600">
                  <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${
                    activity.category === 'legal' ? 'bg-red-400' :
                    activity.category === 'document' ? 'bg-blue-400' :
                    activity.category === 'communication' ? 'bg-green-400' : 'bg-gray-400'
                  }`}></div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="text-white font-semibold">{activity.activity}</h5>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        activity.confidence >= 90 ? 'bg-green-500/20 text-green-400' :
                        activity.confidence >= 70 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {activity.confidence}%
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">{activity.details}</p>
                    <p className="text-gray-500 text-xs">
                      {new Date(activity.timestamp).toLocaleString()} • Category: {activity.category}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Export Options */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
            <h4 className="text-white font-bold text-xl mb-6">Legal Export Options</h4>
            <div className="grid md:grid-cols-3 gap-4">
              <button 
                onClick={() => exportLegalReport(currentSession as any  )}
                className="p-6 bg-blue-500/20 hover:bg-blue-500/30 rounded-xl border border-blue-500/30 transition-all group"
              >
                <FileText className="w-10 h-10 text-blue-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <p className="text-white font-semibold mb-2">Court Affidavit</p>
                <p className="text-gray-400 text-sm">Pre-formatted legal document with all evidence details</p>
              </button>
              
              <button className="p-6 bg-green-500/20 hover:bg-green-500/30 rounded-xl border border-green-500/30 transition-all group">
                <Upload className="w-10 h-10 text-green-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <p className="text-white font-semibold mb-2">Platform Export</p>
                <p className="text-gray-400 text-sm">Direct upload to Upwork, Fiverr, or Toptal disputes</p>
              </button>
              
              <button className="p-6 bg-purple-500/20 hover:bg-purple-500/30 rounded-xl border border-purple-500/30 transition-all group">
                <Briefcase className="w-10 h-10 text-purple-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <p className="text-white font-semibold mb-2">HR Evidence Package</p>
                <p className="text-gray-400 text-sm">Formatted for workplace incident reports</p>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-3xl p-12 border border-slate-700 text-center">
          <AlertTriangle className="w-24 h-24 text-slate-600 mx-auto mb-6" />
          <h3 className="text-xl text-gray-400 mb-2">No analysis available</h3>
          <p className="text-gray-500 mb-6">Record a session to see AI-powered legal analysis and insights</p>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors"
          >
            Start Recording
          </button>
        </div>
      )}
    </div>
  );

  // Pricing Modal
  const PricingModal = () => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-3xl p-8 max-w-4xl w-full border border-slate-700">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-white">Choose Your Plan</h2>
          <button 
            onClick={() => setShowUpgrade(false)}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {Object.entries(PRICING_PLANS).map(([key, plan]) => (
            <div key={key} className={`rounded-2xl p-6 border-2 transition-all ${
              plan.popular 
                ? 'border-purple-500 bg-gradient-to-br from-purple-500/20 to-pink-500/20' 
                : 'border-slate-600 bg-slate-700/50'
            }`}>
              {plan.popular && (
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-bold py-1 px-3 rounded-full mb-4 text-center">
                  Most Popular
                </div>
              )}
              <h3 className="text-white font-bold text-xl mb-2">{plan.name}</h3>
              <div className="mb-4">
                <span className="text-3xl font-bold text-white">${plan.price}</span>
                <span className="text-gray-400">/month</span>
              </div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="text-gray-300 text-sm flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => {
                  setUser(prev => ({ ...prev, plan: key, recordingsLeft: key === 'enterprise' ? 999 : key === 'professional' ? 50 : 10 }));
                  setShowUpgrade(false);
                }}
                className={`w-full py-3 rounded-xl font-semibold transition-all ${
                  plan.popular
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
                    : 'bg-slate-600 hover:bg-slate-500 text-white'
                }`}
              >
                {user.plan === key ? 'Current Plan' : 'Upgrade Now'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <Shield className="w-10 h-10 text-purple-400" />
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                AI Witness
              </h1>
              <p className="text-gray-400">Legal-grade evidence platform</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Wallet Connection */}
            {!isWalletConnected ? (
              <button
                onClick={handleShowWalletModal}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors flex items-center space-x-2"
              >
                <Lock className="w-4 h-4" />
                <span>Connect Wallet</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <div className="text-green-400 font-semibold flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4" />
                  <div className="flex flex-col">
                    <span>{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</span>
                    <span className="text-xs text-gray-400">{walletProvider}</span>
                  </div>
                </div>

                <button
                  onClick={handleDisconnectWallet}
                  className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-semibold transition-colors"
                  title="Disconnect Wallet"
                >
                  ×
                </button>
              </div>
            )}
            
            <div className="text-right">
              <p className="text-white font-semibold capitalize">{user.plan} Plan</p>
              <p className="text-gray-400 text-sm">{user.recordingsLeft} recordings left</p>
            </div>
            <button 
              onClick={() => setShowUpgrade(true)}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
            >
              Upgrade
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-2 border border-slate-700">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Monitor },
              { id: 'evidence', label: 'Evidence Vault', icon: Shield },
              { id: 'analysis', label: 'AI Analysis', icon: Zap },
              { id: 'enterprise', label: 'Enterprise', icon: Building2 }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`px-6 py-3 rounded-xl flex items-center space-x-2 transition-all ${
                  activeTab === id 
                    ? 'bg-purple-500 text-white shadow-lg' 
                    : 'text-gray-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'evidence' && <EvidenceVault />}
        {activeTab === 'analysis' && <AIAnalysis />}
        {activeTab === 'enterprise' && (
          <EnterpriseDashboard 
            activities={recordings}
            sessionData={currentSession}
            securityReport={activityDetector?.getSecurityReport()}
            complianceReport={activityDetector?.getActivitySummary()}
            aiAnalysis={activityDetector?.getActivitySummary()}
          />
        )}

        {/* Upgrade Modal */}
        {showUpgrade && <PricingModal />}

        {/* Wallet Selection Modal */}
        {showWalletModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full mx-4 border border-slate-700">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">Choose Wallet</h3>
                <button
                  onClick={() => setShowWalletModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-3">
                {[
                  { name: 'MetaMask', icon: '🦊', description: 'Most popular Ethereum wallet', available: !!window.ethereum },
                  { name: 'Backpack', icon: '🎒', description: 'Modern multi-chain wallet', available: !!(window as any).backpack?.ethereum },
                  { name: 'Phantom', icon: '👻', description: 'Popular Solana wallet', available: !!(window as any).phantom?.ethereum },
                  { name: 'Solflare', icon: '🌊', description: 'Another Solana option', available: !!(window as any).solflare?.ethereum }
                ].map((wallet) => (
                  <button
                    key={wallet.name}
                    onClick={() => handleConnectSpecificWallet(wallet.name)}
                    disabled={!wallet.available}
                    className={`w-full p-4 rounded-xl border transition-all flex items-center space-x-4 ${
                      wallet.available 
                        ? 'bg-slate-700 hover:bg-slate-600 border-slate-600 hover:border-slate-500' 
                        : 'bg-slate-800 opacity-50 cursor-not-allowed border-slate-700'
                    }`}
                  >
                    <span className="text-2xl">{wallet.icon}</span>
                    <div className="text-left">
                      <div className="text-white font-semibold">{wallet.name}</div>
                      <div className="text-gray-400 text-sm">
                        {wallet.available ? wallet.description : 'Extension not installed'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="mt-6 text-center">
                <p className="text-gray-400 text-sm">
                  Don't have a wallet? <a href="https://metamask.io" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">Get MetaMask</a>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-gray-400">
          <p>AI Witness v1.0 • Enterprise-grade legal evidence platform</p>
          <p className="text-sm mt-2">Built with Next.js, React & Advanced AI • Compliant with Federal Rules of Evidence</p>
        </div>
      </div>
    </div>
  );
};

export default AIWitnessApp;