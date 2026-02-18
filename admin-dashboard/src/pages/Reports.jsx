import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [formData, setFormData] = useState({
    report_type: '',
    content: '',
    target_user_id: '',
    product_listing_id: '',
    service_listing_id: '',
  });
  const [message, setMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch reports on mount
  useEffect(() => {
    async function fetchReports() {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/admin/reports', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setReports(Array.isArray(res.data) ? res.data : []);

      } catch (err) {
        console.error('Error fetching reports', err);
        setReports([]);
      }
    }
    fetchReports();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit a new report
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      const reporter_id = localStorage.getItem('user_id');

      if (!reporter_id) {
        setMessage({ text: 'Missing reporter ID. Are you logged in?', type: 'error' });
        setIsSubmitting(false);
        return;
      }

      console.log('User ID from localStorage:', localStorage.getItem('user_id'));

      const payload = {
        report_type: formData.report_type,
        content: formData.content,
        reporter_id: Number(reporter_id),
        target_user_id: formData.target_user_id ? Number(formData.target_user_id) : null,
        product_listing_id: formData.product_listing_id ? Number(formData.product_listing_id) : null,
        service_listing_id: formData.service_listing_id ? Number(formData.service_listing_id) : null,
      };

      const res = await axios.post(
        '/api/admin/reports',
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ text: 'Report created successfully!', type: 'success' });
      setFormData({
        report_type: '',
        content: '',
        target_user_id: '',
        product_listing_id: '',
        service_listing_id: '',
      });
      
      const newReportsRes = await axios.get('/api/admin/reports', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports(newReportsRes.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to create report. Check console for details.';
      setMessage({ text: errorMsg, type: 'error' });
      console.error('Full error:', err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Admin Reports</h1>

      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.subheading}>Create New Report</h2>

        <div style={styles.formGroup}>
          <label style={styles.label}>Report Type*</label>
          <input
            type="text"
            name="report_type"
            value={formData.report_type}
            onChange={handleChange}
            placeholder="e.g. User Ban, Listing Deleted"
            required
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Reason / Content*</label>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            rows="4"
            required
            style={styles.textarea}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Target User ID (optional)</label>
          <input
            type="number"
            name="target_user_id"
            value={formData.target_user_id}
            onChange={handleChange}
            placeholder="ID of the user you banned/deleted"
            min="1"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Product Listing ID (optional)</label>
          <input
            type="number"
            name="product_listing_id"
            value={formData.product_listing_id}
            onChange={handleChange}
            placeholder="Product listing ID"
            min="1"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Service Listing ID (optional)</label>
          <input
            type="number"
            name="service_listing_id"
            value={formData.service_listing_id}
            onChange={handleChange}
            placeholder="Service listing ID"
            min="1"
            style={styles.input}
          />
        </div>

        <button 
          type="submit" 
          style={styles.button}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Report'}
        </button>

        {message && (
          <p style={message.type === 'success' ? styles.successMsg : styles.errorMsg}>
            {message.text}
          </p>
        )}
      </form>

      <div style={styles.tableWrapper}>
        <h2 style={styles.subheading}>Existing Reports</h2>
        <table style={styles.table}>
          <thead style={styles.thead}>
            <tr>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Content</th>
              <th style={styles.th}>Target User</th>
              <th style={styles.th}>Product ID</th>
              <th style={styles.th}>Service ID</th>
              <th style={styles.th}>Date</th>
            </tr>
          </thead>
          <tbody>
            {Array.isArray(reports) && reports.length > 0 ? (
              reports.map((report) => (
                <tr key={report.report_id}>
                  <td style={styles.td}>{report.report_type}</td>
                  <td style={styles.td}>{report.content}</td>
                  <td style={styles.td}>{report.target_user_id || '-'}</td>
                  <td style={styles.td}>{report.product_listing_id || '-'}</td>
                  <td style={styles.td}>{report.service_listing_id || '-'}</td>
                  <td style={styles.td}>
                    {new Date(report.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ ...styles.td, textAlign: 'center' }}>
                  No reports found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  heading: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#14532d',
    marginBottom: '1.5rem',
    borderBottom: '2px solid #e5e7eb',
    paddingBottom: '0.5rem',
  },
  form: {
    backgroundColor: '#f9fafb',
    padding: '1.5rem',
    borderRadius: '0.75rem',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    marginBottom: '2rem',
  },
  subheading: {
    fontSize: '1.3rem',
    fontWeight: 600,
    margin: '1rem 0',
    color: '#1f2937',
  },
  formGroup: {
    marginBottom: '1.25rem',
  },
  label: {
    display: 'block',
    fontWeight: 500,
    fontSize: '0.95rem',
    marginBottom: '0.5rem',
    color: '#374151',
  },
  input: {
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: '0.5rem',
    border: '1px solid #d1d5db',
    fontSize: '1rem',
    backgroundColor: '#fff',
  },
  textarea: {
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: '0.5rem',
    border: '1px solid #d1d5db',
    fontSize: '1rem',
    resize: 'vertical',
    backgroundColor: '#fff',
    minHeight: '100px',
  },
  button: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    padding: '0.75rem 1.5rem',
    fontSize: '1rem',
    fontWeight: 600,
    borderRadius: '0.5rem',
    cursor: 'pointer',
    border: 'none',
    marginTop: '0.5rem',
    transition: 'background-color 0.2s',
    width: '100%',
    maxWidth: '200px',
  },
  successMsg: {
    marginTop: '1rem',
    padding: '0.75rem',
    borderRadius: '0.5rem',
    backgroundColor: '#dcfce7',
    color: '#166534',
    fontSize: '0.95rem',
  },
  errorMsg: {
    marginTop: '1rem',
    padding: '0.75rem',
    borderRadius: '0.5rem',
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    fontSize: '0.95rem',
  },
  tableWrapper: {
    overflowX: 'auto',
    backgroundColor: '#ffffff',
    borderRadius: '0.75rem',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    padding: '1.5rem',
    marginTop: '2rem',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '800px',
  },
  thead: {
    backgroundColor: '#f3f4f6',
  },
  th: {
    padding: '1rem',
    fontWeight: 600,
    color: '#1f2937',
    borderBottom: '2px solid #e5e7eb',
    textAlign: 'left',
  },
  td: {
    padding: '1rem',
    fontSize: '0.95rem',
    color: '#374151',
    borderBottom: '1px solid #e5e7eb',
  },
};