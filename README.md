# AI Witness - Legal-Grade Screen Recording Platform

AI Witness is a Next.js application that provides legal-grade screen recording with blockchain verification and AI-powered evidence analysis. Recordings are securely stored in Supabase Storage with comprehensive metadata tracking.

## Features

- 🔒 **Legal-Grade Recording**: Blockchain-verified timestamps and tamper-proof evidence
- 🤖 **AI Analysis**: Automated activity detection and legal compliance validation
- ☁️ **Supabase Storage**: Secure cloud storage for all recordings
- 📊 **Evidence Vault**: Organized storage with detailed metadata
- 🎯 **Court Admissible**: Compliant with Federal Rules of Evidence
- 💼 **Professional Plans**: Freelancer, Professional, and Enterprise tiers

## Getting Started

### Prerequisites

- Node.js 18+ 
- Supabase project with Storage and Database enabled

### Supabase Setup

1. **Create a Supabase Project**:
   - Go to [Supabase Console](https://supabase.com/)
   - Create a new project or select an existing one

2. **Enable Services**:
   - Go to **Storage** and create a 'recordings' bucket
   - Go to **Database** and create the recordings table
   - Set up Row Level Security (RLS) policies as needed

3. **Get Configuration**:
   - Go to Settings > API
   - Copy the Project URL and anon/public key

4. **Environment Variables**:
   ```bash
   cp supabase-config.example .env.local
   ```
   Edit `.env.local` with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

### Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
