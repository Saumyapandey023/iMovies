import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminDashboard({ token }) {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [theatreForm, setTheatreForm] = useState({
    name: '',
    city: '',
    address: '',
    screens: 2,
    amenities: 'Dolby Atmos, Recliner',
  });
  const [statusMsg, setStatusMsg] = useState('');

  const loadAdminData = async () => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const [ovRes, usersRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/overview`, { headers }),
        fetch(`${API_BASE}/api/admin/users`, { headers }),
      ]);
      if (ovRes.ok) {
        const ovData = await ovRes.json();
        setOverview(ovData);
      }
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
    } catch (err) {
      setStatusMsg('Admin data load karne mein error aaya.');
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleAddTheatre = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      const res = await fetch(`${API_BASE}/api/theatres`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(theatreForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || 'Theatre add nahi ho saka.');
        return;
      }
      setTheatreForm({
        name: '',
        city: '',
        address: '',
        screens: 2,
        amenities: 'Dolby Atmos, Recliner',
      });
      setStatusMsg(`Theatre "${data.name}" add ho gaya.`);
      loadAdminData();
    } catch (err) {
      setStatusMsg('Server se connect nahi ho paya.');
    }
  };

  const stats = overview?.stats || {};

  return (
    <div style={{ padding: '16px' }}>
      <h2>Admin Dashboard</h2>
      {statusMsg && <p>{statusMsg}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
        <div><strong>Movies:</strong> {stats.movies ?? 0}</div>
        <div><strong>Theatres:</strong> {stats.theatres ?? 0}</div>
        <div><strong>Shows:</strong> {stats.shows ?? 0}</div>
        <div><strong>Bookings:</strong> {stats.bookings ?? 0}</div>
        <div><strong>Users:</strong> {stats.users ?? 0}</div>
        <div><strong>Revenue:</strong> ₹{stats.totalRevenue ?? 0}</div>
      </div>

      <form onSubmit={handleAddTheatre} style={{ marginBottom: '24px' }}>
        <h3>Add New Theatre</h3>
        <input
          type="text"
          placeholder="Theatre Name"
          value={theatreForm.name}
          onChange={(e) => setTheatreForm({ ...theatreForm, name: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="City"
          value={theatreForm.city}
          onChange={(e) => setTheatreForm({ ...theatreForm, city: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Address"
          value={theatreForm.address}
          onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })}
          required
        />
        <input
          type="number"
          min="1"
          placeholder="Screens"
          value={theatreForm.screens}
          onChange={(e) => setTheatreForm({ ...theatreForm, screens: e.target.value })}
        />
        <button type="submit">Add Theatre</button>
      </form>

      <h3>Registered Users ({users.length})</h3>
      <ul>
        {users.map((u) => (
          <li key={u._id}>
            {u.name || 'User'} — {u.email} {u.role ? `(${u.role})` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}