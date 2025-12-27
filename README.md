# Lazy Bum Tracker

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/rowebotz/lazy-bum-triathlon-tracker)

A full-stack application built with Cloudflare Workers, featuring a React frontend with shadcn/ui and Durable Objects for scalable, multi-tenant storage. This demo showcases users, chat boards, and real-time messaging with automatic seeding of mock data.

## Features

- **Serverless Backend**: Hono-based API on Cloudflare Workers with CORS enabled.
- **Durable Objects Storage**: Global Durable Object acting as a KV-like store for multiple entities (users, chats).
- **Indexed Entities**: Efficient listing and pagination for entities like users and chat boards.
- **Real-time Chat**: Per-chat Durable Object instances storing messages with optimistic mutations.
- **Modern UI**: React 18, Tailwind CSS, shadcn/ui components, TanStack Query for data fetching.
- **Type-Safe**: Full TypeScript support across frontend and backend with shared types.
- **Dark Mode**: Theme toggle with localStorage persistence.
- **Error Handling**: Client-side error reporting to `/api/client-errors`.
- **Responsive Design**: Mobile-friendly sidebar and layout.

## Tech Stack

- **Backend**: Cloudflare Workers, Hono, Durable Objects
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Router
- **Utilities**: Immer, Zod, Lucide Icons, Sonner (toasts), Framer Motion
- **Dev Tools**: Bun, Wrangler, ESLint, TypeScript
- **Deployment**: Cloudflare Pages + Workers

## Prerequisites

- [Bun](https://bun.sh/) (package manager)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) (Cloudflare Workers toolkit)
- Cloudflare account (free tier sufficient)

## Installation

1. Clone the repository.
2. Install dependencies:

   ```bash
   bun install
   ```

3. Generate Worker types (if needed):

   ```bash
   bun run cf-typegen
   ```

## Development

1. Start the development server:

   ```bash
   bun dev
   ```

   This runs Vite on `http://localhost:3000` (or `${PORT:-3000}`) and proxies API calls to Workers.

2. In a separate terminal, for Worker hot reload:

   ```bash
   bun wrangler dev
   ```

### API Usage Examples

The backend exposes RESTful endpoints. Use tools like curl or the frontend demo:

```bash
# List users (with pagination)
curl "http://localhost:8787/api/users?limit=10"

# Create user
curl -X POST http://localhost:8787/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe"}'

# List chats
curl "http://localhost:8787/api/chats"

# Create chat
curl -X POST http://localhost:8787/api/chats \
  -H "Content-Type: application/json" \
  -d '{"title": "My Chat"}'

# Send message
curl -X POST http://localhost:8787/api/chats/c1/messages \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "text": "Hello!"}'
```

Mock data seeds automatically on first request to `/api/users` or `/api/chats`.

### Frontend Customization

- Edit `src/pages/HomePage.tsx` for the homepage.
- Use `AppLayout` from `src/components/layout/AppLayout.tsx` for sidebar layouts.
- API calls use `src/lib/api-client.ts` with TanStack Query integration.
- Add routes in `src/main.tsx`.

## Building

Build the frontend assets:

```bash
bun build
```

Output is in `dist/` and served via Cloudflare Pages.

## Deployment

1. **Login to Cloudflare**:

   ```bash
   bun wrangler login
   ```

2. **Deploy Worker** (includes auto-binding Durable Objects):

   ```bash
   bun run deploy
   ```

   Or manually:

   ```bash
   bun wrangler deploy
   ```

3. **Deploy Frontend** (Cloudflare Pages):

   - Push to GitHub and connect via Cloudflare Dashboard > Pages.
   - Build command: `bun build`
   - Output directory: `dist`

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/rowebotz/lazy-bum-triathlon-tracker)

## Project Structure

```
├── shared/          # Shared types and mock data
├── src/             # React frontend
│   ├── components/  # shadcn/ui + custom components
│   ├── hooks/       # Custom React hooks
│   ├── lib/         # Utilities (API client, error reporting)
│   └── pages/       # Page components
├── worker/          # Cloudflare Worker backend
│   ├── core-utils.ts # Entity base classes (DO NOT MODIFY)
│   ├── entities.ts  # UserEntity, ChatBoardEntity
│   └── user-routes.ts # Custom API routes
├── wrangler.jsonc   # Worker config (DO NOT MODIFY)
└── package.json     # Bun dependencies
```

## Adding New Entities

1. Extend `IndexedEntity` in `worker/entities.ts`.
2. Add statics: `entityName`, `indexName`, `initialState`, optional `seedData`.
3. Add routes in `worker/user-routes.ts`.
4. Use shared types in `shared/types.ts`.

**Important**: Do not modify `worker/core-utils.ts`, `worker/index.ts`, or `wrangler.jsonc` to avoid breaking core functionality.

## Troubleshooting

- **Worker routes not loading**: Check console for import errors; dev mode retries automatically.
- **Durable Objects**: Ensure `wrangler.jsonc` migrations are applied on deploy.
- **CORS issues**: Enabled for `/api/*`.
- **Types**: Run `bun run cf-typegen` after Wrangler updates.

## License

MIT License. See [LICENSE](LICENSE) for details.