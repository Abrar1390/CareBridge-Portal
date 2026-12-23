const DashboardCard = ({ title, value, icon: Icon, color = '#16a34a', bg = '#dcfce7' }) => {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value ?? 0}</div>
      </div>
      {Icon && (
        <div className="stat-icon" style={{ backgroundColor: bg, color }}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
};

export default DashboardCard;
