const STATUS_VARIANT_MAP = {
  Open: 'green',
  Approved: 'green',
  Collected: 'green',
  Distributed: 'green',
  Completed: 'blue',
  Confirmed: 'blue',
  'Collection Scheduled': 'blue',
  'In Progress': 'amber',
  Pending: 'amber',
  Pledged: 'amber',
  Full: 'slate',
  Cancelled: 'red',
  Rejected: 'red',
  Active: 'green',
  Inactive: 'red',
  admin: 'blue',
  coordinator: 'green',
  volunteer: 'slate',
};

const StatusBadge = ({ status }) => {
  const variant = STATUS_VARIANT_MAP[status] || 'slate';
  return <span className={`badge badge-${variant}`}>{status}</span>;
};

export default StatusBadge;
