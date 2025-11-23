# RepoDoc PR Setup Guide

This guide will help you set up and deploy RepoDoc PR from scratch.

## Local Development Setup

### Step 1: Create GitHub OAuth App

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: RepoDoc PR (or your preferred name)
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback`
4. Click "Register application"
5. Copy the **Client ID**
6. Click "Generate a new client secret" and copy the **Client Secret**

### Step 2: Set Up Neon Database

1. Go to [neon.tech](https://neon.tech) and sign up
2. Create a new project
3. Copy the connection string (starts with `postgresql://`)
4. Keep this handy for the next step

### Step 3: Configure Environment Variables

Create a `.env.local` file in the project root:

\`\`\`bash
# GitHub OAuth
GITHUB_CLIENT_ID=your_client_id_here
GITHUB_CLIENT_SECRET=your_client_secret_here

# Session Secret (generate a random string)
SESSION_SECRET=your_random_secret_at_least_32_chars

# Database
DATABASE_URL=postgresql://your_neon_connection_string

# OpenRouter (Optional)
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
\`\`\`

To generate a secure SESSION_SECRET, run:
\`\`\`bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
\`\`\`

### Step 4: Initialize Database

The database tables will be created when you first run the application. You can also manually run the SQL script:

\`\`\`bash
# If you have psql installed
psql $DATABASE_URL -f scripts/001-create-tables.sql
\`\`\`

Or execute the SQL directly in the Neon console.

### Step 5: Install and Run

\`\`\`bash
npm install
npm run dev
\`\`\`

Visit `http://localhost:3000` and sign in with GitHub!

## Production Deployment (Vercel)

### Step 1: Push to GitHub

\`\`\`bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/repodoc-pr.git
git push -u origin main
\`\`\`

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure environment variables in Vercel:
   - Add all variables from `.env.local`
5. Click "Deploy"

### Step 3: Update GitHub OAuth Callback

1. Go back to your GitHub OAuth App settings
2. Update the callback URL to: `https://your-app.vercel.app/api/auth/callback`
3. Save changes

### Step 4: Connect Neon Integration (Optional)

For automatic database management:
1. In Vercel project settings, go to "Integrations"
2. Add Neon integration
3. Link your Neon project

## OpenRouter Integration (Optional)

To enable AI-enhanced documentation generation:

### Step 1: Get OpenRouter API Key

1. Sign up at [openrouter.ai](https://openrouter.ai)
2. Navigate to the "Keys" section
3. Click "Create Key"
4. Copy the API key (starts with `sk-or-v1-`)

### Step 2: Add to Environment Variables

Add to your `.env.local` file:
\`\`\`bash
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
\`\`\`

For production (Vercel), add these in your project settings under Environment Variables.

### Step 3: How It Works

The application automatically:
- Detects if OPENROUTER_API_KEY is present
- Uses Claude 3.5 Sonnet for intelligent documentation generation
- Falls back to template-based generation if API fails or key is missing
- Logs generation mode in console (check for "[v0]" prefixed messages)

### Step 4: Cost Considerations

- OpenRouter charges per token used
- Claude 3.5 Sonnet pricing:
  - Input: ~$3 per 1M tokens
  - Output: ~$15 per 1M tokens
- Average documentation generation: 2,000-4,000 tokens
- Estimated cost: $0.05-$0.10 per generation
- Template-based generation is always free

### Step 5: Testing

1. Generate documentation for a repository
2. Check your browser console for logs:
   - `[v0] Attempting AI-powered README generation with OpenRouter...`
   - `[v0] AI README generation successful`
3. If you see these messages, AI generation is working!

### Customizing AI Models

To use a different model, edit `lib/openrouter.ts`:
\`\`\`typescript
// Default model
await generateCompletion(messages, "anthropic/claude-3.5-sonnet")

// Alternative models
await generateCompletion(messages, "openai/gpt-4")
await generateCompletion(messages, "meta-llama/llama-3-70b")
\`\`\`

See [OpenRouter Models](https://openrouter.ai/models) for all available options.

## Troubleshooting

### "Unauthorized" Error
- Check that your GitHub OAuth credentials are correct
- Verify the callback URL matches your deployment URL

### Database Connection Error
- Ensure DATABASE_URL is correctly formatted
- Check Neon project is active and accessible

### PR Creation Fails
- Verify the GitHub user has write access to the repository
- Check that the OAuth app has `repo` scope enabled

## Next Steps

- Customize the documentation templates in `lib/generator.ts`
- Add more language/framework detection logic
- Integrate OpenRouter for AI-enhanced generation
- Add custom styling and branding
