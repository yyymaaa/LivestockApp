import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { BASE_URL } from '../config';

export default function Users() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const limit = 10;

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(
          `${BASE_URL}/admin/users?page=${page}&limit=${limit}&role=${role}&search=${search}`
        );
        setUsers(res.data.users);
        setTotalPages(res.data.totalPages || 1);
      } catch (err) {
        console.error('Error fetching users:', err);
        setError('Failed to load users.');
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, [page, role, search]);

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setPage(1);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await api.put(`${BASE_URL}/admin/users/role/${userId}`, { role: newRole });
      setUsers(users.map(u => u.user_id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error('Error updating role:', err);
      alert('Failed to update role.');
    }
  };

  const handleBanToggle = async (userId, isBanned) => {
    try {
      await api.put(`${BASE_URL}/admin/users/ban/${userId}`, { is_banned: !isBanned });
      setUsers(users.map(u => u.user_id === userId ? { ...u, is_banned: !isBanned } : u));
    } catch (err) {
      console.error('Error toggling ban:', err);
      alert('Failed to update user status.');
    }
  };

  const handleDelete = async (userId) => {
    const confirm = window.confirm('Are you sure you want to delete this user?');
    if (!confirm) return;

    try {
      await api.delete(`${BASE_URL}/admin/users/${userId}`);
      setUsers(users.filter(u => u.user_id !== userId));
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Failed to delete user.');
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>User Management</h2>

      <div style={styles.filters}>
        <input
          type="text"
          placeholder="Search by username/email"
          value={search}
          onChange={handleSearchChange}
          style={styles.input}
        />

        <select value={role} onChange={handleRoleChange} style={styles.select}>
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="Farmer">Farmer</option>
          <option value="Livestock Service Provider">Service Provider</option>
          <option value="Livestock Product Buyer">Product Buyer</option>
        </select>
      </div>

      {loading ? (
        <p style={styles.status}>Loading...</p>
      ) : error ? (
        <p style={styles.error}>{error}</p>
      ) : (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead style={styles.thead}>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => (
                  <tr
                    key={user.user_id}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#f9f9f9' : '#fff',
                      transition: 'background-color 0.3s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        index % 2 === 0 ? '#f9f9f9' : '#fff')
                    }
                  >
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.contact_info}</td>
                    <td>
                      <span style={{ color: user.is_banned ? 'red' : 'green' }}>
                        {user.is_banned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <button
                          style={{ ...styles.btn, backgroundColor: '#3b82f6', color: 'white' }}
                          onClick={() => navigate(`/admin/users/edit/${user.user_id}`)}
                        >
                          Edit
                        </button>
                        <button
                          style={{ ...styles.btn, backgroundColor: '#ef4444', color: 'white' }}
                          onClick={() => handleDelete(user.user_id)}
                        >
                          Delete
                        </button>
                        <button
                          style={{
                            ...styles.btn,
                            backgroundColor: user.is_banned ? '#10b981' : '#f59e0b',
                            color: 'white',
                          }}
                          onClick={() => handleBanToggle(user.user_id, user.is_banned)}
                        >
                          {user.is_banned ? 'Unban' : 'Ban'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={styles.pagination}>
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              style={styles.pageBtn}
            >
              Prev
            </button>
            <span>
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

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '100%',
    overflowX: 'auto',
  },
  heading: {
    fontSize: '1.5rem',
    color: '#14532d',
    marginBottom: '1.25rem',
  },
  filters: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.25rem',
    flexWrap: 'wrap',
  },
  input: {
    padding: '0.5rem',
    fontSize: '1rem',
    borderRadius: '0.5rem',
    border: '1px solid #ccc',
    flex: 1,
    minWidth: '200px',
  },
  select: {
    padding: '0.5rem',
    fontSize: '1rem',
    borderRadius: '0.5rem',
    border: '1px solid #ccc',
    minWidth: '180px',
  },
  tableWrapper: {
    overflowX: 'auto',
    borderRadius: '0.5rem',
    border: '1px solid #e5e7eb',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.95rem',
  },
  thead: {
    backgroundColor: '#f3f4f6',
    fontWeight: '600',
    color: '#374151',
    textAlign: 'left',
  },
  status: {
    fontSize: '1rem',
    color: '#6b7280',
  },
  error: {
    fontSize: '1rem',
    color: '#dc2626',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
    alignItems: 'center',
    marginTop: '1rem',
    flexWrap: 'wrap',
  },
  pageBtn: {
    padding: '0.5rem 1rem',
    backgroundColor: '#e5e7eb',
    border: '1px solid #ccc',
    borderRadius: '0.375rem',
    cursor: 'pointer',
  },
  btn: {
    padding: '0.4rem 0.75rem',
    fontSize: '0.875rem',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
  },
};
