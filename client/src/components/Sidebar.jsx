export default function Sidebar({ activeCategory, setActiveCategory, searchTerm, setSearchTerm }) {
  const categories = ['All', 'Bollywood', 'Hollywood', 'New Release'];

  return (
    <aside
      style={{
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 10,
        padding: 16,
        minWidth: 230,
        alignSelf: 'flex-start',
      }}
    >
      <h3 style={{ margin: '0 0 12px', fontSize: 16, color: '#111827' }}>Browse & Filter</h3>

      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search movie or genre..."
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '8px 10px',
          borderRadius: 6,
          border: '1px solid #d1d5db',
          background: '#ffffff',
          color: '#111827',
          marginBottom: 14,
          fontSize: 13,
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            style={{
              textAlign: 'left',
              padding: '8px 12px',
              borderRadius: 6,
              border: '1px solid #e5e7eb',
              background: activeCategory === cat ? '#111827' : '#f9fafb',
              color: activeCategory === cat ? '#ffffff' : '#111827',
              fontWeight: 'bold',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {cat}
          </button>
        ))}
      </div>
    </aside>
  );
}