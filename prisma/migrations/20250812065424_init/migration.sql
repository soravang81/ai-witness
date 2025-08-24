-- CreateEnum
CREATE TYPE "public"."Plan" AS ENUM ('FREELANCER', 'PROFESSIONAL', 'ENTERPRISE');

-- CreateEnum
CREATE TYPE "public"."RecordingStatus" AS ENUM ('PROCESSING', 'COMPLETED', 'FAILED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "public"."ActivityCategory" AS ENUM ('LEGAL', 'DOCUMENT', 'COMMUNICATION', 'FINANCIAL', 'GENERAL');

-- CreateEnum
CREATE TYPE "public"."ReportType" AS ENUM ('COURT_AFFIDAVIT', 'UPWORK_DISPUTE', 'HR_INCIDENT', 'CUSTOM');

-- CreateEnum
CREATE TYPE "public"."Permission" AS ENUM ('READ_RECORDINGS', 'CREATE_RECORDINGS', 'DELETE_RECORDINGS', 'GENERATE_REPORTS', 'MANAGE_USERS');

-- CreateTable
CREATE TABLE "public"."users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "passwordHash" TEXT NOT NULL,
    "plan" "public"."Plan" NOT NULL DEFAULT 'FREELANCER',
    "recordingsLeft" INTEGER NOT NULL DEFAULT 10,
    "subscriptionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."recordings" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT,
    "duration" INTEGER NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "format" TEXT NOT NULL DEFAULT 'webm',
    "quality" TEXT NOT NULL DEFAULT 'HD 1080p',
    "status" "public"."RecordingStatus" NOT NULL DEFAULT 'PROCESSING',
    "videoUrl" TEXT,
    "thumbnailUrl" TEXT,
    "blockchainHash" TEXT NOT NULL,
    "ethereumTxHash" TEXT,
    "ipfsHash" TEXT,
    "recordingStarted" TIMESTAMP(3) NOT NULL,
    "recordingEnded" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recordings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."recording_metadata" (
    "id" TEXT NOT NULL,
    "recordingId" TEXT NOT NULL,
    "userAgent" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "screenResolution" TEXT NOT NULL,
    "colorDepth" INTEGER NOT NULL,
    "pixelRatio" DOUBLE PRECISION NOT NULL,
    "ipAddress" TEXT NOT NULL,
    "isp" TEXT,
    "location" TEXT,
    "coordinates" JSONB,
    "consentProvided" BOOLEAN NOT NULL DEFAULT true,
    "jurisdictionCompliant" BOOLEAN NOT NULL DEFAULT true,
    "dataRetentionPolicy" TEXT NOT NULL DEFAULT '7 years',
    "encryptionLevel" TEXT NOT NULL DEFAULT 'AES-256',
    "integrityScore" INTEGER NOT NULL DEFAULT 0,
    "complianceScore" INTEGER NOT NULL DEFAULT 0,
    "admissible" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "recording_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."activities" (
    "id" TEXT NOT NULL,
    "recordingId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "activity" TEXT NOT NULL,
    "details" TEXT,
    "category" "public"."ActivityCategory" NOT NULL,
    "confidence" INTEGER NOT NULL,
    "windowTitle" TEXT,
    "processName" TEXT,
    "url" TEXT,
    "keywordMatches" TEXT[],

    CONSTRAINT "activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."legal_reports" (
    "id" TEXT NOT NULL,
    "recordingId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reportType" "public"."ReportType" NOT NULL,
    "caseId" TEXT,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "affidavit" TEXT,
    "summary" TEXT,
    "keyFindings" JSONB,
    "downloaded" BOOLEAN NOT NULL DEFAULT false,
    "downloadedAt" TIMESTAMP(3),
    "exportFormat" TEXT NOT NULL DEFAULT 'json',

    CONSTRAINT "legal_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."api_keys" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "permissions" "public"."Permission"[],
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "lastUsed" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "api_keys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."blockchain_transactions" (
    "id" TEXT NOT NULL,
    "recordingId" TEXT,
    "txHash" TEXT NOT NULL,
    "blockNumber" INTEGER,
    "gasUsed" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "network" TEXT NOT NULL DEFAULT 'ethereum',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmedAt" TIMESTAMP(3),

    CONSTRAINT "blockchain_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "recordings_sessionId_key" ON "public"."recordings"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "recordings_blockchainHash_key" ON "public"."recordings"("blockchainHash");

-- CreateIndex
CREATE UNIQUE INDEX "recording_metadata_recordingId_key" ON "public"."recording_metadata"("recordingId");

-- CreateIndex
CREATE UNIQUE INDEX "api_keys_keyHash_key" ON "public"."api_keys"("keyHash");

-- CreateIndex
CREATE UNIQUE INDEX "blockchain_transactions_txHash_key" ON "public"."blockchain_transactions"("txHash");

-- AddForeignKey
ALTER TABLE "public"."recordings" ADD CONSTRAINT "recordings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."recording_metadata" ADD CONSTRAINT "recording_metadata_recordingId_fkey" FOREIGN KEY ("recordingId") REFERENCES "public"."recordings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."activities" ADD CONSTRAINT "activities_recordingId_fkey" FOREIGN KEY ("recordingId") REFERENCES "public"."recordings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."legal_reports" ADD CONSTRAINT "legal_reports_recordingId_fkey" FOREIGN KEY ("recordingId") REFERENCES "public"."recordings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."legal_reports" ADD CONSTRAINT "legal_reports_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."api_keys" ADD CONSTRAINT "api_keys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
