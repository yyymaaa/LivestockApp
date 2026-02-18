import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import api from '../api/api';
import { BASE_URL } from '../config';

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    status: '',
  });
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    async function fetchListing() {
      try {
        const res = await api.get(`${BASE_URL}/admin/listings/${id}`);
        const listing = res.data;
        setForm({
          title: listing.title,
          status: listing.status,
        });
        setType(listing.listing_type);
      } catch (err) {
        console.error('Failed to load listing details:', err);
        setError('Failed to load listing details.');
      } finally {
        setLoading(false);
      }
    }

    fetchListing();
  }, [id]);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`${BASE_URL}/admin/listings/${id}`, form);
      setSuccessMessage('Listing updated successfully!');
      setTimeout(() => {
        setSuccessMessage('');
        navigate('/listings');
      }, 3000);
    } catch (err) {
      console.error('Update failed', err.response?.data || err.message);
      alert('Update failed. Please try again.');
    }
  };

  const handleGoBack = () => {
    navigate('/listings');
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={styles.container}>
      <button onClick={handleGoBack} style={styles.backBtn}>
        <FiArrowLeft style={{ marginRight: '6px' }} />
        Back to Listings
      </button>

      <h2 style={styles.heading}>Edit {type} Listing</h2>

      {successMessage && <p style={styles.success}>{successMessage}</p>}

      <form onSubmit={handleUpdate}>
        <div style={styles.field}>
          <label style={styles.label}>Title</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            style={styles.input}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="available">Available</option>
            <option value="limited stock">Limited Stock</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>

        <button type="submit" style={styles.submitBtn}>
          Save Changes
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '600px',
    margin: '0 auto',
  },
  heading: {
    fontSize: '1.5rem',
    marginBottom: '1rem',
    color: '#14532d',
    fontWeight: 600,
  },
  field: {
    marginBottom: '1rem',
  },
  label: {
    display: 'block',
    fontWeight: 500,
    marginBottom: '0.4rem',
  },
  input: {
    width: '100%',
    padding: '0.5rem',
    borderRadius: '0.375rem',
    border: '1px solid #d1d5db',
    fontSize: '1rem',
  },
  submitBtn: {
    marginTop: '1rem',
    padding: '0.5rem 1.25rem',
    fontSize: '1rem',
    fontWeight: 600,
    backgroundColor: '#15803d',
    color: '#fff',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: 'pointer',
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '1rem',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#2563eb',
    fontWeight: 500,
    fontSize: '0.95rem',
    cursor: 'pointer',
  },
  success: {
    color: '#15803d',
    marginBottom: '1rem',
    fontWeight: 500,
  },
};

