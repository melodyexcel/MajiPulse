
import { useEffect, useState } from 'react';
import api from '../services/api';
import {
  Search,
  MapPin,
  Phone,
  MessageCircle,
  Truck,
  Droplets,
  Store,
} from 'lucide-react';


// 0712345678 or +254712345678 -> 254712345678
const toIntl = (phone = "") => {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? "254" + digits.slice(1) : digits;
};

function Vendors() {
	const testVendorAPI = async () => {
	  try {
		const response = await api.get('vendors/me/');
		console.log('MY VENDOR PROFILE:', response.data);
	  } catch (error) {
		console.log('API ERROR:', error.response?.data || error.message);
	  }
	};

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [neighbourhoodFilter, setNeighbourhoodFilter] =
    useState('all');
  const [availabilityFilter, setAvailabilityFilter] =
    useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const response = await api.get('vendors/');
        setVendors(response.data);
      } catch (err) {
        console.error('Error fetching vendors:', err);
        setError('Unable to load vendors. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, []);

  const neighbourhoods = [
    ...new Set(vendors.map((vendor) => vendor.neighbourhood_name)),
  ].filter(Boolean);

  const filteredVendors = vendors.filter((vendor) => {
    const matchesSearch =
      vendor.name.toLowerCase().includes(search.toLowerCase());

    const matchesNeighbourhood =
      neighbourhoodFilter === 'all' ||
      vendor.neighbourhood_name === neighbourhoodFilter;

    const matchesAvailability =
      availabilityFilter === 'all' ||
      vendor.availability === availabilityFilter;

    return (
      matchesSearch &&
      matchesNeighbourhood &&
      matchesAvailability
    );
  });

  const getAvailabilityClass = (availability) => {
    if (availability === 'available') return 'vendor-available';
    if (availability === 'busy') return 'vendor-busy';
    return 'vendor-unavailable';
  };

  const getAvailabilityLabel = (availability) => {
    const labels = {
      available: 'Available',
      busy: 'Currently Busy',
      unavailable: 'Unavailable',
    };

    return labels[availability] || 'Unknown';
  };

  return (
    <div className="vendors-page">

      <div className="vendors-heading">
        <div>
          <h1>Water Vendors</h1>

          <p>
            Find water suppliers and explore their services
            across monitored neighbourhoods.
          </p>
        </div>

        <div className="vendor-count">
          <Store size={20} />
          <span>{vendors.length} Vendors</span>
        </div>
      </div>

      {/* Search and filters */}
      <div className="vendor-controls">

        <div className="vendor-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search vendors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={neighbourhoodFilter}
          onChange={(e) =>
            setNeighbourhoodFilter(e.target.value)
          }
        >
          <option value="all">All Neighbourhoods</option>

          {neighbourhoods.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <select
          value={availabilityFilter}
          onChange={(e) =>
            setAvailabilityFilter(e.target.value)
          }
        >
          <option value="all">All Availability</option>
          <option value="available">Available</option>
          <option value="busy">Currently Busy</option>
          <option value="unavailable">Unavailable</option>
        </select>

      </div>

      {/* Vendor listings */}
      {loading ? (
        <p className="vendor-message">Loading vendors...</p>
      ) : error ? (
        <p className="vendor-error">{error}</p>
      ) : filteredVendors.length === 0 ? (
        <div className="vendor-empty">
          <Droplets size={42} />
          <h3>No vendors found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (

        <div className="vendor-grid">

          {filteredVendors.map((vendor) => (
            <div className="vendor-card" key={vendor.id}>

              <div className="vendor-card-top">
                <div className="vendor-icon">
                  <Droplets size={25} />
                </div>

                <span
                  className={`vendor-status ${getAvailabilityClass(
                    vendor.availability
                  )}`}
                >
                  {getAvailabilityLabel(vendor.availability)}
                </span>
              </div>

              <h3>{vendor.name}</h3>

              <div className="vendor-location">
                <MapPin size={16} />
                <span>{vendor.neighbourhood_name}</span>
              </div>

              <p className="vendor-description">
                {vendor.description ||
                  'Water supply services available in this neighbourhood.'}
              </p>

              <div className="vendor-price">
                <span>Water price</span>
                <strong>
                  KSh {Number(vendor.water_price).toLocaleString(
                    'en-KE'
                  )}
                </strong>
              </div>

              <div className="vendor-delivery">
                <Truck size={17} />
                <span>
                  {vendor.delivery_available
                    ? 'Delivery available'
                    : 'Collection only'}
                </span>
              </div>

              <div className="vendor-actions">
				  <a
					href={`tel:+${toIntl(vendor.phone_number)}`}
					className="vendor-contact"
				  >
					<Phone size={17} />
					Call
				  </a>

				  <a
					href={`https://wa.me/${toIntl(vendor.phone_number)}?text=${encodeURIComponent(
					  `Hello ${vendor.name}, I found you on MajiPulse. Is water available?`
					)}`}
					target="_blank"
					rel="noopener noreferrer"
					className="vendor-contact"
				  >
					<MessageCircle size={17} />
					WhatsApp
				  </a>
			  </div>
			</div>
          ))}

        </div>
      )}

    </div>
  );
}

export default Vendors;
