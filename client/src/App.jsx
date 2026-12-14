import React, { useCallback, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom';
import axios from 'axios';
import NotificationBanner from './components/NotificationBanner';
import MoviesHome from './pages/MoviesHome';
import Dashboard from './pages/Dashboard';
import AdminMovies from './pages/AdminMovies';
import {
  API_BASE,
  AISLE_AFTER,
  SEAT_TIERS,
  SEATS_PER_ROW,
  fetchPosterFromWikipedia,
  generatePoster,
  getSeatExtraCharge,
  getSeatTierLabel,
  resolvePosterUrl,
  sortSeats,
} from './utils/movieHelpers';

function MovieBookingPage({
  movies,
  posters,
  theatres,
  token,
  userEmail,
  onBookingSuccess,
}) {
  const { movieId } = useParams();
  const navigate = useNavigate();

  const movie = movies.find((m) => String(m._id) === String(movieId)) || null;

  const [shows, setShows] = useState([]);
  const [selectedTheatreId, setSelectedTheatreId] = useState('');
  const [selectedShowId, setSelectedShowId] = useState('');
  const [selectedShowtime, setSelectedShowtime] = useState('');
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('State Bank of India');
  const [selectedWallet, setSelectedWallet] = useState('Paytm Wallet');
  const [paymentError, setPaymentError] = useState('');

  const [reviews, setReviews] = useState([]);
  const [reviewerName, setReviewerName] = useState('');
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (!movie) return;
    setSelectedTheatreId('');
    setSelectedShowId('');
    setSelectedShowtime(movie.showtimes?.[0] || '');
    setSelectedSeats([]);
    setBookingMessage('');
    setBookingError('');
    setReviewMessage('');
    setReviewError('');
    setShowPaymentModal(false);
    setPaymentError('');
  }, [movie]);

  useEffect(() => {
    if (!movie?._id) {
      setReviews([]);
      setShows([]);
      return;
    }

    axios
      .get(`${API_BASE}/api/reviews`, { params: { movieId: movie._id } })
      .then((res) => setReviews(Array.isArray(res.data) ? res.data : []))
      .catch(() => setReviews([]));

    axios
      .get(`${API_BASE}/api/shows`, {
        params: {
          movieId: movie._id,
          ...(selectedTheatreId ? { theatreId: selectedTheatreId } : {}),
        },
      })
      .then((res) => setShows(Array.isArray(res.data) ? res.data : []))
      .catch(() => setShows([]));
  }, [movie, selectedTheatreId]);

  useEffect(() => {
    if (!movie || !selectedShowtime) {
      setBookedSeats([]);
      return;
    }

    const activeShow = shows.find((s) => String(s._id) === String(selectedShowId));
    const showBooked = Array.isArray(activeShow?.bookedSeats)
      ? activeShow.bookedSeats
      : [];

    if (!token) {
      setBookedSeats([...new Set(showBooked)]);
      return;
    }

    const fetchBookedSeats = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/bookings`, {
          params: { movieId: movie._id, showtime: selectedShowtime },
          headers: {
            Authorization: `Bearer ${token}`,
            'x-auth-token': token,
          },
        });

        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.bookings)
            ? res.data.bookings
            : [];

        const alreadyBooked = list
          .filter((b) => {
            const sameMovie =
              !b.movieId && !b.movie
                ? true
                : String(b.movieId || b.movie) === String(movie._id);
            const sameTime = !b.showtime || b.showtime === selectedShowtime;
            return sameMovie && sameTime;
          })
          .flatMap((b) => (Array.isArray(b.seats) ? b.seats : []));

        setBookedSeats([...new Set([...alreadyBooked, ...showBooked])]);
      } catch {
        setBookedSeats([...new Set(showBooked)]);
      }
    };

    fetchBookedSeats();
  }, [movie, selectedShowtime, selectedShowId, shows, token]);

  if (!movie) {
    return (
      <div className="im-card">
        <p style={{ color: 'var(--text-secondary)' }}>Movie not found.</p>
        <button type="button" className="im-btn-pink" onClick={() => navigate('/')}>
          ← Back to Movies
        </button>
      </div>
    );
  }

  const activeShowObj = shows.find((s) => String(s._id) === String(selectedShowId));
  const activeTheatreObj = theatres.find(
    (t) => String(t._id) === String(selectedTheatreId || activeShowObj?.theatre?._id || '')
  );
  const effectiveBasePrice = Number(activeShowObj?.basePrice ?? movie.price ?? 0);

  const handleShowtimeChange = (time) => {
    setSelectedShowtime(time);
    setSelectedSeats([]);
    setBookingMessage('');
    setBookingError('');
    setShowPaymentModal(false);
  };

  const toggleSeat = (seat) => {
    if (bookedSeats.includes(seat)) return;
    setSelectedSeats((prev) => {
      const updated = prev.includes(seat)
        ? prev.filter((item) => item !== seat)
        : [...prev, seat];
      return sortSeats(updated);
    });
  };

  const ticketSubtotal = selectedSeats.reduce(
    (sum, seat) => sum + effectiveBasePrice + getSeatExtraCharge(seat),
    0
  );
  const convenienceFee = selectedSeats.length > 0 ? selectedSeats.length * 20 : 0;
  const totalAmount = ticketSubtotal + convenienceFee;

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setBookingMessage('');
    setBookingError('');
    setPaymentError('');

    if (!token) {
      setBookingError('Please log in first so your auth token is sent with the booking.');
      navigate('/login');
      return;
    }
    if (!customerName.trim()) {
      setBookingError('Please enter your name.');
      return;
    }
    if (!selectedShowtime) {
      setBookingError('Please select a showtime.');
      return;
    }
    if (selectedSeats.length === 0) {
      setBookingError('Please select at least one seat.');
      return;
    }

    setShowPaymentModal(true);
  };

  const handleConfirmPaymentAndBook = async (e) => {
    e.preventDefault();
    setPaymentError('');

    if (paymentMethod === 'UPI' && (!upiId.trim() || !upiId.includes('@'))) {
      setPaymentError(
        'Please enter a valid UPI ID (e.g., saumya@okicici or 9876543210@ybl).'
      );
      return;
    }
    if (paymentMethod === 'Card') {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      if (cleanCard.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setPaymentError('Please enter valid Card Number, Expiry (MM/YY), and CVV.');
        return;
      }
    }

    const generatedTxnId = `TXN${Math.floor(10000000 + Math.random() * 90000000)}`;
    const paymentSummary =
      paymentMethod === 'UPI'
        ? `UPI (${upiId.trim()})`
        : paymentMethod === 'Card'
          ? `Card (•••• ${cardNumber.replace(/\s+/g, '').slice(-4)})`
          : paymentMethod === 'NetBanking'
            ? `Net Banking (${selectedBank})`
            : `Wallet (${selectedWallet})`;

    setSubmitting(true);
    try {
      await axios.post(
        `${API_BASE}/api/bookings`,
        {
          movie: movie._id,
          movieId: movie._id,
          movieTitle: movie.title,
          theatreId: activeTheatreObj?._id || undefined,
          theatreName: activeTheatreObj?.name || undefined,
          showId: activeShowObj?._id || undefined,
          showtime: selectedShowtime,
          seats: selectedSeats,
          totalPrice: totalAmount,
          totalAmount,
          customerName: customerName.trim(),
          paymentMethod: paymentSummary,
          transactionId: generatedTxnId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-auth-token': token,
          },
        }
      );

      let notif = null;
      try {
        const notifRes = await axios.post(`${API_BASE}/api/notifications/booking-alert`, {
          bookingId: generatedTxnId,
          movieTitle: movie.title,
          theatreName: activeTheatreObj?.name || '',
          showTime: selectedShowtime,
          seats: selectedSeats,
          amount: totalAmount,
          email: userEmail,
        });
        notif = notifRes.data?.notification || null;
      } catch {
        // Ignore alert error if booking succeeded
      }

      setBookingMessage(
        `Payment Successful (${generatedTxnId})! ${movie.title} (${selectedShowtime}) — Seats: ${selectedSeats.join(', ')} | Paid: ₹${totalAmount} via ${paymentSummary}`
      );
      setBookedSeats((prev) => [...new Set([...prev, ...selectedSeats])]);
      setSelectedSeats([]);
      setCustomerName('');
      setShowPaymentModal(false);
      if (onBookingSuccess) onBookingSuccess(notif);
    } catch (err) {
      setPaymentError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Payment processed, but booking failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMessage('');
    setReviewError('');

    if (!movie?._id) return;
    if (!reviewerName.trim() || !commentInput.trim()) {
      setReviewError('Please enter your name and review comment.');
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE}/api/reviews`,
        {
          movieId: movie._id,
          userName: reviewerName.trim(),
          rating: Number(ratingInput),
          comment: commentInput.trim(),
        },
        token
          ? {
              headers: {
                Authorization: `Bearer ${token}`,
                'x-auth-token': token,
              },
            }
          : undefined
      );

      setReviews((prev) => [res.data, ...prev]);
      setCommentInput('');
      setReviewMessage('Review & rating submitted!');
    } catch (err) {
      setReviewError(
        err.response?.data?.message || 'Could not submit review right now.'
      );
    }
  };

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div>
        <button type="button" className="im-btn-dark" onClick={() => navigate('/')}>
          ← Back to Movies
        </button>
      </div>

      <div className="im-card" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <img
          src={resolvePosterUrl(movie, posters)}
          alt={movie.title}
          onError={(e) => {
            const generated = generatePoster(movie.title);
            if (e.currentTarget.src !== generated) {
              e.currentTarget.src = generated;
            }
          }}
          style={{
            width: '180px',
            height: '250px',
            objectFit: 'cover',
            borderRadius: '10px',
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: '240px' }}>
          <h2 className="im-heading-pink" style={{ marginTop: 0 }}>
            {movie.title}
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0' }}>
            {movie.genre} • {movie.duration} • Base ₹{effectiveBasePrice} per seat
          </p>
          {movie.description && (
            <p style={{ color: 'var(--text-primary)', fontSize: '0.92rem', margin: '8px 0' }}>
              {movie.description}
            </p>
          )}

          {theatres.length > 0 && (
            <div className="im-field" style={{ maxWidth: '320px', marginTop: '14px' }}>
              <label>Select Theatre</label>
              <select
                className="im-select"
                value={selectedTheatreId}
                onChange={(e) => {
                  setSelectedTheatreId(e.target.value);
                  setSelectedShowId('');
                }}
              >
                <option value="">All Theatres</option>
                {theatres.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.city})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={{ marginTop: '16px' }}>
            <strong style={{ display: 'block', marginBottom: '8px' }}>
              1. Select Showtime:
            </strong>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {shows.length > 0
                ? shows.map((s) => {
                    const label = `${s.showDate} • ${s.showTime}`;
                    const isActive = String(selectedShowId) === String(s._id);
                    return (
                      <button
                        key={s._id}
                        type="button"
                        className={isActive ? 'im-btn-pink' : 'im-btn-dark'}
                        onClick={() => {
                          setSelectedShowId(s._id);
                          handleShowtimeChange(label);
                        }}
                      >
                        {s.theatre?.name ? `${s.theatre.name} — ` : ''}
                        {label}
                      </button>
                    );
                  })
                : (movie.showtimes || []).map((time) => (
                    <button
                      key={time}
                      type="button"
                      className={selectedShowtime === time ? 'im-btn-pink' : 'im-btn-dark'}
                      onClick={() => handleShowtimeChange(time)}
                    >
                      {time}
                    </button>
                  ))}
            </div>
          </div>
        </div>
      </div>

      <div className="im-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <strong>2. Select Seats:</strong>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Silver (A–B): ₹{effectiveBasePrice} • Gold (C–D): ₹{effectiveBasePrice + 50} •
              Platinum (E–F): ₹{effectiveBasePrice + 100}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '14px',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span>Available</span>
            <span style={{ color: '#4ade80' }}>Selected</span>
            <span style={{ color: '#fb7185' }}>Booked</span>
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginTop: '16px', paddingBottom: '6px' }}>
          <div style={{ minWidth: '500px', maxWidth: '560px', margin: '0 auto' }}>
            {SEAT_TIERS.map((tier) => (
              <div key={tier.name} style={{ marginBottom: '18px' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    letterSpacing: '0.6px',
                    color: 'var(--accent-pink)',
                    borderBottom: '1px solid var(--border-subtle)',
                    paddingBottom: '5px',
                    marginBottom: '10px',
                  }}
                >
                  ₹{effectiveBasePrice + tier.extra} {tier.name}
                </div>

                {tier.rows.map((row) => (
                  <div
                    key={row}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      marginBottom: '8px',
                    }}
                  >
                    <span
                      style={{
                        width: '22px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: 'var(--text-secondary)',
                        textAlign: 'center',
                      }}
                    >
                      {row}
                    </span>

                    {Array.from({ length: SEATS_PER_ROW }, (_, idx) => {
                      const seatNum = idx + 1;
                      const seatCode = `${row}${seatNum}`;
                      const isBooked = bookedSeats.includes(seatCode);
                      const isSelected = selectedSeats.includes(seatCode);
                      const hasAisle = AISLE_AFTER.includes(seatNum);

                      let bg = 'transparent';
                      let color = '#4ade80';
                      let border = '1px solid #22c55e';

                      if (isBooked) {
                        bg = '#27272a';
                        color = '#71717a';
                        border = '1px solid #3f3f46';
                      } else if (isSelected) {
                        bg = 'var(--accent-pink)';
                        color = '#ffffff';
                        border = '1px solid var(--accent-pink)';
                      }

                      return (
                        <button
                          key={seatCode}
                          type="button"
                          disabled={isBooked}
                          title={`${seatCode} - ${getSeatTierLabel(seatCode)}`}
                          onClick={() => toggleSeat(seatCode)}
                          style={{
                            width: '32px',
                            height: '30px',
                            borderRadius: '8px 8px 3px 3px',
                            border,
                            background: bg,
                            color,
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: 0,
                            cursor: isBooked ? 'not-allowed' : 'pointer',
                            marginRight: hasAisle ? '24px' : '0',
                          }}
                        >
                          {seatNum}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            ))}

            <div style={{ margin: '24px auto 0', textAlign: 'center' }}>
              <svg
                viewBox="0 0 400 40"
                width="100%"
                height="40"
                preserveAspectRatio="none"
                style={{ display: 'block' }}
              >
                <defs>
                  <linearGradient id="screenGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff4d79" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#ff4d79" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M10 34 Q200 0 390 34 L390 40 L10 40 Z" fill="url(#screenGlow)" />
                <path
                  d="M10 34 Q200 0 390 34"
                  fill="none"
                  stroke="#ff4d79"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              <span
                style={{
                  fontSize: '0.75rem',
                  letterSpacing: '1px',
                  color: 'var(--text-secondary)',
                }}
              >
                All eyes this way please!
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleProceedToPayment} style={{ marginTop: '22px', maxWidth: '460px' }}>
          <div className="im-field">
            <label>3. Your Name</label>
            <input
              type="text"
              className="im-input"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter your name"
            />
          </div>

          <div
            className="im-card"
            style={{ background: 'var(--bg-card)', marginBottom: '14px', fontSize: '0.88rem' }}
          >
            <div>
              <strong>Selected Seats:</strong>{' '}
              {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'No seats selected'}
            </div>
            <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
              Seat Charges ({selectedSeats.length} seats): ₹{ticketSubtotal}
            </div>
            <div style={{ color: 'var(--text-secondary)' }}>
              Convenience Fee: ₹{convenienceFee}
            </div>
            <div style={{ fontSize: '1.08rem', marginTop: '8px' }}>
              <strong>Total Payable:</strong>{' '}
              <span style={{ color: '#4ade80' }}>₹{totalAmount}</span>
            </div>
          </div>

          <button type="submit" className="im-btn-pink">
            Proceed to Payment (₹{totalAmount})
          </button>
        </form>

        {showPaymentModal && (
          <div
            className="im-card"
            style={{ background: 'var(--bg-card)', marginTop: '18px', maxWidth: '520px' }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <h3 className="im-heading-pink" style={{ margin: 0 }}>
                4. Choose Payment Option
              </h3>
              <button
                type="button"
                className="im-btn-dark"
                onClick={() => setShowPaymentModal(false)}
              >
                ✕ Close
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
              {[
                { id: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)' },
                { id: 'Card', label: 'Debit / Credit Card' },
                { id: 'NetBanking', label: 'Net Banking' },
                { id: 'Wallet', label: 'Wallet' },
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  className={paymentMethod === method.id ? 'im-btn-pink' : 'im-btn-dark'}
                  onClick={() => {
                    setPaymentMethod(method.id);
                    setPaymentError('');
                  }}
                >
                  {method.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleConfirmPaymentAndBook} style={{ display: 'grid', gap: '10px' }}>
              {paymentMethod === 'UPI' && (
                <div className="im-field">
                  <label>Enter UPI ID</label>
                  <input
                    type="text"
                    className="im-input"
                    placeholder="yourname@okicici or 9876543210@ybl"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                </div>
              )}

              {paymentMethod === 'Card' && (
                <>
                  <input
                    type="text"
                    className="im-input"
                    placeholder="Card Number (16 digits)"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      className="im-input"
                      placeholder="MM/YY"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                    <input
                      type="password"
                      className="im-input"
                      placeholder="CVV"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                    />
                  </div>
                </>
              )}

              {paymentMethod === 'NetBanking' && (
                <div className="im-field">
                  <label>Select Bank</label>
                  <select
                    className="im-select"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                  >
                    <option>State Bank of India</option>
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                    <option>Punjab National Bank</option>
                  </select>
                </div>
              )}

              {paymentMethod === 'Wallet' && (
                <div className="im-field">
                  <label>Select Wallet</label>
                  <select
                    className="im-select"
                    value={selectedWallet}
                    onChange={(e) => setSelectedWallet(e.target.value)}
                  >
                    <option>Paytm Wallet</option>
                    <option>Amazon Pay</option>
                    <option>PhonePe Wallet</option>
                    <option>Mobikwik</option>
                  </select>
                </div>
              )}

              <button type="submit" disabled={submitting} className="im-btn-pink">
                {submitting
                  ? 'Processing Payment...'
                  : `Pay ₹${totalAmount} & Confirm Ticket`}
              </button>
            </form>

            {paymentError && (
              <p style={{ color: '#fb7185', fontWeight: 700, marginTop: '10px' }}>
                {paymentError}
              </p>
            )}
          </div>
        )}

        {bookingMessage && (
          <p style={{ color: '#4ade80', fontWeight: 700, marginTop: '14px' }}>
            {bookingMessage}
          </p>
        )}
        {bookingError && (
          <p style={{ color: '#fb7185', fontWeight: 700, marginTop: '14px' }}>
            {bookingError}
          </p>
        )}
      </div>

      <div className="im-card">
        <h3 className="im-heading-pink">Reviews & Ratings ({reviews.length})</h3>
        <form
          onSubmit={handleReviewSubmit}
          style={{ display: 'grid', gap: '10px', maxWidth: '480px', marginBottom: '16px' }}
        >
          <input
            type="text"
            className="im-input"
            placeholder="Your Name"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
          />
          <select
            className="im-select"
            value={ratingInput}
            onChange={(e) => setRatingInput(Number(e.target.value))}
          >
            <option value={5}>★★★★★ (5 / 5)</option>
            <option value={4}>★★★★☆ (4 / 5)</option>
            <option value={3}>★★★☆☆ (3 / 5)</option>
            <option value={2}>★★☆☆☆ (2 / 5)</option>
            <option value={1}>★☆☆☆☆ (1 / 5)</option>
          </select>
          <textarea
            rows={3}
            className="im-textarea"
            placeholder="Write your review about this movie..."
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
          />
          <button type="submit" className="im-btn-pink" style={{ width: 'fit-content' }}>
            Submit Review
          </button>
        </form>

        {reviewMessage && (
          <p style={{ color: '#4ade80', fontWeight: 700, margin: '0 0 10px' }}>
            {reviewMessage}
          </p>
        )}
        {reviewError && (
          <p style={{ color: '#fb7185', fontWeight: 700, margin: '0 0 10px' }}>
            {reviewError}
          </p>
        )}

        {reviews.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>
            No reviews yet. Be the first to review {movie.title}!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '10px', maxWidth: '640px' }}>
            {reviews.map((rev, idx) => (
              <div
                key={rev._id || idx}
                className="im-card"
                style={{ background: 'var(--bg-card)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <strong>{rev.userName}</strong>
                  <span style={{ color: '#fbbf24', fontWeight: 700 }}>
                    {'★'.repeat(Number(rev.rating) || 5)} ({rev.rating}/5)
                  </span>
                </div>
                <p
                  style={{
                    margin: '6px 0 0',
                    color: 'var(--text-secondary)',
                    fontSize: '0.88rem',
                  }}
                >
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AuthPage({ mode, onAuthSuccess }) {
  const navigate = useNavigate();
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthMessage('');
    setAuthError('');

    const endpoint =
      mode === 'register'
        ? `${API_BASE}/api/auth/register`
        : `${API_BASE}/api/auth/login`;

    const payload =
      mode === 'register'
        ? { name: nameInput.trim(), email: emailInput.trim(), password: passwordInput }
        : { email: emailInput.trim(), password: passwordInput };

    try {
      const res = await axios.post(endpoint, payload);
      const receivedToken = res.data?.token || res.data?.data?.token || '';

      if (receivedToken) {
        onAuthSuccess(receivedToken, emailInput.trim());
        setPasswordInput('');
        setAuthMessage(
          mode === 'register'
            ? 'Account created and token saved successfully!'
            : 'Logged in successfully! You can now book seats.'
        );
        navigate('/');
      } else {
        setAuthMessage(res.data?.message || 'Success! Please log in to continue.');
        if (mode === 'register') navigate('/login');
      }
    } catch (err) {
      setAuthError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Authentication failed. Please check your credentials.'
      );
    }
  };

  return (
    <div className="im-auth-shell">
      <div className="im-auth-box">
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
          <button
            type="button"
            className={mode === 'login' ? 'im-btn-pink' : 'im-btn-dark'}
            onClick={() => {
              setAuthError('');
              setAuthMessage('');
              navigate('/login');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'im-btn-pink' : 'im-btn-dark'}
            onClick={() => {
              setAuthError('');
              setAuthMessage('');
              navigate('/register');
            }}
          >
            Register
          </button>
        </div>

        <h2 className="im-heading-pink" style={{ marginTop: 0 }}>
          {mode === 'register' ? 'Create Account' : 'Sign In'}
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
          {mode === 'register' && (
            <div className="im-field">
              <label>Full Name</label>
              <input
                type="text"
                className="im-input"
                placeholder="Full Name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
            </div>
          )}
          <div className="im-field">
            <label>Email</label>
            <input
              type="email"
              className="im-input"
              placeholder="Email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
          </div>
          <div className="im-field">
            <label>Password</label>
            <input
              type="password"
              className="im-input"
              placeholder="Password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="im-btn-pink">
            {mode === 'register' ? 'Create Account' : 'Login'}
          </button>
        </form>

        {authMessage && (
          <p style={{ color: '#4ade80', fontSize: '0.88rem', marginTop: '10px' }}>
            {authMessage}
          </p>
        )}
        {authError && (
          <p style={{ color: '#fb7185', fontSize: '0.88rem', marginTop: '10px' }}>
            {authError}
          </p>
        )}
      </div>
    </div>
  );
}

function IMoviesContent() {
  const navigate = useNavigate();
  const [notification, setNotification] = useState(null);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [posters, setPosters] = useState({});
  const [theatres, setTheatres] = useState([]);

  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('userEmail') || '');

  const [myBookings, setMyBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistMessage, setWatchlistMessage] = useState('');

  const loadCatalog = useCallback(() => {
    axios
      .get(`${API_BASE}/api/movies`)
      .then((res) => {
        setMovies(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch(() => {
        setError(
          'Failed to load movies. Please make sure the backend server is running on port 5000.'
        );
        setLoading(false);
      });

    axios
      .get(`${API_BASE}/api/theatres`)
      .then((res) => setTheatres(Array.isArray(res.data) ? res.data : []))
      .catch(() => setTheatres([]));
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    if (!movies.length) return undefined;
    let cancelled = false;

    const loadPosters = async () => {
      for (const movie of movies) {
        if (cancelled) return;
        try {
          const url = await fetchPosterFromWikipedia(movie.title);
          if (url && !cancelled) {
            setPosters((prev) => ({ ...prev, [movie.title]: url }));
          }
        } catch {
          // Keep fallback poster
        }
      }
    };

    loadPosters();

    return () => {
      cancelled = true;
    };
  }, [movies]);

  const fetchUserBookings = useCallback(async () => {
    if (!token) {
      setMyBookings([]);
      return;
    }

    setLoadingBookings(true);
    try {
      const res = await axios.get(`${API_BASE}/api/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-auth-token': token,
        },
      });

      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.bookings)
          ? res.data.bookings
          : [];

      setMyBookings(list);
    } catch {
      setMyBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  }, [token]);

  const fetchWatchlist = useCallback(async () => {
    if (!token) {
      setWatchlist([]);
      return;
    }

    try {
      const res = await axios.get(`${API_BASE}/api/favorites`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-auth-token': token,
        },
      });

      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.favorites)
          ? res.data.favorites
          : [];

      setWatchlist(list);
    } catch {
      setWatchlist([]);
    }
  }, [token]);

  useEffect(() => {
    fetchUserBookings();
    fetchWatchlist();
  }, [fetchUserBookings, fetchWatchlist]);

  const handleAuthSuccess = (newToken, email) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('userEmail', email);
    setToken(newToken);
    setUserEmail(email);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    setToken('');
    setUserEmail('');
    setMyBookings([]);
    setWatchlist([]);
    navigate('/');
  };

  const isMovieInWatchlist = (movieId) =>
    watchlist.some((item) => {
      const favMovieId =
        typeof item.movie === 'object' && item.movie !== null
          ? item.movie._id
          : item.movie || item.movieId;
      return String(favMovieId) === String(movieId);
    });

  const handleToggleWatchlist = async (e, movie) => {
    e.stopPropagation();
    setWatchlistMessage('');

    if (!token) {
      setWatchlistMessage('Please log in first to save movies in your Watchlist.');
      return;
    }

    const alreadySaved = isMovieInWatchlist(movie._id);
    try {
      if (alreadySaved) {
        await axios.delete(`${API_BASE}/api/favorites/${movie._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-auth-token': token,
          },
        });
        setWatchlistMessage(`Removed "${movie.title}" from Watchlist.`);
      } else {
        await axios.post(
          `${API_BASE}/api/favorites`,
          { movieId: movie._id },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'x-auth-token': token,
            },
          }
        );
        setWatchlistMessage(`Added "${movie.title}" to Watchlist.`);
      }
      fetchWatchlist();
    } catch (err) {
      setWatchlistMessage(
        err.response?.data?.message || 'Could not update Watchlist right now.'
      );
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!bookingId || !token) return;
    try {
      await axios.delete(`${API_BASE}/api/bookings/${bookingId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-auth-token': token,
        },
      });
      setMyBookings((prev) => prev.filter((item) => item._id !== bookingId));
    } catch {
      alert('Unable to cancel this booking right now.');
    }
  };

  const getMovieTitle = (booking) => {
    if (booking.movieTitle) return booking.movieTitle;
    if (booking.movie && typeof booking.movie === 'object' && booking.movie.title) {
      return booking.movie.title;
    }
    const matched = movies.find(
      (m) => String(m._id) === String(booking.movieId || booking.movie)
    );
    return matched ? matched.title : 'Movie Booking';
  };

  const handlePrintTicket = (booking, customTitle) => {
    const title = customTitle || getMovieTitle(booking);
    const amount = booking.totalPrice ?? booking.totalAmount ?? 0;
    const seatsText = Array.isArray(booking.seats)
      ? sortSeats(booking.seats).join(', ')
      : '-';
    const ticketWin = window.open('', '_blank', 'width=520,height=640');
    if (!ticketWin) return;

    ticketWin.document.write(`
      <html>
        <head>
          <title>IMovies Ticket - ${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; background: #f3f4f6; color: #111827; }
            .ticket { max-width: 420px; margin: 0 auto; background: #ffffff; border: 2px dashed #111827; border-radius: 12px; padding: 22px; }
            .brand { font-size: 22px; font-weight: bold; margin-bottom: 4px; }
            .badge { display: inline-block; background: #dcfce7; color: #15803d; font-size: 12px; font-weight: bold; padding: 3px 8px; border-radius: 4px; margin-bottom: 14px; }
            .row { margin: 8px 0; font-size: 14px; }
            .total { margin-top: 14px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 18px; font-weight: bold; color: #15803d; }
            .note { margin-top: 14px; font-size: 12px; color: #6b7280; }
          </style>
        </head>
        <body>
          <div class="ticket">
            <div class="brand">IMovies E-Ticket</div>
            <div class="badge">CONFIRMED & PAID</div>
            <div class="row"><strong>Movie:</strong> ${title}</div>
            <div class="row"><strong>Showtime:</strong> ${booking.showtime || '-'}</div>
            <div class="row"><strong>Seats:</strong> ${seatsText}</div>
            <div class="row"><strong>Guest Name:</strong> ${booking.customerName || '-'}</div>
            <div class="row"><strong>Payment Method:</strong> ${booking.paymentMethod || 'UPI'}</div>
            <div class="row"><strong>Transaction ID:</strong> ${booking.transactionId || booking._id || '-'}</div>
            <div class="total">Total Paid: ₹${amount}</div>
            <div class="note">Please arrive 15 minutes before showtime and present this ticket at entry.</div>
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    ticketWin.document.close();
  };

  const navStyle = ({ isActive }) => ({
    padding: '8px 14px',
    borderRadius: '8px',
    border: '1px solid var(--border-subtle)',
    background: isActive ? 'var(--accent-pink)' : 'var(--bg-surface)',
    color: isActive ? '#ffffff' : 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: '0.88rem',
    fontWeight: 600,
  });

  return (
    <div style={{ minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <h1 className="im-heading-pink" style={{ margin: 0, fontSize: '1.8rem' }}>
            IMovies
          </h1>

          {token ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.85rem', color: '#4ade80', fontWeight: 600 }}>
                Logged in ({userEmail || 'Active Session'})
              </span>
              <button type="button" className="im-btn-dark" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: 'flex',
            gap: '10px',
            marginTop: '14px',
            marginBottom: '18px',
            flexWrap: 'wrap',
          }}
        >
          <NavLink to="/" end style={navStyle}>
            Movies & Booking
          </NavLink>
          <NavLink to="/dashboard" style={navStyle}>
            Dashboard ({myBookings.length})
          </NavLink>
          <NavLink to="/admin" style={navStyle}>
            Admin Panel
          </NavLink>
          {!token && (
            <>
              <NavLink to="/login" style={navStyle}>
                Login Page
              </NavLink>
              <NavLink to="/register" style={navStyle}>
                Register Page
              </NavLink>
            </>
          )}
        </div>

        <NotificationBanner
          notification={notification}
          onClose={() => setNotification(null)}
        />

        <Routes>
          <Route
            path="/"
            element={
              <MoviesHome
                movies={movies}
                posters={posters}
                loading={loading}
                error={error}
                isMovieInWatchlist={isMovieInWatchlist}
                onToggleWatchlist={handleToggleWatchlist}
                watchlistMessage={watchlistMessage}
              />
            }
          />
          <Route
            path="/book/:movieId"
            element={
              <MovieBookingPage
                movies={movies}
                posters={posters}
                theatres={theatres}
                token={token}
                userEmail={userEmail}
                onBookingSuccess={(notif) => {
                  if (notif) setNotification(notif);
                  fetchUserBookings();
                }}
              />
            }
          />
          <Route
            path="/login"
            element={<AuthPage mode="login" onAuthSuccess={handleAuthSuccess} />}
          />
          <Route
            path="/register"
            element={<AuthPage mode="register" onAuthSuccess={handleAuthSuccess} />}
          />
          <Route
            path="/dashboard"
            element={
              <Dashboard
                token={token}
                userEmail={userEmail}
                movies={movies}
                posters={posters}
                myBookings={myBookings}
                loadingBookings={loadingBookings}
                watchlist={watchlist}
                onRefreshBookings={fetchUserBookings}
                onCancelBooking={handleCancelBooking}
                onToggleWatchlist={handleToggleWatchlist}
                onPrintTicket={handlePrintTicket}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <AdminMovies
                token={token}
                movies={movies}
                theatres={theatres}
                onDataRefresh={loadCatalog}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <IMoviesContent />
    </BrowserRouter>
  );
}