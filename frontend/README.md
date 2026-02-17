# VODFLIX Frontend

Netflix-style VOD (Video on Demand) platform built with Next.js 14, React 18, TypeScript, and Tailwind CSS.

## Features

### User Features
- 🎬 Browse movies and TV series with Netflix-style UI
- 🔍 Search with filters (genre, year, rating)
- ▶️ Stream videos with HLS adaptive quality
- ⬇️ Download videos (time-limited URLs)
- 📺 Resume playback (watch history)
- ❤️ Watchlist management
- 👤 User profile & preferences
- 🔐 JWT authentication

### Admin Features
- 📊 Dashboard with analytics
- 🎥 Video management (upload, edit, delete)
- 👥 User management (ban, roles)
- 📁 Category management
- 📈 View statistics

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State Management**: React Hooks
- **API Client**: Fetch API
- **Authentication**: JWT (localStorage)

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- pnpm (recommended) or npm

### Installation

1. Clone the repository and navigate to frontend:
```bash
cd frontend
```

2. Install dependencies:
```bash
pnpm install
# or
npm install
```

3. Create environment file:
```bash
cp .env.local.example .env.local
```

4. Update `.env.local` with your API URL:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_CDN_URL=https://your-cdn-url.com
```

5. Run development server:
```bash
pnpm dev
# or
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
frontend/
├── app/                      # Next.js App Router pages
│   ├── (auth)/              # Auth pages (login, register)
│   ├── admin/               # Admin dashboard pages
│   ├── video/[id]/          # Video detail page
│   ├── watch/[id]/          # Video player page
│   ├── movies/              # Movies browse page
│   ├── series/              # Series browse page
│   ├── search/              # Search page
│   ├── watchlist/           # User watchlist
│   ├── downloads/           # User downloads
│   ├── profile/             # User profile
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles
├── components/              # React components
│   ├── layout/             # Layout components (Navbar, Footer)
│   ├── home/               # Home page components
│   └── video/              # Video-related components
├── lib/                     # Utilities and helpers
│   ├── api.ts              # API client
│   ├── auth.ts             # Auth helpers
│   └── utils.ts            # Utility functions
├── hooks/                   # Custom React hooks
│   └── useAuth.ts          # Authentication hook
├── types/                   # TypeScript types
│   └── index.ts            # Type definitions
└── public/                  # Static assets
```

## Key Pages

### Public Pages
- `/` - Home page with featured content and categories
- `/login` - User login
- `/register` - User registration
- `/movies` - Browse movies
- `/series` - Browse TV series
- `/search` - Search videos
- `/video/[id]` - Video details

### Protected Pages (Require Login)
- `/watch/[id]` - Video player
- `/watchlist` - User's watchlist
- `/downloads` - User's downloads
- `/profile` - User profile

### Admin Pages (Require Admin Role)
- `/admin/dashboard` - Admin dashboard
- `/admin/videos` - Manage videos
- `/admin/users` - Manage users

## API Integration

The frontend communicates with the Laravel backend API. All API calls are handled through the `lib/api.ts` client.

### Authentication Flow
1. User logs in via `/login`
2. Backend returns JWT token
3. Token stored in localStorage
4. Token included in all subsequent API requests
5. Token validated on protected routes

### API Endpoints Used
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/logout` - User logout
- `GET /videos/featured` - Get featured videos
- `GET /videos/trending` - Get trending videos
- `GET /videos/{id}` - Get video details
- `POST /videos/{id}/stream` - Get streaming URL
- `GET /watchlist` - Get user watchlist
- `POST /watchlist` - Add to watchlist
- `DELETE /watchlist/{id}` - Remove from watchlist

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000/api/v1` |
| `NEXT_PUBLIC_CDN_URL` | CDN URL for media | `https://cdn.example.com` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `VODFLIX` |
| `NEXT_PUBLIC_APP_URL` | Frontend URL | `http://localhost:3000` |

## Building for Production

```bash
pnpm build
pnpm start
```

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms
- Netlify
- AWS Amplify
- DigitalOcean App Platform

## Features to Implement

- [ ] HLS.js video player integration
- [ ] Real-time notifications
- [ ] Social features (comments, ratings)
- [ ] Payment integration (Stripe)
- [ ] Progressive Web App (PWA)
- [ ] Multi-language support (i18n)
- [ ] Dark/Light theme toggle
- [ ] Keyboard shortcuts
- [ ] Accessibility improvements

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License.
