# CodePrep AI - Coding Interview Preparation Platform

An AI-powered platform for coding interview preparation with personalized questions, real-time feedback, and mock interviews.

## Features

- 🤖 AI-generated coding questions using Gemini AI
- 💻 Interactive code editor with syntax highlighting
- 📊 Progress tracking and analytics
- 🎯 Mock interview simulations
- 📚 Personal question library
- 🔐 Secure authentication with Supabase

## Tech Stack

- **Frontend:** Next.js 15, React 19, TypeScript
- **Styling:** Tailwind CSS, shadcn/ui
- **Backend:** Supabase (Auth + Database)
- **AI:** Google Gemini API
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Google AI API key

### Installation

1. Clone the repository:
\`\`\`bash
git clone https://github.com/yourusername/codeprep-ai.git
cd codeprep-ai
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Set up environment variables:
\`\`\`bash
cp .env.example .env.local
\`\`\`

Fill in your Supabase and API credentials.

4. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Database Setup

1. Go to your Supabase dashboard
2. Run the SQL scripts from the `scripts/` folder:
   - `scripts/create-tables.sql`
   - `scripts/create-functions.sql`

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
\`\`\`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details.
