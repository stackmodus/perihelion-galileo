import type { Story } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { ExternalLink, Bookmark, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import './FeedCard.css';

interface FeedCardProps {
    story: Story;
    feedTitle?: string;
    feedIcon?: string;
}

export function FeedCard({ story, feedTitle, feedIcon }: FeedCardProps) {
    const { markAsRead, toggleSaved } = useApp();

    const handleLinkClick = () => {
        markAsRead(story.id!);
    };

    return (
        <article className={`feed-card glass-panel ${story.isRead ? 'read' : ''}`}>
            <div className="card-header">
                <div className="feed-info">
                    {feedIcon && <img src={feedIcon} alt="" className="feed-icon-small" />}
                    <span className="feed-name">{feedTitle || 'Unknown Feed'}</span>
                </div>
                <span className="time-ago">
                    {formatDistanceToNow(story.pubDate)} ago
                </span>
            </div>

            <a
                href={story.link}
                target="_blank"
                rel="noreferrer"
                className="card-title"
                onClick={handleLinkClick}
            >
                {story.title}
            </a>

            <div className="card-snippet">
                {story.contentSnippet || story.content?.substring(0, 150) + '...'}
            </div>

            <div className="card-actions">
                <button
                    className={`action-btn ${story.isSaved ? 'active' : ''}`}
                    onClick={(e) => {
                        e.preventDefault();
                        toggleSaved(story.id!);
                    }}
                    title={story.isSaved ? "Unsave" : "Save for Later"}
                >
                    <Bookmark size={16} fill={story.isSaved ? "currentColor" : "none"} />
                </button>

                <button
                    className={`action-btn ${story.isRead ? 'active' : ''}`}
                    onClick={(e) => {
                        e.preventDefault();
                        markAsRead(story.id!);
                    }}
                    title="Mark as Read"
                >
                    <Check size={16} />
                </button>

                <div className="spacer" />

                <a
                    href={story.link}
                    target="_blank"
                    rel="noreferrer"
                    className="read-more-link"
                    onClick={handleLinkClick}
                >
                    <span>Read</span>
                    <ExternalLink size={14} />
                </a>
            </div>
        </article>
    );
}
