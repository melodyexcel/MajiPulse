
import { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import api from '../services/api';

// Approximate neighbourhood centre coordinates.
// These are not verified individual water-point locations.
const neighbourhoodLocations = {
  Nyali: [-4.0435, 39.6900],
  Bamburi: [-3.9990, 39.7130],
  Changamwe: [-4.0190, 39.6260],
  Kisauni: [-4.0000, 39.6750],
  Likoni: [-4.0910, 39.6610],
  Mvita: [-4.0620, 39.6680],
  Jomvu: [-4.0100, 39.5900],
  Shanzu: [-3.9650, 39.7150],
};

// Marker colours
const markerColors = {
  available: '#22C55E',
  unavailable: '#EF4444',
  intermittent: '#F59E0B',
  unknown: '#38BDF8',
};

// Create coloured map markers
const createMarkerIcon = (status) => {
  const color = markerColors[status] || markerColors.unknown;

  return L.divIcon({
    className: 'custom-water-marker',
    html: `
      <div style="
        width: 18px;
        height: 18px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      "></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
};

// Automatically move the map to the selected neighbourhood
function MapFocus({ selectedArea }) {
  const map = useMap();

  useEffect(() => {
    if (selectedArea && neighbourhoodLocations[selectedArea]) {
      map.flyTo(
        neighbourhoodLocations[selectedArea],
        14,
        { duration: 1.5 }
      );
    }
  }, [selectedArea, map]);

  return null;
}

function WaterPoints() {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch neighbourhood intelligence
  useEffect(() => {
    const fetchAreas = async () => {
      try {
        const response = await api.get('intelligence/');
        setAreas(response.data);
      } catch (err) {
        console.error('Error fetching water intelligence:', err);
        setError('Unable to load neighbourhood data.');
      } finally {
        setLoading(false);
      }
    };

    fetchAreas();
  }, []);

  // Find a neighbourhood from the search field
  const handleSearch = () => {
    const match = areas.find(
      (area) =>
        area.name.toLowerCase() === search.trim().toLowerCase()
    );

    if (match && neighbourhoodLocations[match.name]) {
      setSelectedArea(match.name);
      setSearch(match.name);
      setError('');
    } else {
      setError('Neighbourhood not found. Try another name.');
    }
  };

  // Show only the selected neighbourhood's marker when searching
  const visibleAreas = areas.filter((area) => {
	  const matchesSearch =
		!selectedArea || area.name === selectedArea;

	  const matchesStatus =
		statusFilter === 'all' || area.status === statusFilter;

	  return matchesSearch && matchesStatus;
	});

  const getStatusLabel = (status) => {
    const labels = {
      available: 'Water Available',
      unavailable: 'No Water',
      intermittent: 'Intermittent Supply',
      unknown: 'Insufficient Data',
    };

    return labels[status] || 'Unknown';
  };

  return (
    <div className="waterpoints-page">

      <div className="map-heading">
        <div>
          <h1>Water Points</h1>
          <p>
            Explore water availability across monitored
            Mombasa neighbourhoods.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="map-search">
        <input
          type="text"
          list="neighbourhood-options"
          placeholder="Search neighbourhood..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelectedArea('');
            setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch();
          }}
        />

        <datalist id="neighbourhood-options">
          {areas.map((area) => (
            <option key={area.id} value={area.name} />
          ))}
        </datalist>

        <button type="button" onClick={handleSearch}>
          Find Area
        </button>

        {selectedArea && (
          <button
            type="button"
            className="map-reset-button"
            onClick={() => {
              setSelectedArea('');
              setSearch('');
              setError('');
            }}
          >
            Show All
          </button>
        )}
      </div>

      {error && <p className="map-error">{error}</p>}

      {loading ? (
        <p>Loading water intelligence...</p>
      ) : (
        <>
        <div className="map-filters">
		  <button onClick={() => setStatusFilter('all')}>
			All Areas
		  </button>

		  <button onClick={() => setStatusFilter('available')}>
			Available
		  </button>

		  <button onClick={() => setStatusFilter('unavailable')}>
			Unavailable
		  </button>

		  <button onClick={() => setStatusFilter('intermittent')}>
			Intermittent
		  </button>

		  <button onClick={() => setStatusFilter('unknown')}>
			Insufficient Data
		  </button>
		</div>
          {/* Map */}
          <div className="water-map-container">
            <MapContainer
              center={[-4.045, 39.665]}
              zoom={11}
              scrollWheelZoom={true}
              className="water-map"
            >
              <MapFocus selectedArea={selectedArea} />

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {visibleAreas.map((area) => {
                const position = neighbourhoodLocations[area.name];

                if (!position) return null;

                return (
                  <Marker
                    key={area.id}
                    position={position}
                    icon={createMarkerIcon(area.status)}
                  >
                    <Popup>
                      <div className="water-popup">
                        <h3>{area.name}</h3>

                        <p>
                          <strong>Status:</strong>{' '}
                          {getStatusLabel(area.status)}
                        </p>

                        <p>
                          <strong>Confidence:</strong>{' '}
                          {area.confidence_score ?? 0}%
                        </p>

                        <p>
                          <strong>Contributors:</strong>{' '}
                          {area.contributor_count ?? 0}
                        </p>

                        <p>
                          <strong>Confidence level:</strong>{' '}
                          {area.confidence_level || 'Insufficient data'}
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          {/* Map legend */}
          <div className="map-legend">
            <h3>Water Availability</h3>

            <div className="legend-items">
              <span>
                <i style={{ background: markerColors.available }} />
                Available
              </span>

              <span>
                <i style={{ background: markerColors.unavailable }} />
                Unavailable
              </span>

              <span>
                <i style={{ background: markerColors.intermittent }} />
                Intermittent
              </span>

              <span>
                <i style={{ background: markerColors.unknown }} />
                Insufficient Data
              </span>
            </div>
          </div>

          {/* Selected neighbourhood information */}
          {selectedArea && (
            <div className="selected-area-info">
              <h3>{selectedArea}</h3>

              <p>
                {
                  areas.find((area) => area.name === selectedArea)
                    ?.contributor_count ?? 0
                } contributors have submitted reports.
              </p>
            </div>
          )}
        </>
      )}

    </div>
  );
}

export default WaterPoints;
