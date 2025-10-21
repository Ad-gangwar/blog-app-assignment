import { router, publicProcedure } from '../init';
import { db } from '../../db';
import { posts, postCategories, categories } from '../../db/schema';
import { createPostSchema, updatePostSchema, getPostsSchema, getPostBySlugSchema, generateSlug } from '../../validations/schemas';
import { eq, and, desc, sql } from 'drizzle-orm';
import { z } from 'zod';

export const postsRouter = router({
  // Get all posts with optional filtering
  getAll: publicProcedure
    .input(getPostsSchema)
    .query(async ({ input }) => {
      // Apply filters
      const conditions = [];
      
      if (input.published !== undefined) {
        conditions.push(eq(posts.published, input.published));
      }
      
      if (input.categoryId) {
        const result = await db
          .select({
            id: posts.id,
            title: posts.title,
            slug: posts.slug,
            published: posts.published,
            createdAt: posts.createdAt,
            updatedAt: posts.updatedAt,
          })
          .from(posts)
          .innerJoin(postCategories, eq(posts.id, postCategories.postId))
          .where(and(...conditions, eq(postCategories.categoryId, input.categoryId)))
          .orderBy(desc(posts.createdAt))
          .limit(input.limit)
          .offset(input.offset);
        
        return result;
      } else {
        const result = await db
          .select({
            id: posts.id,
            title: posts.title,
            slug: posts.slug,
            published: posts.published,
            createdAt: posts.createdAt,
            updatedAt: posts.updatedAt,
          })
          .from(posts)
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(posts.createdAt))
          .limit(input.limit)
          .offset(input.offset);
        
        return result;
      }
    }),

  // Get post by ID
  getById: publicProcedure
    .input((val: unknown) => {
      if (typeof val === 'string') return val;
      throw new Error('Invalid input: expected string');
    })
    .query(async ({ input }) => {
      const post = await db.select().from(posts).where(eq(posts.id, input)).limit(1);
      return post[0] || null;
    }),

  // Get post by slug
  getBySlug: publicProcedure
    .input(getPostBySlugSchema)
    .query(async ({ input }) => {
      const post = await db.select().from(posts).where(eq(posts.slug, input.slug)).limit(1);
      return post[0] || null;
    }),

  // Get post with categories
  getWithCategories: publicProcedure
    .input(getPostBySlugSchema)
    .query(async ({ input }) => {
      const post = await db.select().from(posts).where(eq(posts.slug, input.slug)).limit(1);
      
      if (!post[0]) return null;

      const postCats = await db
        .select({
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
        })
        .from(categories)
        .innerJoin(postCategories, eq(categories.id, postCategories.categoryId))
        .where(eq(postCategories.postId, post[0].id));

      return {
        ...post[0],
        categories: postCats,
      };
    }),

  // Create post
  create: publicProcedure
    .input(createPostSchema)
    .mutation(async ({ input }) => {
      const slug = input.slug || generateSlug(input.title);
      
      const [post] = await db
        .insert(posts)
        .values({
          title: input.title,
          content: input.content,
          slug,
          published: input.published,
        })
        .returning();

      // Add categories if provided
      if (input.categoryIds && input.categoryIds.length > 0) {
        await db.insert(postCategories).values(
          input.categoryIds.map(categoryId => ({
            postId: post.id,
            categoryId,
          }))
        );
      }

      return post;
    }),

  // Update post
  update: publicProcedure
    .input(updatePostSchema.extend({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      const { id, categoryIds, ...updateData } = input;
      
      if (updateData.title && !updateData.slug) {
        updateData.slug = generateSlug(updateData.title);
      }
      
      const [post] = await db
        .update(posts)
        .set({
          ...updateData,
          updatedAt: new Date(),
        })
        .where(eq(posts.id, id))
        .returning();

      // Update categories if provided
      if (categoryIds !== undefined) {
        // Remove existing categories
        await db.delete(postCategories).where(eq(postCategories.postId, id));
        
        // Add new categories
        if (categoryIds.length > 0) {
          await db.insert(postCategories).values(
            categoryIds.map(categoryId => ({
              postId: id,
              categoryId,
            }))
          );
        }
      }

      return post;
    }),

  // Delete post
  delete: publicProcedure
    .input((val: unknown) => {
      if (typeof val === 'string') return val;
      throw new Error('Invalid input: expected string');
    })
    .mutation(async ({ input }) => {
      // Delete post (cascade will handle postCategories)
      await db.delete(posts).where(eq(posts.id, input));
      
      return { success: true };
    }),

  // Toggle publish status
  togglePublish: publicProcedure
    .input((val: unknown) => {
      if (typeof val === 'string') return val;
      throw new Error('Invalid input: expected string');
    })
    .mutation(async ({ input }) => {
      const [post] = await db
        .update(posts)
        .set({
          published: sql`NOT ${posts.published}`,
          updatedAt: new Date(),
        })
        .where(eq(posts.id, input))
        .returning();

      return post;
    }),

  // Get post statistics for dashboard
  getStats: publicProcedure.query(async () => {
    const [totalPosts] = await db
      .select({ count: sql<number>`count(*)` })
      .from(posts);

    const [publishedPosts] = await db
      .select({ count: sql<number>`count(*)` })
      .from(posts)
      .where(eq(posts.published, true));

    const [draftPosts] = await db
      .select({ count: sql<number>`count(*)` })
      .from(posts)
      .where(eq(posts.published, false));

    return {
      total: totalPosts.count,
      published: publishedPosts.count,
      drafts: draftPosts.count,
    };
  }),

  // Get recent posts for dashboard
  getRecent: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(20).default(5),
      includeDrafts: z.boolean().default(false),
    }))
    .query(async ({ input }) => {
      const conditions = [];
      
      if (!input.includeDrafts) {
        conditions.push(eq(posts.published, true));
      }

      const result = await db
        .select({
          id: posts.id,
          title: posts.title,
          slug: posts.slug,
          published: posts.published,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
        })
        .from(posts)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(posts.updatedAt))
        .limit(input.limit);

      return result;
    }),
});
