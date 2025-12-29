import { useApp } from '../context/AppContext';
import { Rss, Plus, Layers, Bookmark } from 'lucide-react';
import './Sidebar.css';

interface SidebarProps {
    onAddFeed: () => void;
}

export function Sidebar({ onAddFeed }: SidebarProps) {
    const { feeds, selectedFeedId, setSelectedFeedId } = useApp();

    return (
        <aside className="sidebar glass-panel">
            <div className="sidebar-header">
                <h1>
                    <Rss className="logo-icon" size={24} />
                    <span>Reader</span>
                </h1>
                <button className="icon-btn" onClick={onAddFeed} title="Add Feed">
                    <Plus size={20} />
                </button>
            </div>

            <nav className="sidebar-nav">
                <button
                    className={`nav-item ${selectedFeedId === 'all' ? 'active' : ''}`}
                    onClick={() => setSelectedFeedId('all')}
                >
                    <Layers size={18} />
                    <span>All Stories</span>
                </button>

                <button
                    className={`nav-item ${selectedFeedId === 'saved' ? 'active' : ''}`}
                    onClick={() => setSelectedFeedId('saved')}
                >
                    <Bookmark size={18} />
                    <span>Saved</span>
                </button>

                <div className="nav-divider" />

                <div className="feeds-list">
                    <div className="feeds-header">SUBSCRIPTIONS</div>
                    {feeds.length === 0 && (
                        <div className="empty-feeds">No feeds yet</div>
                    )}
                    {feeds.map(feed => (
                        <button
                            key={feed.id}
                            className={`nav-item feed-item ${selectedFeedId === feed.id ? 'active' : ''}`}
                            onClick={() => setSelectedFeedId(feed.id!)}
                        >
                            <img
                                src={feed.iconUrl || `https://www.google.com/s2/favicons?domain=${feed.url}`}
                                alt=""
                                className="feed-icon"
                                onError={(e) => (e.currentTarget.style.display = 'none')}
                            />
                            <span className="feed-title">{feed.title}</span>
                        </button>
                    ))}
                </div>
            </nav>
        </aside>
    );
}
