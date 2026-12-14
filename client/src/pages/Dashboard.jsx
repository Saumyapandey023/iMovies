import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  generatePoster,
  resolvePosterUrl,
  sortSeats,
} from '../utils/movieHelpers';

export default function Dashboard({
  token,
  userEmail,
  movies = [],
  posters = {},
  myBookings = [],
  loadingBookings = false,
  watchlist = [],
  onRefreshBookings,
  onCancelBooking,
  onToggleWatchlist,
  onPrintTicket,
}) {
  const navigate = useNavigate();

  if (!token) {
    return (
      <div className="im-card">
        <h2 className="im-heading-pink" style={{ marginTop: 0 }}>
          User Dashboard
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Please log in to view your booked tickets and saved watchlist.
        </p>
        <button
          type="button"
          className="im-btn-pink"
          onClick={() => navigate('/login')}
        >
          Go to Login
        </button>
      </div>
    );
  }

  const getMovieObj = (itemOrBooking) => {
    const rawId =
      typeof itemOrBooking?.movie === 'object' && itemOrBooking?.movie !== null
        ? itemOrBooking.movie._id
        : itemOrBooking?.movie || itemOrBooking?.movieId;

    const matched = movies.find((m) => String(m._id) === String(rawId));
    if (matched) return matched;

    if (typeof itemOrBooking?.movie === 'object' && itemOrBooking?.movie !== null) {
      return itemOrBooking.movie;
    }

    return {
      _id: rawId,
      title: itemOrBooking?.movieTitle || 'Movie Ticket',
      genre: '',
      duration: '',
      price: 0,
    };
  };

  const totalSpent = myBookings.reduce(
    (sum, b) => sum + Number(b.totalPrice ?? b.totalAmount ?? 0),
    0
  );

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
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
        <div>
          <h2 className="im-heading-pink" style={{ margin: 0 }}>
            My Dashboard
          </h2>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Account: <strong style={{ color: 'var(--text-primary)' }}>{userEmail || 'User'}</strong> •
            Bookings: <strong>{myBookings.length}</strong> • Watchlist:{' '}
            <strong>{watchlist.length}</strong> • Total Spent:{' '}
            <strong style={{ color: '#4ade80' }}>₹{totalSpent}</strong>
          </p>
        </div>

        {onRefreshBookings && (
          <button type="button" className="im-btn-dark" onClick={onRefreshBookings}>
            Refresh Bookings
          </button>
        )}
      </div>

      <div className="im-card">
        <h3 className="im-heading-pink" style={{ marginTop: 0 }}>
          My Bookings ({myBookings.length})
        </h3>

        {loadingBookings ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Loading your bookings...</p>
        ) : myBookings.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              You haven&apos;t booked any tickets yet.
            </p>
            <button type="button" className="im-btn-pink" onClick={() => navigate('/')}>
              Browse Movies
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {myBookings.map((booking, index) => {
              const movieObj = getMovieObj(booking);
              const title = booking.movieTitle || movieObj.title || 'Movie Booking';
              const seatsList = Array.isArray(booking.seats)
                ? sortSeats(booking.seats).join(', ')
                : '-';
              const amount = booking.totalPrice ?? booking.totalAmount ?? 0;

              return (
                <div
                  key={booking._id || index}
                  className="im-card"
                  style={{
                    background: 'var(--bg-card)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                    <img
                      src={resolvePosterUrl(movieObj, posters)}
                      alt={title}
                      onError={(e) => {
                        const fallback = generatePoster(title);
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      style={{
                        width: '56px',
                        height: '78px',
                        objectFit: 'cover',
                        borderRadius: '6px',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>{title}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                        Showtime: <strong>{booking.showtime || '-'}</strong> • Seats:{' '}
                        <strong style={{ color: '#4ade80' }}>{seatsList}</strong>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Guest: {booking.customerName || '-'} • Paid:{' '}
                        <strong>₹{amount}</strong> ({booking.paymentMethod || 'UPI'})
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {onPrintTicket && (
                      <button
                        type="button"
                        className="im-btn-pink"
                        onClick={() => onPrintTicket(booking, title)}
                      >
                        Print Ticket
                      </button>
                    )}
                    {onCancelBooking && booking._id && (
                      <button
                        type="button"
                        className="im-btn-dark"
                        onClick={() => onCancelBooking(booking._id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="im-card">
        <h3 className="im-heading-pink" style={{ marginTop: 0 }}>
          My Watchlist ({watchlist.length})
        </h3>

        {watchlist.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            No movies in your watchlist yet. Click &ldquo;+ Watchlist&rdquo; on any movie card.
          </p>
        ) : (
          <div className="im-grid-movies">
            {watchlist.map((item, idx) => {
              const movieObj = getMovieObj(item);
              const movieId = movieObj._id || item.movieId || idx;

              return (
                <div
                  key={item._id || movieId}
                  className="im-card"
                  style={{
                    background: 'var(--bg-card)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div>
                    <img
                      src={resolvePosterUrl(movieObj, posters)}
                      alt={movieObj.title}
                      onError={(e) => {
                        const fallback = generatePoster(movieObj.title);
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      style={{
                        width: '100%',
                        height: '180px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        display: 'block',
                        marginBottom: '8px',
                      }}
                    />
                    <div style={{ fontWeight: 700 }}>{movieObj.title}</div>
                    {movieObj.price > 0 && (
                      <div style={{ color: 'var(--accent-pink)', fontWeight: 700, fontSize: '0.88rem', marginTop: '2px' }}>
                        ₹{movieObj.price}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="im-btn-pink"
                      style={{ flex: 1 }}
                      onClick={() => navigate(`/book/${movieId}`)}
                    >
                      Book Ticket
                    </button>
                    {onToggleWatchlist && (
                      <button
                        type="button"
                        className="im-btn-dark"
                        onClick={(e) => onToggleWatchlist(e, movieObj)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}