import Parser from 'rss-parser';
import { db } from '../db';
import { Feed, Story } from '../types';

// Use a public CORS proxy. 
// In a production app, we would use our own backend proxy.
const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

const parser = new Parser();

export const rssService = {
    /**
     * Parse a feed from a URL.
     * Tries to fetch directly first, falls back to proxy if CORS fails.
     */
    async fetchFeed(url: string) {
        let feedData;
        try {
            // Try direct first (some feeds support CORS)
            feedData = await parser.parseURL(url);
        } catch (e) {
            // Fallback to proxy
            console.log("Direct fetch failed, trying proxy...", e);
            feedData = await parser.parseURL(CORS_PROXY + encodeURIComponent(url));
        }
        return feedData;
    },

    /**
     * Add a new subscription.
     * Fetches the feed, validates it, and saves to DB.
     */
    async addFeed(url: string): Promise<Feed> {
        const existing = await db.feeds.where('url').equals(url).first();
        if (existing) {
            throw new Error("Feed already exists");
        }

        const feedData = await this.fetchFeed(url);

        const newFeed: Feed = {
            url,
            title: feedData.title || url,
            description: feedData.description,
            lastRefreshed: Date.now(),
            iconUrl: feedData.image?.url || undefined,
        };

        // Transaction to save feed and initial stories
        await db.transaction('rw', db.feeds, db.stories, async () => {
            const feedId = await db.feeds.add(newFeed as Feed); // Dexie returns the new ID

            if (feedData.items) {
                // @ts-ignore
                const stories: Story[] = feedData.items.map((item) => ({
                    feedId: Number(feedId),
                    title: item.title || 'Untitled',
                    link: item.link || '',
                    content: item.content,
                    contentSnippet: item.contentSnippet,
                    pubDate: item.pubDate ? new Date(item.pubDate).getTime() : Date.now(),
                    isoDate: item.isoDate,
                    author: item.creator,
                    isRead: false,
                    isSaved: false,
                }));

                await db.stories.bulkAdd(stories);
            }
        });

        return newFeed;
    },

    /**
     * Refresh all feeds and add new stories.
     */
    async refreshAllFeeds() {
        const feeds = await db.feeds.toArray();
        for (const feed of feeds) {
            if (!feed.id) continue;

            try {
                const feedData = await this.fetchFeed(feed.url);

                // @ts-ignore
                const newStories: Story[] = feedData.items
                    .map((item) => ({
                        feedId: feed.id!,
                        title: item.title || 'Untitled',
                        link: item.link || '',
                        content: item.content,
                        contentSnippet: item.contentSnippet,
                        pubDate: item.pubDate ? new Date(item.pubDate).getTime() : Date.now(),
                        isoDate: item.isoDate,
                        author: item.creator,
                        isRead: false,
                        isSaved: false,
                    }))
                    // Simple duplicate check by link. 
                    // Real implementations might need more robust checks.
                    .filter(async (s) => {
                        const exists = await db.stories.where({ feedId: feed.id, link: s.link }).count();
                        return exists === 0;
                    });

                // This filter above is async, but .filter() doesn't wait for promises.
                // We actually need to loop or use Promise.all.
                // Let's do a smarter "upsert" or simpler check.
                // For MVP, let's just insert and catch "ConstraintError" if we had a unique index on link?
                // We defined index 'feedId, link' but not unique.
                // Let's manually check for each batch.

                // Better approach: Get latest story date for this feed, only add newer.
                const latestStory = await db.stories.where('feedId').equals(feed.id).reverse().sortBy('pubDate');
                const latestDate = latestStory[0]?.pubDate || 0;

                const storiesToAdd = [];
                // @ts-ignore
                for (const item of feedData.items) {
                    const itemDate = item.pubDate ? new Date(item.pubDate).getTime() : Date.now();
                    if (itemDate > latestDate) {
                        storiesToAdd.push({
                            feedId: feed.id!,
                            title: item.title || 'Untitled',
                            link: item.link || '',
                            content: item.content,
                            contentSnippet: item.contentSnippet,
                            pubDate: itemDate,
                            isoDate: item.isoDate,
                            author: item.creator,
                            isRead: false,
                            isSaved: false,
                        });
                    }
                }

                if (storiesToAdd.length > 0) {
                    await db.stories.bulkAdd(storiesToAdd as Story[]);
                }

                // Update feed last refreshed
                await db.feeds.update(feed.id, { lastRefreshed: Date.now() });

            } catch (err) {
                console.error(`Failed to refresh feed ${feed.url}`, err);
            }
        }
    }
};
