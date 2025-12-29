import { z } from 'zod';

export const FeedSchema = z.object({
    id: z.string().optional(), // Dexie auto-increments or uuid
    url: z.string().url(),
    title: z.string(),
    description: z.string().optional(),
    lastRefreshed: z.number().optional(), // Timestamp
    iconUrl: z.string().optional(),
});

export type Feed = z.infer<typeof FeedSchema> & { id?: number }; // Dexie uses number ID by default often, but can be string

export const StorySchema = z.object({
    id: z.string().optional(),
    feedId: z.number(), // Foreign key to Feed
    title: z.string(),
    link: z.string().url(),
    content: z.string().optional(),
    contentSnippet: z.string().optional(),
    pubDate: z.number(), // Timestamp
    isoDate: z.string().optional(),
    author: z.string().optional(),
    isRead: z.boolean().default(false),
    isSaved: z.boolean().default(false), // "Bookmark"
});

export type Story = z.infer<typeof StorySchema> & { id?: number };

export const CreateFeedSchema = z.object({
    url: z.string().url("Please enter a valid URL"),
});
