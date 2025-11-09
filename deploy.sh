#!/bin/bash

# KALRO Livestock Management System - Deployment Script
# This script helps you deploy the application quickly

echo "🚀 KALRO Livestock Management System - Deployment Helper"
echo "=========================================================="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Prerequisites check passed"
echo ""

# Function to create GitHub repository
create_github_repo() {
    echo "📦 Step 1: Preparing GitHub Repository"
    echo "--------------------------------------"
    read -p "Enter your GitHub username: " github_username
    read -p "Enter repository name (default: kalro-livestock-system): " repo_name
    repo_name=${repo_name:-kalro-livestock-system}
    
    echo ""
    echo "📋 Next steps:"
    echo "1. Go to: https://github.com/new"
    echo "2. Repository name: $repo_name"
    echo "3. Set to PUBLIC"
    echo "4. Don't initialize with README"
    echo "5. Click 'Create repository'"
    echo ""
    read -p "Press Enter when you've created the repository..."
    
    # Initialize git if not already
    if [ ! -d ".git" ]; then
        echo "🔧 Initializing Git repository..."
        git init
        git add .
        git commit -m "Initial commit - KALRO Livestock Management System v2.0"
    fi
    
    # Add remote
    echo "🔗 Adding GitHub remote..."
    git remote remove origin 2>/dev/null
    git remote add origin "https://github.com/$github_username/$repo_name.git"
    
    # Push to GitHub
    echo "📤 Pushing to GitHub..."
    git branch -M main
    git push -u origin main
    
    if [ $? -eq 0 ]; then
        echo "✅ Successfully pushed to GitHub!"
        echo ""
        echo "🎉 Your repository URL:"
        echo "https://github.com/$github_username/$repo_name"
        echo ""
        echo "📋 Share this URL with rocket.new:"
        echo "https://github.com/$github_username/$repo_name"
        echo ""
    else
        echo "❌ Failed to push to GitHub. Please check your credentials."
        exit 1
    fi
}

# Function to deploy to Vercel
deploy_vercel() {
    echo "🚀 Step 2: Deploying to Vercel"
    echo "-------------------------------"
    
    if ! command -v vercel &> /dev/null; then
        echo "📦 Installing Vercel CLI..."
        npm install -g vercel
    fi
    
    echo "🔑 Please login to Vercel..."
    vercel login
    
    echo "🚀 Deploying to production..."
    vercel --prod
    
    if [ $? -eq 0 ]; then
        echo "✅ Successfully deployed to Vercel!"
    else
        echo "❌ Deployment failed. Check the errors above."
        exit 1
    fi
}

# Function to deploy to Netlify
deploy_netlify() {
    echo "🚀 Step 2: Deploying to Netlify"
    echo "--------------------------------"
    
    if ! command -v netlify &> /dev/null; then
        echo "📦 Installing Netlify CLI..."
        npm install -g netlify-cli
    fi
    
    echo "🔑 Please login to Netlify..."
    netlify login
    
    echo "🏗️ Building the project..."
    npm run build
    
    echo "🚀 Deploying to production..."
    netlify deploy --prod
    
    if [ $? -eq 0 ]; then
        echo "✅ Successfully deployed to Netlify!"
    else
        echo "❌ Deployment failed. Check the errors above."
        exit 1
    fi
}

# Function to setup Supabase
setup_supabase() {
    echo "🗄️ Step 3: Supabase Setup"
    echo "-------------------------"
    echo ""
    echo "📋 Supabase Setup Instructions:"
    echo "1. Go to: https://app.supabase.com"
    echo "2. Create a new project (or select existing)"
    echo "3. Go to SQL Editor"
    echo "4. Open file: /supabase/comprehensive-schema.sql"
    echo "5. Copy all SQL code"
    echo "6. Paste in SQL Editor and run"
    echo "7. Go to Settings → API"
    echo "8. Copy your URL and anon key"
    echo ""
    read -p "Press Enter when you've completed Supabase setup..."
    
    read -p "Enter your Supabase URL: " supabase_url
    read -p "Enter your Supabase anon key: " supabase_key
    
    # Create .env file
    echo "📝 Creating .env file..."
    cat > .env << EOF
VITE_SUPABASE_URL=$supabase_url
VITE_SUPABASE_ANON_KEY=$supabase_key
VITE_APP_NAME="KALRO Livestock Management System"
VITE_APP_VERSION="2.0.0"
EOF
    
    echo "✅ Environment variables configured!"
}

# Main menu
echo "What would you like to do?"
echo ""
echo "1) Create GitHub repository and push code"
echo "2) Deploy to Vercel"
echo "3) Deploy to Netlify"
echo "4) Setup Supabase"
echo "5) Full deployment (GitHub + Vercel + Supabase)"
echo "6) Exit"
echo ""
read -p "Enter your choice (1-6): " choice

case $choice in
    1)
        create_github_repo
        ;;
    2)
        deploy_vercel
        ;;
    3)
        deploy_netlify
        ;;
    4)
        setup_supabase
        ;;
    5)
        create_github_repo
        echo ""
        setup_supabase
        echo ""
        deploy_vercel
        echo ""
        echo "🎉 Full deployment complete!"
        ;;
    6)
        echo "👋 Goodbye!"
        exit 0
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "=========================================================="
echo "✅ Deployment steps completed!"
echo ""
echo "📚 Next Steps:"
echo "1. Test your deployed application"
echo "2. Create an admin user in Supabase Authentication"
echo "3. Add the user to the profiles table with Admin role"
echo "4. Share with your team!"
echo ""
echo "📖 For more help, see:"
echo "- README.md - General documentation"
echo "- DEPLOYMENT_GUIDE.md - Detailed deployment guide"
echo "- ROCKET_NEW_GUIDE.md - rocket.new integration"
echo ""
echo "🎉 Happy deploying!"
