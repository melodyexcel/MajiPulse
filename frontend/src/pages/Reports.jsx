
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function getCurrentDateTime() {
  const now = new Date();
  const local = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );
  return local.toISOString().slice(0, 16);
}

function Reports() {
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const [neighbourhoods, setNeighbourhoods] = useState([]);
  const [reports, setReports] = useState([]);

  const [form, setForm] = useState({
    neighbourhood: '',
    availability: 'available',
    last_checked: getCurrentDateTime(),
    observation: '',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch neighbourhoods and reports
  const fetchData = async () => {
    try {
      const [neighbourhoodResponse, reportResponse] =
        await Promise.all([
          api.get('neighbourhoods/'),
          api.get('reports/'),
        ]);

      setNeighbourhoods(neighbourhoodResponse.data);
      setReports(reportResponse.data);
    } catch (err) {
      setError('Unable to load reports. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Submit a water report
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setMessage('');
    setError('');

    try {
      const reportData = {
        ...form,
        last_checked: new Date(form.last_checked).toISOString(),
      };

      await api.post('reports/', reportData);

      setMessage('Your water report was submitted successfully!');

      setForm({
        neighbourhood: '',
        availability: 'available',
        last_checked: getCurrentDateTime(),
        observation: '',
      });

      await fetchData();

    } catch (err) {
      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : 'Report submission failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="page-content">Loading reports...</div>;
  }

  return (
    <div className="page-content">

      <div className="page-header">
        <h1>Water Reports</h1>
        <p>Community water availability updates</p>
      </div>

      {/* Messages */}
      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Submission section */}
      <div className="report-form-section">

        {isLoggedIn ? (
          <>
            <h2>Submit a Water Report</h2>

            <form onSubmit={handleSubmit}>

              <label>Neighbourhood</label>
              <select
                name="neighbourhood"
                value={form.neighbourhood}
                onChange={handleChange}
                required
              >
                <option value="">Select neighbourhood</option>

                {neighbourhoods.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>

              <label>Water Availability</label>
              <select
                name="availability"
                value={form.availability}
                onChange={handleChange}
                required
              >
                <option value="available">Water Available</option>
                <option value="unavailable">No Water</option>
                <option value="intermittent">Intermittent Supply</option>
              </select>

              <label>When was this checked?</label>
              <input
                type="datetime-local"
                name="last_checked"
                value={form.last_checked}
                onChange={handleChange}
                required
              />

              <label>Observation</label>
              <textarea
                name="observation"
                placeholder="Describe the water situation in your area..."
                value={form.observation}
                onChange={handleChange}
                rows="4"
              />

              <button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>

            </form>
          </>
        ) : (
          <div className="login-prompt">
            <h2>Want to report a water issue?</h2>

            <p>
              Sign in to contribute water updates
              to your community.
            </p>

            <Link to="/login" className="login-link">
              Login to Submit a Report
            </Link>
          </div>
        )}

      </div>

      {/* Public reports list */}
      <div className="reports-list-section">

        <h2>Recent Community Reports</h2>

        {reports.length === 0 ? (
          <p>No water reports available yet.</p>
        ) : (
          <div className="reports-list">

            {reports.map((report) => (
              <div className="report-card" key={report.id}>

                <div className="report-card-header">
                  <h3>{report.neighbourhood_name}</h3>

                  <span className={`status ${report.availability}`}>
                    {report.availability}
                  </span>
                </div>

                <p>
                  {report.observation || 'No additional observation.'}
                </p>

                <small>
                  Checked: {new Date(report.last_checked).toLocaleString()}
                </small>

                <small>
                  {report.is_verified ? 'Verified report' : 'Community report'}
                </small>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default Reports;
