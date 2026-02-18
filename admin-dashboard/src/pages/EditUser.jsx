import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import api from '../api/api';
import { BASE_URL } from '../config';

export default function EditUser() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await api.get(`${BASE_URL}/admin/users/${userId}`);
        setUser(res.data);
      } catch (err) {
        console.error('Error fetching user:', err);
        setError('Failed to load user.');
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [userId]);

  const handleGoBack = () => navigate('/admin/users');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`${BASE_URL}/admin/users/${userId}`, user);
      setSuccessMessage('User updated successfully!');
      setTimeout(() => {
        setSuccessMessage('');
        navigate('/users');
      }, 3000);
    } catch (err) {
      console.error('Error updating user:', err);
      alert('Failed to update user.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;
  if (error) return <p style={{ padding: '2rem', color: 'red' }}>{error}</p>;
  if (!user) return null;

  return (
    <div style={styles.container}>
      <button onClick={handleGoBack} style={styles.backBtn}>
        <FiArrowLeft style={{ marginRight: '6px' }} />
        Back to Users
      </button>

      <h2 style={styles.heading}>Edit User</h2>

      {successMessage && <p style={styles.success}>{successMessage}</p>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>Username</label>
        <input
          name="username"
          value={user.username}
          onChange={handleChange}
          style={styles.input}
        />

        <label style={styles.label}>Email</label>
        <input
          name="email"
          type="email"
          value={user.email}
          onChange={handleChange}
          style={styles.input}
        />

        <label style={styles.label}>Role</label>
        <select
          name="role"
          value={user.role}
          onChange={handleChange}
          style={styles.input}
        >
          <option value="admin">Admin</option>
          <option value="Farmer">Farmer</option>
          <option value="Livestock Service Provider">Service Provider</option>
          <option value="Livestock Product Buyer">Product Buyer</option>
        </select>

        <label style={styles.label}>Contact Info</label>
        <input
          name="contact_info"
          value={user.contact_info}
          onChange={handleChange}
          style={styles.input}
        />

        <button type="submit" style={styles.saveBtn} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '500px',
    margin: '0 auto',
    padding: '2rem',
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
  heading: {
    fontSize: '1.5rem',
    marginBottom: '1.5rem',
    color: '#14532d',
  },
  success: {
    color: '#15803d',
    marginBottom: '1rem',
    fontWeight: 500,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  label: {
    fontWeight: 'bold',
  },
  input: {
    padding: '0.5rem',
    fontSize: '1rem',
    borderRadius: '0.375rem',
    border: '1px solid #ccc',
  },
  saveBtn: {
    marginTop: '1rem',
    backgroundColor: '#14532d',
    color: 'white',
    padding: '0.75rem',
    fontSize: '1rem',
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
  },
};
