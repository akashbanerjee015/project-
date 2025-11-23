# RepoDoc PR

> AI-Powered Documentation Generator for GitHub Repositories

RepoDoc PR automatically generates comprehensive README and technical documentation for any GitHub repository and opens a pull request with the generated content.

## Features

- 🔐 **GitHub OAuth Integration** - Secure authentication to access private repositories
- 🤖 **AI-Powered Analysis** - Intelligent repository analysis with framework and language detection
- 📝 **Dual Documentation** - Generate README, Technical Documentation, or both
- 👀 **Live Preview** - Review Markdown documentation before creating PR
- 🚀 **One-Click PR Creation** - Automatically create branches, commit files, and open pull requests
- 💾 **PostgreSQL Database** - Track generations and pull requests using Neon

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Backend**: Next.js API Routes, Server Actions
- **Database**: Neon PostgreSQL (serverless)
- **Authentication**: GitHub OAuth
- **AI**: OpenRouter API (optional - enables AI-powered documentation generation)

## Project Structure

\`\`\`
├── app/
│   ├── api/
│   │   ├── auth/           # GitHub OAuth routes
│   │   ├── generate/       # Documentation generation endpoint
│   │   └── pull-request/   # PR creation endpoint
│   ├── dashboard/          # Main app interface
│   └── page.tsx            # Landing page
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── dashboard-content.tsx
│   ├── header.tsx
│   ├── preview-panel.tsx
│   └── repo-form.tsx
├── lib/
│   ├── auth.ts             # Authentication logic
│   ├── db.ts               # Database helpers
│   ├── generator.ts        # Documentation generation
│   └── github.ts           # GitHub API client
├── scripts/
│   └── 001-create-tables.sql  # Database schema
└── types/
    └── index.ts            # TypeScript interfaces
\`\`\`

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (Neon recommended)
- GitHub OAuth App credentials

### Setup

1. **Clone the repository**
   \`\`\`bash
   git clone https://github.com/yourusername/repodoc-pr.git
   cd repodoc-pr
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local` and fill in your credentials:
   
   \`\`\`bash
   cp .env.example .env.local
   \`\`\`

4. **Create GitHub OAuth App**
   
   - Go to GitHub Settings → Developer settings → OAuth Apps
   - Create new OAuth App with:
     - Homepage URL: `http://localhost:3000`
     - Authorization callback URL: `http://localhost:3000/api/auth/callback`
   - Copy Client ID and Client Secret to `.env.local`

5. **Set up Neon Database**
   
   - Create a Neon project at [neon.tech](https://neon.tech)
   - Copy connection string to `DATABASE_URL` in `.env.local`
   - Run the database setup script

6. **Run the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

7. **Open the app**
   
   Visit [http://localhost:3000](http://localhost:3000)

## Usage

1. **Sign in with GitHub** - Authenticate to access your repositories
2. **Enter Repository URL** - Paste any GitHub repo URL (public or private)
3. **Select Output Type** - Choose README, Technical Docs, or both
4. **Generate** - Click to analyze the repository and generate documentation
5. **Review Preview** - Check the generated Markdown in tabs
6. **Create PR** - Click to automatically create a pull request with your docs

## Database Schema

The application uses four main tables:

- **users** - GitHub user profiles and access tokens
- **repositories** - Analyzed repository records
- **generations** - Documentation generation history
- **pull_requests** - Created PR tracking

See `scripts/001-create-tables.sql` for the complete schema.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GITHUB_CLIENT_ID` | GitHub OAuth App Client ID | Yes |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App Client Secret | Yes |
| `SESSION_SECRET` | Secret key for session signing | Yes |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `OPENROUTER_API_KEY` | OpenRouter API key for AI-enhanced docs | No |
| `NEXT_PUBLIC_SITE_URL` | Your site URL (for OpenRouter attribution) | No |

## AI-Powered Documentation (Optional)

RepoDoc PR supports two modes of documentation generation:

### Template-Based (Default)
Uses intelligent heuristics and templates to generate documentation based on repository structure, dependencies, and detected frameworks. Works out-of-the-box without any API keys.

### AI-Enhanced (Optional)
Integrates with OpenRouter to use advanced language models (Claude 3.5 Sonnet by default) for more contextual and detailed documentation generation.

**To enable AI-powered generation:**

1. Get an API key from [OpenRouter](https://openrouter.ai/)
2. Add `OPENROUTER_API_KEY` to your `.env.local` file
3. The app will automatically use AI when available, falling back to templates on any errors

**Supported Models:**
- Anthropic Claude 3.5 Sonnet (default)
- OpenAI GPT-4
- And all other models available via OpenRouter

## API Endpoints

- `GET /api/auth/github` - Initiate GitHub OAuth
- `GET /api/auth/callback` - Handle OAuth callback
- `POST /api/auth/logout` - Sign out user
- `POST /api/generate` - Generate documentation
- `POST /api/pull-request` - Create PR with docs

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - See LICENSE file for details

## Built With

- [Next.js](https://nextjs.org) - React Framework
- [Neon](https://neon.tech) - Serverless PostgreSQL
- [shadcn/ui](https://ui.shadcn.com) - UI Components
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [GitHub API](https://docs.github.com/en/rest) - Repository Access
