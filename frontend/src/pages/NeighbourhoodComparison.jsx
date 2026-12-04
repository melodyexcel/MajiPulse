
import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { GitCompareArrows, Droplets, Users, FileText } from 'lucide-react';
import api from '../services/api';

function NeighbourhoodComparison() {
  const [areas, setAreas] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparison, setComparison] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('neighbourhood-comparison/')
      .then((response) => {
        setAreas(response.data);
        setLoading(false);
      })
      .catch(() => {
        setError('Unable to load neighbourhoods.');
        setLoading(false);
      });
  }, []);

  const toggleNeighbourhood = (id) => {
    setSelectedIds((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }

      if (previous.length >= 4) return previous;

      return [...previous, id];
    });
  };

  const compareAreas = async () => {
    if (selectedIds.length < 2) {
      setError('Select at least two neighbourhoods to compare.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        `neighbourhood-comparison/?ids=${selectedIds.join(',')}`
      );

      setComparison(response.data);
    } catch {
      setError('Comparison could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status) => {
    if (status === 'available') return '#64D9D0';
    if (status === 'unavailable') return '#F87171';
    if (status === 'intermittent') return '#FBBF24';
    return '#94A3B8';
  };

  if (loading && areas.length === 0) {
    return <div className="page-container">Loading neighbourhoods...</div>;
  }

  return (
    <div className="page-container comparison-page">

      <div className="page-heading">
        <div>
          <span className="page-eyebrow">WATER INTELLIGENCE</span>
          <h1>Neighbourhood Comparison</h1>
          <p>Compare water availability and community confidence across areas.</p>
        </div>
        <div className="comparison-heading-icon">
          <GitCompareArrows size={27} />
        </div>
      </div>

      {error && <div className="comparison-error">{error}</div>}

      <div className="comparison-selector analytics-card">
        <h2>Select neighbourhoods</h2>
        <p>Choose between 2 and 4 areas to compare.</p>

        <div className="comparison-options">
          {areas.map((area) => (
            <button
              key={area.id}
              className={`comparison-option ${
                selectedIds.includes(area.id) ? 'selected' : ''
              }`}
              onClick={() => toggleNeighbourhood(area.id)}
            >
              <span>{area.name}</span>
              {selectedIds.includes(area.id) && <span>✓</span>}
            </button>
          ))}
        </div>

        <button
          className="comparison-button"
          onClick={compareAreas}
          disabled={selectedIds.length < 2 || loading}
        >
          <GitCompareArrows size={17} />
          {loading ? 'Comparing...' : 'Compare neighbourhoods'}
        </button>
      </div>

      {comparison.length > 0 && (
        <>
          <div className="comparison-grid">
            {comparison.map((area) => (
              <div className="comparison-card" key={area.id}>
                <div className="comparison-card-top">
                  <h3>{area.name}</h3>
                  <span
                    className="comparison-status"
                    style={{
                      color: statusColor(area.status),
                      background: `${statusColor(area.status)}18`,
                    }}
                  >
                    {area.status}
                  </span>
                </div>

                <div className="comparison-score">
                  <strong>{area.confidence_score}%</strong>
                  <span>Confidence score</span>
                </div>

                <div className="comparison-progress">
                  <div
                    style={{
                      width: `${area.confidence_score}%`,
                      background: statusColor(area.status),
                    }}
                  />
                </div>

                <div className="comparison-stats">
                  <div>
                    <Users size={17} />
                    <span>{area.contributor_count}</span>
                    <small>Contributors</small>
                  </div>

                  <div>
                    <FileText size={17} />
                    <span>{area.recent_report_count}</span>
                    <small>Recent reports</small>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="analytics-card comparison-chart-card">
            <div className="analytics-heading">
              <div>
                <h2>Confidence Comparison</h2>
                <p>Confidence scores across selected neighbourhoods</p>
              </div>
            </div>

            <div className="availability-chart">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={comparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#26364A" />
                  <XAxis dataKey="name" stroke="#94A3B8" />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" />
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Confidence']}
                    contentStyle={{
                      background: '#101C2C',
                      border: '1px solid #26364A',
                      borderRadius: '10px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Bar
                    dataKey="confidence_score"
                    name="Confidence"
                    fill="#64D9D0"
                    radius={[7, 7, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default NeighbourhoodComparison;

