import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks'; // Auto-updates React on DB changes!
import { db } from '../db';
import { Feed, Story } from '../types';
import { rssService } from '../services/rssService';

interface AppContextType {
    feeds: Feed[];
    stories: Story[];
    isLoading: boolean;
    addFeed: (url: string) => Promise<void>;
    refreshFeeds: () => Promise<void>;
    selectedFeedId: number | 'all' | 'saved';
    setSelectedFeedId: (id: number | 'all' | 'saved') => void;
    markAsRead: (id: number) => void;
    toggleSaved: (id: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [selectedFeedId, setSelectedFeedId] = useState<number | 'all' | 'saved'>('all');
    const [isLoading, setIsLoading] = useState(false);

    // Dexie's useLiveQuery is magical. It acts like a reactive hook for the DB.
    const feeds = useLiveQuery(() => db.feeds.toArray(), []) || [];

    const stories = useLiveQuery(async () => {
        let collection;
        if (selectedFeedId === 'all') {
            collection = db.stories.orderBy('pubDate').reverse();
        } else if (selectedFeedId === 'saved') {
            collection = db.stories.where('isSaved').equals(1).reverse().sortBy('pubDate'); // Dexie boolean is 0/1 for checks
            return collection; // sortBy returns Promise<Array> directly
        } else {
            collection = db.stories.where('feedId').equals(selectedFeedId).reverse().sortBy('pubDate');
            return collection;
        }
        // Limit for performance if needed, but for MVP load 100
        return collection.limit(100).toArray();
    }, [selectedFeedId]) || [];

    const addFeed = async (url: string) => {
        setIsLoading(true);
        try {
            await rssService.addFeed(url);
        } finally {
            setIsLoading(false);
        }
    };

    const refreshFeeds = async () => {
        setIsLoading(true);
        try {
            await rssService.refreshAllFeeds();
        } finally {
            setIsLoading(false);
        }
    };

    const markAsRead = (id: number) => {
        db.stories.update(id, { isRead: true });
    };

    const toggleSaved = (id: number) => {
        // We need to get current status first, or use a function update if Dexie supported it easily.
        // Dexie update needs value.
        db.stories.get(id).then(story => {
            if (story) {
                db.stories.update(id, { isSaved: !story.isSaved });
            }
        });
    };

    // Initial load refresh? Optional. 
    // Let's not auto-refresh on every load to save bandwidth, user can trigger it.

    return (
        <AppContext.Provider value={{
            feeds,
            stories,
            isLoading,
            addFeed,
            refreshFeeds,
            selectedFeedId,
            setSelectedFeedId,
            markAsRead,
            toggleSaved
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
