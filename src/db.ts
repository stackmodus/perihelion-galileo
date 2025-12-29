import Dexie, { type EntityTable } from 'dexie';
import type { Feed, Story } from './types';

// Define the database
const db = new Dexie('RSSReaderDB') as Dexie & {
    feeds: EntityTable<Feed, 'id'>;
    stories: EntityTable<Story, 'id'>;
};

// Schema declaration:
// Define primary keys and indices
db.version(1).stores({
    feeds: '++id, &url, title', // Primary key auto-increment, unique index on url
    stories: '++id, feedId, link, pubDate, isRead, isSaved' // Index for querying by feed, date, read status
});

export { db };
