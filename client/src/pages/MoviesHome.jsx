import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  generatePoster,
  matchesMovieCategory,
  resolvePosterUrl,
} from '../utils/movieHelpers';

const CATEGORIES = ['All', 'Bollywood', 'Hollywood', 'New Release'];

export default function MoviesHome({
  movies,
  posters,
  loading,
  error,
  isMovieInWatchlist,
  onToggleWatchlist,
  watchlistMessage,
}) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  if (loading) {
    return (
      <div className="im-card">
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Loading movies...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="im-card">
        <p style={{ margin: 0, color: '#fb7185' }}>{error}</p>
      </div>
    );
  }

  const filteredMovies = movies.filter((movie) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(movie.title || '').toLowerCase().includes(q) ||
      String(movie.genre || '').toLowerCase().includes(q);
    return matchesSearch && matchesMovieCategory(movie, activeCategory);
  });

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div className="im-section-banner">Now Showing & Upcoming</div>

      <div
        className="im-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={activeCategory === category ? 'im-btn-pink' : 'im-btn-dark'}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="im-input"
          style={{ maxWidth: '280px' }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search movies..."
        />
      </div>

      {watchlistMessage && (
        <p style={{ margin: 0, color: '#4ade80', fontWeight: 600, fontSize: '0.9rem' }}>
          {watchlistMessage}
        </p>
      )}

      {filteredMovies.length === 0 ? (
        <div className="im-card">
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            No movies match your current filter.
          </p>
        </div>
      ) : (
        <div className="im-grid-movies">
          {filteredMovies.map((movie) => {
            const saved = isMovieInWatchlist ? isMovieInWatchlist(movie._id) : false;
            const posterSrc = resolvePosterUrl(movie, posters);

            return (
              <div
                key={movie._id}
                className="im-card"
                onClick={() => navigate(`/book/${movie._id}`)}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div>
                  <img
                    src={posterSrc}
                    alt={movie.title}
                    onError={(e) => {
                      const fallback = generatePoster(movie);
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    style={{
                      width: '100%',
                      height: '220px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      display: 'block',
                      marginBottom: '10px',
                      background: 'var(--bg-card)',
                    }}
                  />

                  <h3 style={{ margin: '0 0 4px', fontSize: '1rem', color: 'var(--text-primary)' }}>
                    {movie.title}
                  </h3>
                  <p style={{ margin: '0 0 6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {movie.genre} • {movie.duration}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-pink)' }}>
                    ₹{movie.price}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    type="button"
                    className="im-btn-pink"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/book/${movie._id}`);
                    }}
                  >
                    Book Ticket
                  </button>

                  <button
                    type="button"
                    className="im-btn-dark"
                    onClick={(e) => onToggleWatchlist(e, movie)}
                    style={{
                      borderColor: saved ? '#fbbf24' : 'var(--border-subtle)',
                      color: saved ? '#fbbf24' : 'var(--text-primary)',
                    }}
                  >
                    {saved ? '★ Saved' : '+ Watchlist'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}