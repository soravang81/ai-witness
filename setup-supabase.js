#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 AI Witness - Supabase Setup\n');
console.log('This script will help you configure your Supabase project for AI Witness.\n');

async function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function setupSupabase() {
  try {
    console.log('📋 Step 1: Supabase Project Setup');
    console.log('If you haven\'t created a Supabase project yet:');
    console.log('1. Go to https://supabase.com/');
    console.log('2. Sign up or log in');
    console.log('3. Create a new project');
    console.log('4. Wait for the project to be ready\n');

    const hasProject = await askQuestion('Do you have a Supabase project ready? (y/n): ');
    
    if (hasProject.toLowerCase() !== 'y') {
      console.log('\n❌ Please create a Supabase project first and then run this script again.');
      console.log('Visit: https://supabase.com/');
      rl.close();
      return;
    }

    console.log('\n📋 Step 2: Get Your Project Credentials');
    console.log('1. Go to your Supabase project dashboard');
    console.log('2. Navigate to Settings > API');
    console.log('3. Copy the Project URL and anon/public key\n');

    const supabaseUrl = await askQuestion('Enter your Supabase Project URL (e.g., https://your-project.supabase.co): ');
    const supabaseAnonKey = await askQuestion('Enter your Supabase anon/public key: ');

    if (!supabaseUrl || !supabaseAnonKey) {
      console.log('\n❌ Both URL and key are required. Please try again.');
      rl.close();
      return;
    }

    // Create .env.local file
    const envContent = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${supabaseAnonKey}

# AI Witness Configuration
# These values will be used by the application to connect to your Supabase project
`;

    const envPath = path.join(__dirname, '.env.local');
    
    try {
      fs.writeFileSync(envPath, envContent);
      console.log('\n✅ Created .env.local file with your Supabase credentials');
    } catch (error) {
      console.log('\n⚠️ Could not create .env.local file automatically.');
      console.log('Please create it manually with the following content:');
      console.log('\n' + envContent);
    }

    console.log('\n📋 Step 3: Database Setup');
    console.log('You need to set up your Supabase database with the required tables and storage.');
    console.log('1. Go to your Supabase project dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and paste the contents of supabase-setup.sql');
    console.log('4. Run the script to create the required tables and storage bucket\n');

    const setupDatabase = await askQuestion('Would you like to see the database setup script? (y/n): ');
    
    if (setupDatabase.toLowerCase() === 'y') {
      const setupScriptPath = path.join(__dirname, 'supabase-setup.sql');
      if (fs.existsSync(setupScriptPath)) {
        console.log('\n📄 Database Setup Script (supabase-setup.sql):');
        console.log('=' .repeat(50));
        console.log(fs.readFileSync(setupScriptPath, 'utf8'));
        console.log('=' .repeat(50));
      } else {
        console.log('\n❌ supabase-setup.sql file not found. Please check the project files.');
      }
    }

    console.log('\n📋 Step 4: Storage Bucket Setup');
    console.log('1. Go to Storage in your Supabase dashboard');
    console.log('2. Create a new bucket called "recordings"');
    console.log('3. Set the bucket to public');
    console.log('4. The setup script will create the necessary policies\n');

    console.log('\n🎉 Setup Complete!');
    console.log('Next steps:');
    console.log('1. Run the database setup script in Supabase SQL Editor');
    console.log('2. Create the storage bucket');
    console.log('3. Restart your development server: npm run dev');
    console.log('4. Test the application\n');

    console.log('🔗 Useful Links:');
    console.log('- Supabase Dashboard: https://supabase.com/dashboard');
    console.log('- AI Witness Documentation: Check the README.md file');
    console.log('- Troubleshooting: Check DATABASE_SETUP.md file');

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

setupSupabase(); 