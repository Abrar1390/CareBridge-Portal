import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import FormInput from '../../components/FormInput';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = ['Food', 'Clothing', 'Books', 'Stationery', 'Hygiene Products', 'Medical Supplies', 'Other'];

const CreateDonationPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    item_name: '',
    category: 'Food',
    description: '',
    quantity: '',
    unit: 'kg',
    collection_location: '',
    preferred_collection_date: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/donations', {
        ...form,
        quantity: Number(form.quantity),
      });
      toast.success('Donation pledge submitted successfully!');
      navigate('/volunteer/donations');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit donation pledge.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Pledge Donation">
      <div className="page-header">
        <div>
          <h1>Submit a Donation Pledge</h1>
          <p className="page-subtitle">Pledge essential items for collection and distribution.</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <FormInput
              label="Item Name"
              name="item_name"
              value={form.item_name}
              onChange={handleChange}
              placeholder="e.g., Winter Blankets, Basmati Rice"
              required
            />
            <FormInput
              label="Category"
              name="category"
              as="select"
              value={form.category}
              onChange={handleChange}
              options={CATEGORIES}
              required
            />
          </div>

          <div className="form-row">
            <FormInput
              label="Quantity"
              name="quantity"
              type="number"
              min="0.1"
              step="any"
              value={form.quantity}
              onChange={handleChange}
              placeholder="e.g., 25"
              required
            />
            <FormInput
              label="Unit of Measurement"
              name="unit"
              value={form.unit}
              onChange={handleChange}
              placeholder="e.g., kg, boxes, pieces, kits"
              required
            />
          </div>

          <div className="form-row">
            <FormInput
              label="Collection Location"
              name="collection_location"
              value={form.collection_location}
              onChange={handleChange}
              placeholder="Pickup address or drop-off point"
              required
            />
            <FormInput
              label="Preferred Collection Date"
              name="preferred_collection_date"
              type="date"
              value={form.preferred_collection_date}
              onChange={handleChange}
              required
            />
          </div>

          <FormInput
            label="Item Description"
            name="description"
            as="textarea"
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="Condition, packaging details, expiry notes (if applicable)..."
          />

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Gift size={16} />
            {submitting ? 'Submitting Pledge...' : 'Submit Donation Pledge'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default CreateDonationPage;
