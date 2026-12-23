import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="spinner-wrap" role="status">
      <Loader2 size={28} className="spin" color="#16a34a" />
      <span>{message}</span>
    </div>
  );
};

export default LoadingSpinner;
