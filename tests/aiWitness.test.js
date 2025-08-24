const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AIWitnessEvidence", function () {
    let contract;
    let owner;
    let recorder;
    let verifier;
    let user;

    beforeEach(async function () {
        [owner, recorder, verifier, user] = await ethers.getSigners();
        
        const AIWitnessEvidence = await ethers.getContractFactory("AIWitnessEvidence");
        contract = await AIWitnessEvidence.deploy();
        await contract.deployed();
        
        // Authorize recorder and verifier
        await contract.authorizeRecorder(recorder.address);
        await contract.authorizeVerifier(verifier.address);
    });

    describe("Evidence Recording", function () {
        it("Should record evidence successfully", async function () {
            const recordingId = "test-recording-1";
            const evidenceHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("test evidence"));
            const metadataIPFS = "QmTestHash123";
            const fee = ethers.utils.parseEther("0.001");

            await expect(
                contract.connect(recorder).recordEvidence(recordingId, evidenceHash, metadataIPFS, { value: fee })
            ).to.emit(contract, "EvidenceRecorded")
            .withArgs(recordingId, evidenceHash, recorder.address, anyValue, metadataIPFS);

            const evidence = await contract.getEvidence(recordingId);
            expect(evidence.evidenceHash).to.equal(evidenceHash);
            expect(evidence.recorder).to.equal(recorder.address);
            expect(evidence.metadataIPFS).to.equal(metadataIPFS);
        });

        it("Should fail with insufficient fee", async function () {
            const recordingId = "test-recording-2";
            const evidenceHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("test evidence"));
            const metadataIPFS = "QmTestHash123";
            const insufficientFee = ethers.utils.parseEther("0.0001");

            await expect(
                contract.connect(recorder).recordEvidence(recordingId, evidenceHash, metadataIPFS, { value: insufficientFee })
            ).to.be.revertedWith("Insufficient fee");
        });

        it("Should fail if not authorized recorder", async function () {
            const recordingId = "test-recording-3";
            const evidenceHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("test evidence"));
            const metadataIPFS = "QmTestHash123";
            const fee = ethers.utils.parseEther("0.001");

            await expect(
                contract.connect(user).recordEvidence(recordingId, evidenceHash, metadataIPFS, { value: fee })
            ).to.be.revertedWith("Not authorized to record");
        });
    });

    describe("Evidence Verification", function () {
        beforeEach(async function () {
            const recordingId = "test-recording-verify";
            const evidenceHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("test evidence"));
            const metadataIPFS = "QmTestHash123";
            const fee = ethers.utils.parseEther("0.001");

            await contract.connect(recorder).recordEvidence(recordingId, evidenceHash, metadataIPFS, { value: fee });
        });

        it("Should verify evidence correctly", async function () {
            const recordingId = "test-recording-verify";
            const evidenceHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("test evidence"));

            const isValid = await contract.connect(verifier).verifyEvidence(recordingId, evidenceHash);
            expect(isValid).to.be.true;

            const hasVerified = await contract.hasVerified(recordingId, verifier.address);
            expect(hasVerified).to.be.true;
        });

        it("Should return false for invalid hash", async function () {
            const recordingId = "test-recording-verify";
            const wrongHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("wrong evidence"));

            const isValid = await contract.connect(verifier).verifyEvidence(recordingId, wrongHash);
            expect(isValid).to.be.false;
        });
    });

    describe("Legal Reports", function () {
        beforeEach(async function () {
            const recordingId = "test-recording-report";
            const evidenceHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("test evidence"));
            const metadataIPFS = "QmTestHash123";
            const fee = ethers.utils.parseEther("0.001");

            await contract.connect(recorder).recordEvidence(recordingId, evidenceHash, metadataIPFS, { value: fee });
        });

        it("Should generate legal report successfully", async function () {
            const recordingId = "test-recording-report";
            const reportType = "COURT_AFFIDAVIT";
            const reportIPFS = "QmReportHash456";

            await expect(
                contract.connect(recorder).generateLegalReport(recordingId, reportType, reportIPFS)
            ).to.emit(contract, "LegalReportGenerated")
            .withArgs(recordingId, reportType, reportIPFS, anyValue);

            const reports = await contract.getLegalReports(recordingId);
            expect(reports.reportTypes[0]).to.equal(reportType);
            expect(reports.reportIPFSHashes[0]).to.equal(reportIPFS);
            expect(reports.generators[0]).to.equal(recorder.address);
        });
    });

    describe("Access Control", function () {
        it("Should authorize and revoke recorders", async function () {
            await contract.authorizeRecorder(user.address);
            expect(await contract.authorizedRecorders(user.address)).to.be.true;

            await contract.revokeRecorder(user.address);
            expect(await contract.authorizedRecorders(user.address)).to.be.false;
        });

        it("Should not allow non-owner to authorize", async function () {
            await expect(
                contract.connect(user).authorizeRecorder(user.address)
            ).to.be.revertedWith("Ownable: caller is not the owner");
        });
    });

    describe("Batch Operations", function () {
        it("Should batch record multiple evidence pieces", async function () {
            const recordingIds = ["batch-1", "batch-2", "batch-3"];
            const evidenceHashes = [
                ethers.utils.keccak256(ethers.utils.toUtf8Bytes("evidence 1")),
                ethers.utils.keccak256(ethers.utils.toUtf8Bytes("evidence 2")),
                ethers.utils.keccak256(ethers.utils.toUtf8Bytes("evidence 3"))
            ];
            const metadataHashes = ["QmHash1", "QmHash2", "QmHash3"];
            const totalFee = ethers.utils.parseEther("0.003");

            await expect(
                contract.connect(recorder).batchRecordEvidence(recordingIds, evidenceHashes, metadataHashes, { value: totalFee })
            ).to.emit(contract, "EvidenceRecorded");

            // Verify all evidence was recorded
            for (let i = 0; i < recordingIds.length; i++) {
                const evidence = await contract.getEvidence(recordingIds[i]);
                expect(evidence.evidenceHash).to.equal(evidenceHashes[i]);
            }
        });
    });
});