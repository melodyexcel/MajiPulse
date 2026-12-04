
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Store, UserPlus } from 'lucide-react';
import api from '../services/api';

function VendorRegister() {
  const navigate = useNavigate();

  const [neighbourhoods, setNeighbourhoods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    name: '',
    phone_number: '',
    neighbourhood: '',
    description: '',
    water_price: '',
    availability: 'available',
    delivery_available: false,
  });

  useEffect(() => {
    const fetchNeighbourhoods = async () => {
      try {
        const response = await api.get('neighbourhoods/');
        setNeighbourhoods(response.data);
      } catch (err) {
        console.error(err);
        setError('Unable to load neighbourhoods.');
      }
    };

    fetchNeighbourhoods();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.post(
        'vendors/register/',
        formData
      );

      setSuccess(response.data.message);

      setTimeout(() => {
        navigate('/login');
      }, 1800);

    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === 'object') {
        const messages = Object.entries(data)
          .map(([field, errors]) =>
            `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
          );

        setError(messages.join(' | '));
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vendor-register-page">

      <div className="vendor-register-card">

        <div className="register-icon">
          <Store size={30} />
        </div>

        <h1>Become a MajiPulse Vendor</h1>

        <p className="register-subtitle">
          Register your water business and connect
          with customers in your neighbourhood.
        </p>

        {error && (
          <div className="register-error">{error}</div>
        )}

        {success && (
          <div className="register-success">{success}</div>
        )}

        <form onSubmit={handleSubmit}>

          <h3>Account Information</h3>

          <input
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password (minimum 8 characters)"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          <h3>Business Information</h3>

          <input
            name="name"
            placeholder="Business name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            name="phone_number"
            type="tel"
            placeholder="Business phone number"
            value={formData.phone_number}
            onChange={handleChange}
            required
          />

          <select
            name="neighbourhood"
            value={formData.neighbourhood}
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

          <textarea
            name="description"
            placeholder="Tell customers about your business..."
            value={formData.description}
            onChange={handleChange}
            rows={3}
          />

          <input
            name="water_price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Water price (KSh)"
            value={formData.water_price}
            onChange={handleChange}
            required
          />

          <h3>Availability</h3>

          <select
            name="availability"
            value={formData.availability}
            onChange={handleChange}
          >
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
            <option value="busy">Currently Busy</option>
          </select>

          <label className="delivery-checkbox">
            <input
              type="checkbox"
              name="delivery_available"
              checked={formData.delivery_available}
              onChange={handleChange}
            />
            <span>We offer water delivery</span>
          </label>

          <button type="submit" disabled={loading}>
            <UserPlus size={18} />
            {loading ? 'Creating Account...' : 'Register Business'}
          </button>

        </form>

        <p className="register-login">
          Already registered? <Link to="/login">Log in</Link>
        </p>

      </div>

    </div>
  );
}

export default VendorRegister;
 
