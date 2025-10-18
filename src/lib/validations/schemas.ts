import { z } from 'zod';

// Category schemas
export const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  description: z.string().optional(),
  slug: z.string().min(1, 'Slug is required').max(100, 'Slug must be less than 100 characters'),
});

export const updateCategorySchema = createCategorySchema.partial();

// Post schemas
export const createPostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  content: z.string().min(1, 'Content is required'),
  slug: z.string().min(1, 'Slug is required').max(200, 'Slug must be less than 200 characters'),
  published: z.boolean().default(false),
  categoryIds: z.array(z.string().uuid()).optional(),
});

export const updatePostSchema = createPostSchema.partial();

// Query schemas
export const getPostsSchema = z.object({
  categoryId: z.string().uuid().optional(),
  published: z.boolean().optional(),
  limit: z.number().min(1).max(100).default(10),
  offset: z.number().min(0).default(0),
});

export const getPostBySlugSchema = z.object({
  slug: z.string().min(1, 'Slug is required'),
});

export const getCategoryBySlugSchema = z.object({
  slug: z.string().min(1, 'Slug is required'),
});

// Slug generation helper
export const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .trim();
};
