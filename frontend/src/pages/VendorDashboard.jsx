
import { useEffect, useState } from 'react';
import api from '../services/api';
import {
  Store,
  MapPin,
  Phone,
  Droplets,
  Truck,
  Save,
  Loader2,
} from 'lucide-react';

function VendorDashboard() {
  const [vendor, setVendor] = useState(null);
  const [neighbourhoods, setNeighbourhoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vendorResponse, neighbourhoodResponse] =
          await Promise.all([
            api.get('vendors/me/'),
            api.get('neighbourhoods/'),
          ]);

        setVendor(vendorResponse.data);
        setNeighbourhoods(neighbourhoodResponse.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load your vendor profile.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setVendor((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const response = await api.patch('vendors/me/', {
        name: vendor.name,
        phone_number: vendor.phone_number,
        neighbourhood: vendor.neighbourhood,
        description: vendor.description,
        water_price: vendor.water_price,
        availability: vendor.availability,
        delivery_available: vendor.delivery_available,
      });

      setVendor(response.data);
      setMessage('Your business profile has been updated successfully.');
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === 'object'
          ? Object.entries(data)
              .map(([field, errors]) =>
                `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
              )
              .join(' | ')
          : 'Unable to save changes. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="vendor-dashboard-loading">
        <Loader2 className="spin" size={28} />
        <p>Loading your business profile...</p>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="vendor-dashboard">
        <div className="vendor-dashboard-message">
          <Store size={35} />
          <h2>Vendor profile unavailable</h2>
          <p>{error || 'This account does not have a vendor profile.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="vendor-dashboard">

      <div className="vendor-dashboard-header">
        <div>
          <span className="dashboard-eyebrow">VENDOR PORTAL</span>
          <h1>Business Dashboard</h1>
          <p>Manage your water business information and services.</p>
        </div>

        <div className="vendor-dashboard-icon">
          <Store size={27} />
        </div>
      </div>

      <div className="vendor-welcome-card">
        <div>
          <span>YOUR BUSINESS</span>
          <h2>{vendor.name}</h2>
          <p>
            <MapPin size={15} />
            {vendor.neighbourhood_name}
          </p>
        </div>

        <span className={`vendor-status ${vendor.availability}`}>
          {vendor.availability}
        </span>
      </div>

      {message && (
        <div className="vendor-success-message">{message}</div>
      )}

      {error && (
        <div className="vendor-error-message">{error}</div>
      )}

      <form onSubmit={handleSave}>

        <div className="vendor-form-card">
          <div className="vendor-section-heading">
            <Store size={20} />
            <div>
              <h3>Business Information</h3>
              <p>Keep your business details up to date.</p>
            </div>
          </div>

          <div className="vendor-form-grid">

            <div className="vendor-field">
              <label>Business Name</label>
              <input
                type="text"
                name="name"
                value={vendor.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="vendor-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone_number"
                value={vendor.phone_number}
                onChange={handleChange}
                required
              />
            </div>

            <div className="vendor-field">
              <label>Neighbourhood</label>
              <select
                name="neighbourhood"
                value={vendor.neighbourhood}
                onChange={handleChange}
                required
              >
                {neighbourhoods.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="vendor-field">
              <label>Water Price (KSh)</label>
              <input
                type="number"
                name="water_price"
                value={vendor.water_price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="vendor-field full-width">
              <label>Business Description</label>
              <textarea
                name="description"
                value={vendor.description || ''}
                onChange={handleChange}
                rows="4"
                placeholder="Describe your water supply services..."
              />
            </div>

          </div>
        </div>

        <div className="vendor-form-card">
          <div className="vendor-section-heading">
            <Droplets size={20} />
            <div>
              <h3>Service Availability</h3>
              <p>Let customers know when your service is available.</p>
            </div>
          </div>

          <div className="vendor-field">
            <label>Current Availability</label>
            <select
              name="availability"
              value={vendor.availability}
              onChange={handleChange}
            >
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
              <option value="busy">Currently Busy</option>
            </select>
          </div>

          <label className="vendor-delivery-option">
            <div className="delivery-icon">
              <Truck size={22} />
            </div>

            <div className="delivery-text">
              <strong>Delivery Service</strong>
              <span>Do you offer water delivery?</span>
            </div>

            <input
              type="checkbox"
              name="delivery_available"
              checked={vendor.delivery_available}
              onChange={handleChange}
            />
          </label>
        </div>

        <button
          type="submit"
          className="vendor-save-button"
          disabled={saving}
        >
          {saving ? (
            <>
              <Loader2 size={18} className="spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={18} />
              Save Changes
            </>
          )}
        </button>

      </form>
    </div>
  );
}

export default VendorDashboard;
 
