import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import {
  AISLE_AFTER,
  API_BASE,
  SEATS_PER_ROW,
  SEAT_TIERS,
  getSeatExtraCharge,
  getSeatTierLabel,
  sortSeats,
} from '../utils/movieHelpers';

const SOCKET_URL = import.meta.env.VITE_API_URL || API_BASE || 'http://localhost:5000';

export default function MovieBooking({
  movies,
  theatres,
  token,
  userEmail,
  onBookingSuccess,
  setNotification,
}) {
  const { movieId } = useParams();
  const navigate = useNavigate();

  const selectedMovie = movies.find((m) => String(m._id) === String(movieId));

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
    if (selectedMovie && !selectedShowtime) {
      setSelectedShowtime(selectedMovie.showtimes?.[0] || '');
    }
  }, [selectedMovie, selectedShowtime]);

  useEffect(() => {
    if (!selectedMovie?._id) return;

    axios
      .get(`${API_BASE}/api/reviews`, { params: { movieId: selectedMovie._id } })
      .then((res) => setReviews(Array.isArray(res.data) ? res.data : []))
      .catch(() => setReviews([]));

    axios
      .get(`${API_BASE}/api/shows`, {
        params: {
          movieId: selectedMovie._id,
          ...(selectedTheatreId ? { theatreId: selectedTheatreId } : {}),
        },
      })
      .then((res) => setShows(Array.isArray(res.data) ? res.data : []))
      .catch(() => setShows([]));
  }, [selectedMovie, selectedTheatreId]);

  useEffect(() => {
    if (!selectedMovie || !selectedShowtime) return;

    axios
      .get(`${API_BASE}/api/bookings`, {
        params: { movieId: selectedMovie._id, showtime: selectedShowtime },
        headers: token ? { Authorization: `Bearer ${token}`, 'x-auth-token': token } : undefined,
      })
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.bookings || [];
        const alreadyBooked = list
          .filter((b) => {
            const sameMovie =
              !b.movieId && !b.movie
                ? true
                : String(b.movieId || b.movie) === String(selectedMovie._id);
            const sameTime = !b.showtime || b.showtime === selectedShowtime;
            return sameMovie && sameTime;
          })
          .flatMap((b) => (Array.isArray(b.seats) ? b.seats : []));

        const activeShow = shows.find((s) => String(s._id) === String(selectedShowId));
        const showBooked = Array.isArray(activeShow?.bookedSeats) ? activeShow.bookedSeats : [];
        setBookedSeats([...new Set([...alreadyBooked, ...showBooked])]);
      })
      .catch(() => setBookedSeats([]));
  }, [selectedMovie, selectedShowtime, selectedShowId, shows, token]);

  useEffect(() => {
    if (!selectedMovie?._id) return undefined;

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    const isSameShow = (payload) => {
      const sameMovie = String(payload?.movieId || '') === String(selectedMovie._id);
      const sameShow =
        !selectedShowtime ||
        !payload?.showtime ||
        String(payload.showtime) === String(selectedShowtime);
      return sameMovie && sameShow;
    };

    const handleSeatsBooked = (payload) => {
      if (!isSameShow(payload) || !Array.isArray(payload?.seats)) return;
      setBookedSeats((prev) => [...new Set([...prev, ...payload.seats])]);
      setSelectedSeats((prev) => prev.filter((seat) => !payload.seats.includes(seat)));
    };

    const handleSeatsReleased = (payload) => {
      if (!isSameShow(payload) || !Array.isArray(payload?.seats)) return;
      const releasedSet = new Set(payload.seats);
      setBookedSeats((prev) => prev.filter((seat) => !releasedSet.has(seat)));
    };

    socket.on('seats-booked', handleSeatsBooked);
    socket.on('seats-released', handleSeatsReleased);

    return () => {
      socket.off('seats-booked', handleSeatsBooked);
      socket.off('seats-released', handleSeatsReleased);
      socket.disconnect();
    };
  }, [selectedMovie, selectedShowtime]);

  if (!selectedMovie) {
    return (
      <div className="card">
        <p>Movie nahi mili.</p>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
          ← Back to Movies
        </button>
      </div>
    );
  }

  const activeShowObj = shows.find((s) => String(s._id) === String(selectedShowId));
  const activeTheatreObj = theatres.find(
    (t) => String(t._id) === String(selectedTheatreId || activeShowObj?.theatre?._id || '')
  );
  const effectiveBasePrice = Number(activeShowObj?.basePrice ?? selectedMovie.price ?? 0);

  const ticketSubtotal = selectedSeats.reduce(
    (sum, seat) => sum + effectiveBasePrice + getSeatExtraCharge(seat),
    0
  );
  const convenienceFee = selectedSeats.length > 0 ? selectedSeats.length * 20 : 0;
  const totalAmount = ticketSubtotal + convenienceFee;

  const toggleSeat = (seat) => {
    if (bookedSeats.includes(seat)) return;
    setSelectedSeats((prev) =>
      sortSeats(prev.includes(seat) ? prev.filter((item) => item !== seat) : [...prev, seat])
    );
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setBookingError('');
    setPaymentError('');
    if (!token) {
      setBookingError('Ticket book karne ke liye pehle Login karein.');
      return;
    }
    if (!customerName.trim()) {
      setBookingError('Apna naam enter karein.');
      return;
    }
    if (!selectedShowtime || selectedSeats.length === 0) {
      setBookingError('Showtime aur kam se kam 1 seat select karein.');
      return;
    }
    setShowPaymentModal(true);
  };

  const completeBookingAfterPayment = async (verifiedTxnId, methodLabel) => {
    await axios.post(
      `${API_BASE}/api/bookings`,
      {
        movie: selectedMovie._id,
        movieId: selectedMovie._id,
        movieTitle: selectedMovie.title,
        theatreId: activeTheatreObj?._id,
        theatreName: activeTheatreObj?.name,
        showId: activeShowObj?._id,
        showtime: selectedShowtime,
        seats: selectedSeats,
        totalPrice: totalAmount,
        totalAmount,
        customerName: customerName.trim(),
        paymentMethod: methodLabel,
        transactionId: verifiedTxnId,
        paymentStatus: 'Paid',
      },
      { headers: { Authorization: `Bearer ${token}`, 'x-auth-token': token } }
    );

    try {
      const notifRes = await axios.post(`${API_BASE}/api/notifications/booking-alert`, {
        bookingId: verifiedTxnId,
        movieTitle: selectedMovie.title,
        theatreName: activeTheatreObj?.name || '',
        showTime: selectedShowtime,
        seats: selectedSeats,
        amount: totalAmount,
        email: userEmail,
      });
      if (notifRes.data?.notification && setNotification) {
        setNotification(notifRes.data.notification);
      }
    } catch {
      // Ignore alert error
    }

    setBookingMessage(
      `Booking Confirmed (${verifiedTxnId})! Seats: ${selectedSeats.join(', ')} | Paid ₹${totalAmount}`
    );
    setBookedSeats((prev) => [...new Set([...prev, ...selectedSeats])]);
    setSelectedSeats([]);
    setShowPaymentModal(false);
    if (onBookingSuccess) onBookingSuccess();
  };

  const handleConfirmPaymentAndBook = async (e) => {
    e.preventDefault();
    setPaymentError('');

    if (paymentMethod === 'UPI' && (!upiId.trim() || !upiId.includes('@'))) {
      setPaymentError('Valid UPI ID enter karein (e.g., name@okicici).');
      return;
    }
    if (paymentMethod === 'Card') {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      if (cleanCard.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setPaymentError('Valid Card details enter karein.');
        return;
      }
    }

    const fallbackTxnId = `TXN${Math.floor(10000000 + Math.random() * 90000000)}`;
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
      const orderRes = await axios.post(
        `${API_BASE}/api/payment/create-order`,
        { amount: totalAmount },
        token ? { headers: { Authorization: `Bearer ${token}`, 'x-auth-token': token } } : undefined
      );

      const { gatewayMode, order, keyId } = orderRes.data || {};
      const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID || keyId;

      if (gatewayMode === 'razorpay' && rzpKey && window.Razorpay) {
        const options = {
          key: rzpKey,
          amount: order.amount,
          currency: order.currency || 'INR',
          name: 'IMovies',
          description: `${selectedMovie.title} (${selectedSeats.join(', ')})`,
          order_id: order.id,
          prefill: {
            name: customerName.trim(),
            email: userEmail || '',
          },
          theme: { color: '#f43f5e' },
          handler: async (response) => {
            try {
              const verifyRes = await axios.post(`${API_BASE}/api/payment/verify`, {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                gatewayMode: 'razorpay',
              });
              const finalTxnId = verifyRes.data?.transactionId || response.razorpay_payment_id;
              await completeBookingAfterPayment(finalTxnId, `Razorpay • ${paymentSummary}`);
            } catch (verifyErr) {
              setPaymentError(verifyErr.response?.data?.message || 'Payment verification failed.');
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
              setPaymentError('Payment window band kar diya gaya.');
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
        return;
      }

      const verifyRes = await axios.post(`${API_BASE}/api/payment/verify`, {
        razorpay_payment_id: fallbackTxnId,
        gatewayMode: 'demo',
      });
      await completeBookingAfterPayment(
        verifyRes.data?.transactionId || fallbackTxnId,
        paymentSummary
      );
    } catch (err) {
      setPaymentError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewMessage('');
    if (!reviewerName.trim() || !commentInput.trim()) {
      setReviewError('Naam aur review comment likhein.');
      return;
    }
    try {
      const res = await axios.post(
        `${API_BASE}/api/reviews`,
        {
          movieId: selectedMovie._id,
          userName: reviewerName.trim(),
          rating: Number(ratingInput),
          comment: commentInput.trim(),
        },
        token ? { headers: { Authorization: `Bearer ${token}`, 'x-auth-token': token } } : undefined
      );
      setReviews((prev) => [res.data, ...prev]);
      setCommentInput('');
      setReviewMessage('Review submit ho gaya!');
    } catch {
      setReviewError('Review submit nahi ho paya.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div className="card">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
          ← Back to Movies
        </button>

        <h1 className="page-title" style={{ marginTop: '14px' }}>{selectedMovie.title}</h1>
        <p className="muted">
          {selectedMovie.genre} • {selectedMovie.duration} • Base ₹{effectiveBasePrice} per seat
        </p>

        {theatres.length > 0 && (
          <div className="form-group" style={{ maxWidth: '360px', marginTop: '16px' }}>
            <label>Select Theatre</label>
            <select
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

        <div style={{ marginTop: '18px' }}>
          <strong>1. Select Showtime</strong>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
            {shows.length > 0
              ? shows.map((s) => {
                  const label = `${s.showDate} • ${s.showTime}`;
                  const active = String(selectedShowId) === String(s._id);
                  return (
                    <button
                      key={s._id}
                      type="button"
                      className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => {
                        setSelectedShowId(s._id);
                        setSelectedShowtime(label);
                        setSelectedSeats([]);
                      }}
                    >
                      {s.theatre?.name ? `${s.theatre.name} — ` : ''}{label}
                    </button>
                  );
                })
              : (selectedMovie.showtimes || []).map((time) => (
                  <button
                    key={time}
                    type="button"
                    className={`btn ${selectedShowtime === time ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => {
                      setSelectedShowtime(time);
                      setSelectedSeats([]);
                    }}
                  >
                    {time}
                  </button>
                ))}
          </div>
        </div>

        <div style={{ marginTop: '24px' }}>
          <strong>2. Select Seats</strong>
          <p className="muted" style={{ fontSize: '0.85rem' }}>
            Silver (A–B): ₹{effectiveBasePrice} • Gold (C–D): ₹{effectiveBasePrice + 50} • Platinum (E–F): ₹{effectiveBasePrice + 100}
          </p>

          <div style={{ overflowX: 'auto', marginTop: '16px' }}>
            <div style={{ minWidth: '480px', maxWidth: '540px', margin: '0 auto' }}>
              {SEAT_TIERS.map((tier) => (
                <div key={tier.name} style={{ marginBottom: '18px' }}>
                  <div className="muted" style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '8px' }}>
                    ₹{effectiveBasePrice + tier.extra} {tier.name}
                  </div>
                  {tier.rows.map((row) => (
                    <div
                      key={row}
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '6px',
                        marginBottom: '8px',
                      }}
                    >
                      <span className="muted" style={{ width: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                        {row}
                      </span>
                      {Array.from({ length: SEATS_PER_ROW }, (_, idx) => {
                        const seatNum = idx + 1;
                        const seatCode = `${row}${seatNum}`;
                        const isBooked = bookedSeats.includes(seatCode);
                        const isSelected = selectedSeats.includes(seatCode);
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
                              borderRadius: '7px 7px 3px 3px',
                              border: isBooked ? '1px solid #374151' : '1px solid #22c55e',
                              background: isBooked ? '#1f2937' : isSelected ? '#16a34a' : 'transparent',
                              color: isBooked ? '#6b7280' : isSelected ? '#fff' : '#4ade80',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: isBooked ? 'not-allowed' : 'pointer',
                              marginRight: AISLE_AFTER.includes(seatNum) ? '22px' : 0,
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
              <div style={{ textAlign: 'center', marginTop: '18px' }}>
                <div
                  style={{
                    height: '4px',
                    background: 'linear-gradient(90deg, transparent, #3b82f6, transparent)',
                    borderRadius: '999px',
                  }}
                />
                <span className="muted" style={{ fontSize: '0.78rem' }}>All eyes this way please!</span>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleProceedToPayment} style={{ marginTop: '24px', maxWidth: '460px' }}>
          <div className="form-group">
            <label>3. Your Name</label>
            <input
              type="text"
              placeholder="Enter guest name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div className="card" style={{ background: 'var(--bg-elevated)', marginBottom: '14px' }}>
            <p style={{ margin: '4px 0' }}>
              <strong>Selected Seats:</strong> {selectedSeats.length ? selectedSeats.join(', ') : 'None'}
            </p>
            <p className="muted" style={{ margin: '4px 0', fontSize: '0.9rem' }}>
              Tickets: ₹{ticketSubtotal} + Convenience Fee: ₹{convenienceFee}
            </p>
            <p style={{ margin: '8px 0 0', fontSize: '1.15rem', fontWeight: 700 }}>
              Total Payable: ₹{totalAmount}
            </p>
          </div>

          <button type="submit" className="btn btn-primary">
            Proceed to Payment (₹{totalAmount})
          </button>
        </form>

        {bookingError && <p style={{ color: '#ff6b6b', marginTop: '12px' }}>{bookingError}</p>}
        {bookingMessage && (
          <div className="banner-success" style={{ marginTop: '14px' }}>
            {bookingMessage}
          </div>
        )}

        {showPaymentModal && (
          <div className="card" style={{ marginTop: '20px', maxWidth: '500px', background: 'var(--bg-elevated)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <h3 style={{ margin: 0 }}>4. Payment Method</h3>
              <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
              {['UPI', 'Card', 'NetBanking', 'Wallet'].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`btn ${paymentMethod === m ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPaymentMethod(m)}
                >
                  {m}
                </button>
              ))}
            </div>

            <form onSubmit={handleConfirmPaymentAndBook}>
              {paymentMethod === 'UPI' && (
                <div className="form-group">
                  <label>UPI ID</label>
                  <input
                    type="text"
                    placeholder="yourname@okicici"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                </div>
              )}
              {paymentMethod === 'Card' && (
                <div style={{ display: 'grid', gap: '10px', marginBottom: '12px' }}>
                  <input
                    type="text"
                    placeholder="Card Number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                    />
                  </div>
                </div>
              )}
              {paymentMethod === 'NetBanking' && (
                <div className="form-group">
                  <label>Select Bank</label>
                  <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)}>
                    <option>State Bank of India</option>
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                  </select>
                </div>
              )}
              {paymentMethod === 'Wallet' && (
                <div className="form-group">
                  <label>Select Wallet</label>
                  <select value={selectedWallet} onChange={(e) => setSelectedWallet(e.target.value)}>
                    <option>Paytm Wallet</option>
                    <option>Amazon Pay</option>
                    <option>PhonePe Wallet</option>
                  </select>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting ? 'Processing...' : `Pay ₹${totalAmount} & Confirm Ticket`}
              </button>
              {paymentError && <p style={{ color: '#ff6b6b', marginTop: '10px' }}>{paymentError}</p>}
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Reviews & Ratings ({reviews.length})</h3>
        <form
          onSubmit={handleReviewSubmit}
          style={{ display: 'grid', gap: '10px', maxWidth: '480px', marginBottom: '16px' }}
        >
          <input
            type="text"
            placeholder="Your Name"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
          />
          <select value={ratingInput} onChange={(e) => setRatingInput(Number(e.target.value))}>
            <option value={5}>★★★★★ (5/5)</option>
            <option value={4}>★★★★☆ (4/5)</option>
            <option value={3}>★★★☆☆ (3/5)</option>
            <option value={2}>★★☆☆☆ (2/5)</option>
            <option value={1}>★☆☆☆☆ (1/5)</option>
          </select>
          <textarea
            rows={3}
            placeholder="Write your review..."
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
            Submit Review
          </button>
        </form>
        {reviewMessage && <p style={{ color: '#6ee7a8' }}>{reviewMessage}</p>}
        {reviewError && <p style={{ color: '#ff6b6b' }}>{reviewError}</p>}

        <div style={{ display: 'grid', gap: '10px' }}>
          {reviews.map((rev, i) => (
            <div key={rev._id || i} className="card" style={{ background: 'var(--bg-elevated)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{rev.userName}</strong>
                <span style={{ color: '#fbbf24' }}>
                  {'★'.repeat(Number(rev.rating) || 5)} ({rev.rating}/5)
                </span>
              </div>
              <p className="muted" style={{ margin: '6px 0 0' }}>
                {rev.comment}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}