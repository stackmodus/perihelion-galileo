import React, { useState } from 'react';
import { X, Plus, AlertCircle, Loader } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CreateFeedSchema } from '../types';
import './AddFeedModal.css';

interface AddFeedModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AddFeedModal({ isOpen, onClose }: AddFeedModalProps) {
    const [url, setUrl] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { addFeed } = useApp();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        try {
            // Validate with Zod
            const result = CreateFeedSchema.safeParse({ url });
            if (!result.success) {
                throw new Error(result.error.issues[0].message);
            }

            await addFeed(url);
            setUrl('');
            onClose();
        } catch (err: any) {
            setError(err.message || 'Failed to add feed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add New Feed</h2>
                    <button className="icon-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="feed-url">RSS / Atom URL</label>
                        <input
                            id="feed-url"
                            type="text"
                            placeholder="https://example.com/rss"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            autoFocus
                        />
                    </div>

                    {error && (
                        <div className="error-message">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <Loader size={16} className="animate-spin" />
                                    <span>Adding...</span>
                                </>
                            ) : (
                                <>
                                    <Plus size={16} />
                                    <span>Subscribe</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
