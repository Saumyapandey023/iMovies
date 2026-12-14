import React from 'react';

export default function NotificationBanner({ notification, onClose }) {
  if (!notification) return null;

  return (
    <div
      style={{
        marginTop: 14,
        padding: '12px 16px',
        borderRadius: 10,
        border: '1px solid #16a34a',
        backgroundColor: '#dcfce7',
        color: '#14532d',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <div>
        <div style={{ fontWeight: 'bold', fontSize: 15 }}>
          {notification.title || 'Booking Confirmed'}
        </div>
        <div style={{ fontSize: 14, marginTop: 4 }}>
          {notification.message}
        </div>
        {(notification.channel || notification.id) && (
          <div style={{ fontSize: 12, marginTop: 4, opacity: 0.85 }}>
            {notification.channel ? `Channel: ${notification.channel}` : ''}
            {notification.channel && notification.id ? ' • ' : ''}
            {notification.id ? `Alert ID: ${notification.id}` : ''}
          </div>
        )}
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          style={{
            padding: '4px 10px',
            borderRadius: 6,
            border: '1px solid #15803d',
            backgroundColor: '#ffffff',
            color: '#14532d',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}