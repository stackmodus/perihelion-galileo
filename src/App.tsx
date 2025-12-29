import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { FeedGrid } from './components/FeedGrid';
import { AddFeedModal } from './components/AddFeedModal';
import { AppProvider, useApp } from './context/AppContext';
import { RefreshCw } from 'lucide-react';
import './App.css';

function MainLayout() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { refreshFeeds, isLoading, selectedFeedId, feeds } = useApp();

  const getHeaderTitle = () => {
    if (selectedFeedId === 'all') return 'All Stories';
    if (selectedFeedId === 'saved') return 'Saved Stories';
    const feed = feeds.find(f => f.id === selectedFeedId);
    return feed ? feed.title : 'Feed';
  };

  return (
    <div className="app-container">
      <Sidebar onAddFeed={() => setIsModalOpen(true)} />

      <main className="main-content">
        <header className="top-bar glass-panel">
          <h2>{getHeaderTitle()}</h2>
          <button
            className="icon-btn"
            onClick={() => refreshFeeds()}
            title="Refresh Feeds"
            disabled={isLoading}
          >
            <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </header>

        <div className="content-scroll">
          <FeedGrid />
        </div>
      </main>

      <AddFeedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
