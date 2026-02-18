import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '@components/AdminLayout';

export default function Listings() {
  const [listings, setListings] = useState([]);
  const [type, setType] = useState('all');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const navigate = useNavigate();
  const { user } = useAuth();

  const fetchListings = async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint = `${BASE_URL}/admin/listings?type=${type}&search=${search}&page=${page}&limit=${limit}`;
      const res = await api.get(endpoint);
      setListings(res.data.listings);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch listings', err);
      setError('Failed to load listings.');
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    const delayFetch = setTimeout(() => {
      fetchListings();
    }, 500); 

    return () => clearTimeout(delayFetch); 
  }, [type, page, search]);

  const filteredListings =
    status === 'all' ? listings : listings.filter((item) => item.status === status);

  const handleEdit = (id) => {
    navigate(`/editListings/${id}`);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.delete(`${BASE_URL}/admin/listings/${id}`);
      const res = await api.get(
        `${BASE_URL}/admin/listings?type=${type}&page=${page}&limit=${limit}`
      );
      setListings(res.data.listings);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Failed to delete listing:', err);
      alert('Failed to delete listing.');
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Listings Management</h1>

      <div style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="Search by title, username, or role"
          value={search}
          onChange={handleSearchChange}
          style={styles.input}
        />
      </div>


      <div style={{ ...styles.filterRow, flexWrap: 'wrap' }}>
        <div style={styles.filterGroup}>
          <label style={styles.label}>Filter by Type:</label>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            style={styles.select}
          >
            <option value="all">All</option>
            <option value="product">Product</option>
            <option value="service">Service</option>
          </select>
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.label}>Filter by Status:</label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            style={styles.select}
          >
            <option value="all">All</option>
            <option value="available">Available</option>
            <option value="limited stock">Limited Stock</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p style={styles.status}>Loading listings...</p>
      ) : error ? (
        <p style={styles.error}>{error}</p>
      ) : (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead style={styles.thead}>
                <tr>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Owner</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Created</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredListings.map((item) => (
                  <tr key={`${item.listing_type}-${item.id}`}>
                    <td style={styles.td}>{item.title}</td>
                    <td style={styles.td}>{capitalize(item.listing_type)}</td>
                    <td style={styles.td}>{item.username}</td>
                    <td
                      style={{
                        ...styles.td,
                        color:
                          item.role === 'admin'
                            ? '#1d4ed8'
                            : item.role === 'serviceprovider'
                            ? '#0d9488'
                            : item.role === 'farmer'
                            ? '#15803d'
                            : '#7c3aed',
                      }}
                    >
                      {capitalize(item.role)}
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          backgroundColor:
                            item.status === 'available'
                              ? '#dcfce7'
                              : item.status === 'limited stock'
                              ? '#fef9c3'
                              : '#fee2e2',
                          color:
                            item.status === 'available'
                              ? '#15803d'
                              : item.status === 'limited stock'
                              ? '#92400e'
                              : '#b91c1c',
                        }}
                      >
                        {capitalize(item.status)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => handleEdit(item.id)} style={styles.editBtn}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(item.id)} style={styles.deleteBtn}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              style={styles.pageBtn}
            >
              Prev
            </button>
            <span style={{ margin: '0 1rem' }}>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              style={styles.pageBtn}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function capitalize(word) {
  return word?.charAt(0).toUpperCase() + word?.slice(1);
}

const styles = {
  container: {
    padding: '2rem',
  },
  heading: {
    fontSize: '1.5rem',
    fontWeight: 600,
    color: '#14532d',
    marginBottom: '1.5rem',
  },
  input: {
  padding: '0.5rem 0.75rem',
  fontSize: '1rem',
  borderRadius: '0.5rem',
  border: '1px solid #d1d5db',
  width: '100%',
  maxWidth: '350px',
  marginBottom: '1rem', 
 },

  filterRow: {
    display: 'flex',
    gap: '2rem',
    marginBottom: '1.5rem',
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  label: {
    fontWeight: 500,
    fontSize: '0.95rem',
  },
  select: {
    padding: '0.5rem 0.75rem',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    border: '1px solid #d1d5db',
  },
  status: {
    fontSize: '1rem',
    color: '#6b7280',
  },
  error: {
    fontSize: '1rem',
    color: '#dc2626',
  },
  tableWrapper: {
    overflowX: 'auto',
    backgroundColor: '#ffffff',
    borderRadius: '0.75rem',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.05)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '750px',
  },
  thead: {
    backgroundColor: '#f9fafb',
    textAlign: 'left',
    fontSize: '0.9rem',
  },
  th: {
    padding: '0.75rem 1rem',
    fontWeight: 600,
    color: '#374151',
    borderBottom: '1px solid #e5e7eb',
  },
  td: {
    padding: '0.75rem 1rem',
    fontSize: '0.95rem',
    color: '#1f2937',
  },
  badge: {
    display: 'inline-block',
    padding: '0.25rem 0.6rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    borderRadius: '9999px',
    textTransform: 'capitalize',
  },
  editBtn: {
    padding: '0.35rem 0.75rem',
    marginRight: '0.5rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.85rem',
    fontWeight: 500,
    cursor: 'pointer',
  },
  deleteBtn: {
    padding: '0.35rem 0.75rem',
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.85rem',
    fontWeight: 500,
    cursor: 'pointer',
  },
  pageBtn: {
    padding: '0.4rem 1rem',
    backgroundColor: '#e5e7eb',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontSize: '0.9rem',
    margin: '0 0.25rem',
  },
};
