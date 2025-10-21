'use client';

import { Navigation } from '@/components/navigation';
import { trpc } from '@/lib/providers/trpc-provider';
import Link from 'next/link';

export default function Home() {
  const { data: posts, isLoading } = trpc.posts.getAll.useQuery({
    published: true,
    limit: 6,
  });

  const { data: categories } = trpc.categories.getAll.useQuery();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="px-4 py-12 sm:px-0">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Welcome to Our Blog
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Discover amazing stories, insights, and knowledge shared by our community.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/dashboard"
                className="rounded-md bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/posts"
                className="text-sm font-semibold leading-6 text-gray-900"
              >
                Browse Posts <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Categories Section */}
        {categories && categories.length > 0 && (
          <div className="px-4 py-8 sm:px-0">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Categories</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="text-gray-600 text-sm">
                      {category.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Recent Posts Section */}
        <div className="px-4 py-8 sm:px-0">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Posts</h2>
          
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : posts && posts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/posts/${post.slug}`}
                  className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No posts available yet.</p>
              <Link
                href="/posts/create"
                className="mt-4 inline-block text-blue-600 hover:text-blue-500"
              >
                Create the first post
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
