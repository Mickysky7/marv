import { defineCollection, z } from 'astro:content';

const proyectos = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    year: z.number().int().min(2000).max(2100),
    sector: z.string(),
    serviceLines: z.array(z.string()).min(1),
    stack: z.array(z.string()).min(1),
    problem: z.string(),
    solution: z.string(),
    impact: z.array(z.string()).min(1),
    thumbnail: z.string(),
    images: z.array(z.string()).min(1),
    featured: z.boolean().default(false),
    client: z.string().optional(),
    location: z.string().optional(),
    externalUrl: z.string().url().optional(),
  }),
});

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    publishedAt: z.string().optional(),
  }),
});

export const collections = { proyectos, blog };
