import { router, publicProcedure } from '../init';
import { db } from '../../db';
import { categories, postCategories } from '../../db/schema';
import { createCategorySchema, updateCategorySchema, getCategoryBySlugSchema, generateSlug } from '../../validations/schemas';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';
import { posts } from '../../db/schema';

export const categoriesRouter = router({
  // Get all categories
  getAll: publicProcedure.query(async () => {
    return await db.select().from(categories).orderBy(categories.name);
  }),

  // Get category by ID
  getById: publicProcedure
    .input((val: unknown) => {
      if (typeof val === 'string') return val;
      throw new Error('Invalid input: expected string');
    })
    .query(async ({ input }) => {
      const category = await db.select().from(categories).where(eq(categories.id, input)).limit(1);
      return category[0] || null;
    }),

  // Get category by slug
  getBySlug: publicProcedure
    .input(getCategoryBySlugSchema)
    .query(async ({ input }) => {
      const category = await db.select().from(categories).where(eq(categories.slug, input.slug)).limit(1);
      return category[0] || null;
    }),

  // Create category
  create: publicProcedure
    .input(createCategorySchema)
    .mutation(async ({ input }) => {
      const slug = input.slug || generateSlug(input.name);
      
      const [category] = await db
        .insert(categories)
        .values({
          name: input.name,
          description: input.description,
          slug,
        })
        .returning();
      
      return category;
    }),

  // Update category
  update: publicProcedure
    .input(updateCategorySchema.extend({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      const { id, ...updateData } = input;
      
      if (updateData.name && !updateData.slug) {
        updateData.slug = generateSlug(updateData.name);
      }
      
      const [category] = await db
        .update(categories)
        .set({
          ...updateData,
          updatedAt: new Date(),
        })
        .where(eq(categories.id, id))
        .returning();
      
      return category;
    }),

  // Delete category
  delete: publicProcedure
    .input((val: unknown) => {
      if (typeof val === 'string') return val;
      throw new Error('Invalid input: expected string');
    })
    .mutation(async ({ input }) => {
      // First, remove all post-category relationships
      await db.delete(postCategories).where(eq(postCategories.categoryId, input));
      
      // Then delete the category
      await db.delete(categories).where(eq(categories.id, input));
      
      return { success: true };
    }),

  // Get posts for a category
  getPosts: publicProcedure
    .input((val: unknown) => {
      if (typeof val === 'string') return val;
      throw new Error('Invalid input: expected string');
    })
    .query(async ({ input }) => {
      const categoryPosts = await db
        .select({
          id: posts.id,
          title: posts.title,
          slug: posts.slug,
          published: posts.published,
          createdAt: posts.createdAt,
        })
        .from(posts)
        .innerJoin(postCategories, eq(posts.id, postCategories.postId))
        .where(and(
          eq(postCategories.categoryId, input),
          eq(posts.published, true)
        ))
        .orderBy(posts.createdAt);
      
      return categoryPosts;
    }),

  // Get category statistics for dashboard
  getStats: publicProcedure.query(async () => {
    const [totalCategories] = await db
      .select({ count: sql<number>`count(*)` })
      .from(categories);

    return {
      total: totalCategories.count,
    };
  }),
});
