import LoadingSpinner from './LoadingSpinner';

const DataTable = ({
  columns,
  data = [],
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  EmptyIcon,
}) => {
  if (loading) {
    return <LoadingSpinner message="Loading records..." />;
  }

  if (!data.length) {
    return (
      <div className="empty-state">
        {EmptyIcon && <EmptyIcon size={36} color="#94a3b8" />}
        <h3>{emptyTitle}</h3>
        <p style={{ margin: 0, fontSize: '0.88rem' }}>{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row.id || idx}>
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
