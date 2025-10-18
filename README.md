# Blog App - Full Stack Assignment

A modern blog application built with Next.js 15, tRPC, Drizzle ORM, and PostgreSQL.

## Tech Stack

- **Frontend**: Next.js 15 with App Router, TypeScript, Tailwind CSS
- **Backend**: tRPC for type-safe APIs
- **Database**: PostgreSQL with Drizzle ORM
- **State Management**: Zustand (where needed)
- **Data Fetching**: React Query (via tRPC integration)
- **Validation**: Zod schemas

## Features

- ✅ Type-safe API layer with tRPC
- ✅ Database schema with Drizzle ORM
- ✅ CRUD operations for blog posts and categories
- ✅ Many-to-many relationships between posts and categories
- ✅ Slug generation for SEO-friendly URLs
- ✅ Responsive design with Tailwind CSS
- ✅ Form validation with Zod

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ 
- PostgreSQL database (local or hosted)

### 2. Environment Setup

1. Copy the environment file:
   ```bash
   cp .env.local.example .env.local
   ```

2. Update the database URL in `.env.local`:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/blog_db"
   ```

### 3. Database Setup

1. Create a PostgreSQL database:
   ```sql
   CREATE DATABASE blog_db;
   ```

2. Generate and run migrations:
   ```bash
   npm run db:generate
   npm run db:push
   ```

3. (Optional) Open Drizzle Studio to view your database:
   ```bash
   npm run db:studio
   ```

### 4. Install Dependencies

```bash
npm install
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/trpc/          # tRPC API routes
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   └── navigation.tsx     # Navigation component
├── lib/
│   ├── db/               # Database configuration
│   │   ├── index.ts      # Database connection
│   │   └── schema.ts     # Database schema
│   ├── providers/        # React providers
│   │   └── trpc-provider.tsx
│   ├── trpc/             # tRPC configuration
│   │   ├── init.ts       # tRPC initialization
│   │   ├── router.ts     # Main router
│   │   ├── client.ts     # tRPC client
│   │   └── routers/      # API routers
│   │       ├── posts.ts  # Posts API
│   │       └── categories.ts # Categories API
│   └── validations/      # Zod schemas
│       └── schemas.ts
```

## API Endpoints

### Posts
- `posts.getAll` - Get all posts with filtering
- `posts.getById` - Get post by ID
- `posts.getBySlug` - Get post by slug
- `posts.getWithCategories` - Get post with categories
- `posts.create` - Create new post
- `posts.update` - Update post
- `posts.delete` - Delete post
- `posts.togglePublish` - Toggle publish status

### Categories
- `categories.getAll` - Get all categories
- `categories.getById` - Get category by ID
- `categories.getBySlug` - Get category by slug
- `categories.create` - Create new category
- `categories.update` - Update category
- `categories.delete` - Delete category
- `categories.getPosts` - Get posts for a category

## Database Schema

### Tables
- `posts` - Blog posts with title, content, slug, published status
- `categories` - Categories with name, description, slug
- `post_categories` - Many-to-many relationship between posts and categories

## Next Steps

1. **Content Editor**: Implement markdown or rich text editor
2. **Authentication**: Add user authentication
3. **Image Upload**: Add image upload functionality
4. **Search**: Implement search functionality
5. **Comments**: Add comment system
6. **SEO**: Add meta tags and sitemap

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate database migrations
- `npm run db:push` - Push schema to database
- `npm run db:studio` - Open Drizzle Studio