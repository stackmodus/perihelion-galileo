import { useApp } from '../context/AppContext';
import { FeedCard } from './FeedCard';
import './FeedGrid.css';

export function FeedGrid() {
    const { stories, feeds, isLoading } = useApp();

    if (isLoading && stories.length === 0) {
        return (
            <div className="loading-state">
                <div className="spinner"></div>
                <p>Fetching stories...</p>
            </div>
        );
    }

    if (stories.length === 0) {
        return (
            <div className="empty-state">
                <h2>No stories found</h2>
                <p>Subscribe to some feeds to get started!</p>
            </div>
        );
    }

    return (
        <div className="feed-grid">
            {stories.map(story => {
                const feed = feeds.find(f => f.id === story.feedId);
                return (
                    <FeedCard
                        key={story.id}
                        story={story}
                        feedTitle={feed?.title}
                        feedIcon={feed?.iconUrl}
                    />
                );
            })}
        </div>
    );
}
