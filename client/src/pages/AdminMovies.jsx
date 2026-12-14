import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../utils/movieHelpers';

export default function AdminMovies({ token, movies = [], theatres = [], onDataRefresh }) {
  const [section, setSection] = useState('shows'); // 'shows' | 'addMovie' | 'addShow' | 'addTheatre'
  const [overview, setOverview] = useState({ stats: {}, recentBookings: [] });
  const [showsList, setShowsList] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [movieForm, setMovieForm] = useState({
    title: '',
    genre: '',
    duration: '',
    price: 180,
    showtimes: '10:30 AM, 02:15 PM, 06:45 PM',
    posterUrl: '',
    description: '',
    releaseDate: '',
    certification: 'UA',
    trailerUrl: '',
  });

  const [showForm, setShowForm] = useState({
    theatreId: '',
    movieId: '',
    showDate: '',
    showTime: '',
    screenNumber: 1,
    basePrice: 180,
  });

  const [theatreForm, setTheatreForm] = useState({
    name: '',
    city: '',
    address: '',
    screens: 2,
    amenities: 'Dolby Atmos, Recliner',
  });

  const authHeaders = useCallback(
    () =>
      token
        ? {
            Authorization: `Bearer ${token}`,
            'x-auth-token': token,
          }
        : undefined,
    [token]
  );

  const loadAdmin = useCallback(async () => {
    try {
      const headers = authHeaders();
      const [ovRes, shRes] = await Promise.all([
        axios.get(`${API_BASE}/api/admin/overview`, headers ? { headers } : undefined),
        axios.get(`${API_BASE}/api/shows`),
      ]);
      setOverview(ovRes.data || { stats: {}, recentBookings: [] });
      setShowsList(Array.isArray(shRes.data) ? shRes.data : []);
    } catch {
      // Keep current state if backend route is not available or unauthorized
    }
  }, [authHeaders]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const handleAddMovie = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const headers = authHeaders();
      await axios.post(
        `${API_BASE}/api/movies`,
        {
          title: movieForm.title.trim(),
          genre: movieForm.genre.trim() || 'Action',
          duration: movieForm.duration.trim() || '2h 15m',
          price: Number(movieForm.price) || 180,
          showtimes: movieForm.showtimes
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          posterUrl: movieForm.posterUrl.trim(),
          description: movieForm.description.trim(),
          releaseDate: movieForm.releaseDate,
          certification: movieForm.certification.trim(),
          trailerUrl: movieForm.trailerUrl.trim(),
        },
        headers ? { headers } : undefined
      );
      setStatusMsg(`Movie "${movieForm.title.trim()}" added successfully.`);
      setMovieForm({
        title: '',
        genre: '',
        duration: '',
        price: 180,
        showtimes: '10:30 AM, 02:15 PM, 06:45 PM',
        posterUrl: '',
        description: '',
        releaseDate: '',
        certification: 'UA',
        trailerUrl: '',
      });
      await loadAdmin();
      if (onDataRefresh) onDataRefresh();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to add movie. Please check login/admin permissions.'
      );
    }
  };

  const handleAddShow = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const headers = authHeaders();
      await axios.post(
        `${API_BASE}/api/shows`,
        {
          theatreId: showForm.theatreId,
          movieId: showForm.movieId,
          showDate: showForm.showDate,
          showTime: showForm.showTime,
          screenNumber: Number(showForm.screenNumber) || 1,
          basePrice: Number(showForm.basePrice) || 180,
        },
        headers ? { headers } : undefined
      );
      setStatusMsg('Show added successfully.');
      setShowForm({
        theatreId: '',
        movieId: '',
        showDate: '',
        showTime: '',
        screenNumber: 1,
        basePrice: 180,
      });
      await loadAdmin();
      if (onDataRefresh) onDataRefresh();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to add show.'
      );
    }
  };

  const handleAddTheatre = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const headers = authHeaders();
      await axios.post(
        `${API_BASE}/api/theatres`,
        {
          name: theatreForm.name.trim(),
          city: theatreForm.city.trim(),
          address: theatreForm.address.trim(),
          screens: Number(theatreForm.screens) || 1,
          amenities: theatreForm.amenities,
        },
        headers ? { headers } : undefined
      );
      setStatusMsg(`Theatre "${theatreForm.name.trim()}" added successfully.`);
      setTheatreForm({
        name: '',
        city: '',
        address: '',
        screens: 2,
        amenities: 'Dolby Atmos, Recliner',
      });
      await loadAdmin();
      if (onDataRefresh) onDataRefresh();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to add theatre.'
      );
    }
  };

  const stats = overview?.stats || {};

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={section === 'shows' ? 'im-btn-pink' : 'im-btn-dark'}
          onClick={() => setSection('shows')}
        >
          Admin Shows & Bookings
        </button>
        <button
          type="button"
          className={section === 'addMovie' ? 'im-btn-pink' : 'im-btn-dark'}
          onClick={() => setSection('addMovie')}
        >
          Add Movie
        </button>
        <button
          type="button"
          className={section === 'addShow' ? 'im-btn-pink' : 'im-btn-dark'}
          onClick={() => setSection('addShow')}
        >
          Add Show
        </button>
        <button
          type="button"
          className={section === 'addTheatre' ? 'im-btn-pink' : 'im-btn-dark'}
          onClick={() => setSection('addTheatre')}
        >
          Add Theatre
        </button>
      </div>

      {statusMsg && (
        <p style={{ color: '#4ade80', margin: 0, fontWeight: 600 }}>{statusMsg}</p>
      )}
      {errorMsg && (
        <p style={{ color: '#fb7185', margin: 0, fontWeight: 600 }}>{errorMsg}</p>
      )}

      {section === 'shows' && (
        <>
          <div className="im-grid-two">
            <div className="im-card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Total Movies
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-pink)' }}>
                {stats.totalMovies ?? movies.length}
              </div>
            </div>
            <div className="im-card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Total Theatres
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-pink)' }}>
                {stats.totalTheatres ?? theatres.length}
              </div>
            </div>
          </div>

          <div className="im-card">
            <h2 className="im-heading-pink">Admin Shows</h2>
            {showsList.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                No scheduled shows yet. Add a show from the &ldquo;Add Show&rdquo; tab.
              </p>
            ) : (
              <div className="im-grid-two">
                {showsList.map((sh) => (
                  <div
                    key={sh._id}
                    className="im-card"
                    style={{ background: 'var(--bg-card)' }}
                  >
                    <div style={{ fontWeight: 700 }}>
                      Movie:{' '}
                      <span style={{ color: 'var(--accent-pink)' }}>
                        {sh.movie?.title || 'Movie'}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '0.88rem',
                        color: 'var(--text-secondary)',
                        marginTop: '4px',
                      }}
                    >
                      Theater: {sh.theatre?.name || 'Theatre'} ({sh.theatre?.city || ''})
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      Showdate: {sh.showDate} • Showtime: {sh.showTime}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      Base Price: ₹{sh.basePrice || 0}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="im-card">
            <h2 className="im-heading-pink">All Bookings</h2>
            {(overview.recentBookings || []).length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                No bookings recorded yet.
              </p>
            ) : (
              <div className="im-grid-two">
                {(overview.recentBookings || []).map((b) => (
                  <div
                    key={b._id}
                    className="im-card"
                    style={{ background: 'var(--bg-card)', fontSize: '0.88rem' }}
                  >
                    <strong>{b.movieTitle || 'Movie Booking'}</strong>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      Guest: {b.customerName || 'User'}
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      Seats: {Array.isArray(b.seats) ? b.seats.join(', ') : '-'}
                    </div>
                    <div style={{ color: '#4ade80', fontWeight: 600, marginTop: '4px' }}>
                      ₹{b.totalPrice ?? b.totalAmount ?? 0}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {section === 'addMovie' && (
        <div className="im-card" style={{ maxWidth: '720px', margin: '0 auto', width: '100%' }}>
          <h2 className="im-heading-pink" style={{ textAlign: 'center' }}>
            Add Movie
          </h2>
          <form onSubmit={handleAddMovie} className="im-grid-two">
            <div className="im-field">
              <label>Movie</label>
              <input
                type="text"
                className="im-input"
                placeholder="Enter movie name"
                value={movieForm.title}
                onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
                required
              />
            </div>
            <div className="im-field">
              <label>Description</label>
              <input
                type="text"
                className="im-input"
                placeholder="Enter movie description"
                value={movieForm.description}
                onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })}
              />
            </div>
            <div className="im-field">
              <label>Genres</label>
              <input
                type="text"
                className="im-input"
                placeholder="Action, Thriller"
                value={movieForm.genre}
                onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
                required
              />
            </div>
            <div className="im-field">
              <label>Release Date</label>
              <input
                type="date"
                className="im-input"
                value={movieForm.releaseDate}
                onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })}
              />
            </div>
            <div className="im-field">
              <label>Runtime</label>
              <input
                type="text"
                className="im-input"
                placeholder="2h 25m"
                value={movieForm.duration}
                onChange={(e) => setMovieForm({ ...movieForm, duration: e.target.value })}
                required
              />
            </div>
            <div className="im-field">
              <label>Certification</label>
              <input
                type="text"
                className="im-input"
                placeholder="UA / A / U"
                value={movieForm.certification}
                onChange={(e) =>
                  setMovieForm({ ...movieForm, certification: e.target.value })
                }
              />
            </div>
            <div className="im-field">
              <label>Poster URL</label>
              <input
                type="url"
                className="im-input"
                placeholder="https://example.com/movie-poster.jpg"
                value={movieForm.posterUrl}
                onChange={(e) => setMovieForm({ ...movieForm, posterUrl: e.target.value })}
              />
            </div>
            <div className="im-field">
              <label>Trailer URL</label>
              <input
                type="text"
                className="im-input"
                placeholder="https://youtube.com/..."
                value={movieForm.trailerUrl}
                onChange={(e) => setMovieForm({ ...movieForm, trailerUrl: e.target.value })}
              />
            </div>
            <div className="im-field">
              <label>Base Ticket Price (₹)</label>
              <input
                type="number"
                className="im-input"
                value={movieForm.price}
                onChange={(e) => setMovieForm({ ...movieForm, price: e.target.value })}
                required
              />
            </div>
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', marginTop: '8px' }}>
              <button type="submit" className="im-btn-pink">
                Submit
              </button>
            </div>
          </form>
        </div>
      )}

      {section === 'addShow' && (
        <div className="im-card" style={{ maxWidth: '500px', margin: '0 auto', width: '100%' }}>
          <h2 className="im-heading-pink" style={{ textAlign: 'center' }}>
            Add Show
          </h2>
          <form onSubmit={handleAddShow}>
            <div className="im-field">
              <label>Theater</label>
              <select
                className="im-select"
                value={showForm.theatreId}
                onChange={(e) => setShowForm({ ...showForm, theatreId: e.target.value })}
                required
              >
                <option value="">Select Theatre</option>
                {theatres.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.city})
                  </option>
                ))}
              </select>
            </div>
            <div className="im-field">
              <label>Movie</label>
              <select
                className="im-select"
                value={showForm.movieId}
                onChange={(e) => setShowForm({ ...showForm, movieId: e.target.value })}
                required
              >
                <option value="">Select Movie</option>
                {movies.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="im-field">
              <label>Show Date</label>
              <input
                type="date"
                className="im-input"
                value={showForm.showDate}
                onChange={(e) => setShowForm({ ...showForm, showDate: e.target.value })}
                required
              />
            </div>
            <div className="im-field">
              <label>Showtime</label>
              <input
                type="time"
                className="im-input"
                value={showForm.showTime}
                onChange={(e) => setShowForm({ ...showForm, showTime: e.target.value })}
                required
              />
            </div>
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <button type="submit" className="im-btn-pink">
                Submit
              </button>
            </div>
          </form>
        </div>
      )}

      {section === 'addTheatre' && (
        <div className="im-card" style={{ maxWidth: '520px', margin: '0 auto', width: '100%' }}>
          <h2 className="im-heading-pink" style={{ textAlign: 'center' }}>
            Add Theatre
          </h2>
          <form onSubmit={handleAddTheatre}>
            <div className="im-field">
              <label>Theatre Name</label>
              <input
                type="text"
                className="im-input"
                placeholder="Enter theatre name"
                value={theatreForm.name}
                onChange={(e) => setTheatreForm({ ...theatreForm, name: e.target.value })}
                required
              />
            </div>
            <div className="im-field">
              <label>City</label>
              <input
                type="text"
                className="im-input"
                placeholder="Enter city"
                value={theatreForm.city}
                onChange={(e) => setTheatreForm({ ...theatreForm, city: e.target.value })}
                required
              />
            </div>
            <div className="im-field">
              <label>Address</label>
              <input
                type="text"
                className="im-input"
                placeholder="Enter theatre address"
                value={theatreForm.address}
                onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })}
                required
              />
            </div>
            <div className="im-field">
              <label>Screens</label>
              <input
                type="number"
                min="1"
                className="im-input"
                value={theatreForm.screens}
                onChange={(e) => setTheatreForm({ ...theatreForm, screens: e.target.value })}
              />
            </div>
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <button type="submit" className="im-btn-pink">
                Submit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}