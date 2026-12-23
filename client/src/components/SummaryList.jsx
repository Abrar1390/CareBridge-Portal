const SummaryList = ({ title, items = [], emptyText = 'No data available yet.' }) => {
  const max = Math.max(1, ...items.map((item) => Number(item.count) || 0));

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
      </div>
      {items.length === 0 ? (
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>{emptyText}</p>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {items.map((item) => {
            const count = Number(item.count) || 0;
            const width = Math.round((count / max) * 100);
            return (
              <div key={item.label}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.88rem',
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontWeight: 500 }}>{item.label}</span>
                  <strong>{count}</strong>
                </div>
                <div
                  style={{
                    height: 8,
                    borderRadius: 999,
                    background: 'var(--bg-muted)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${width}%`,
                      height: '100%',
                      background: 'var(--primary)',
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SummaryList;
