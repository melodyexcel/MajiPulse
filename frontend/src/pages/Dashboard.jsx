import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { useEffect, useState } from 'react';
import api from '../services/api';
import { Droplets } from 'lucide-react';

function Dashboard() {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentActivity, setRecentActivity] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [alertFilter, setAlertFilter] = useState('all');
  const [trends, setTrends] = useState([]);
  const [riskData, setRiskData] = useState([]);

  const criticalCount = alerts.filter(
    (alert) => alert.severity === 'critical'
  ).length;

  const warningCount = alerts.filter(
    (alert) => alert.severity === 'warning'
  ).length;

  const infoCount = alerts.filter(
    (alert) => alert.severity === 'info'
  ).length;

  const highRiskCount = riskData.filter(
    (item) => item.risk_level === 'high'
  ).length;

  const moderateRiskCount = riskData.filter(
    (item) => item.risk_level === 'moderate'
  ).length;

  const lowRiskCount = riskData.filter(
    (item) => item.risk_level === 'low'
  ).length;

  const filteredAlerts = alerts.filter(
    (alert) => alertFilter === 'all' || alert.severity === alertFilter
  );

  useEffect(() => {
    api.get('risk-detection/')
      .then((response) => setRiskData(response.data))
      .catch((error) => console.error('Risk detection error:', error));

    api.get('trends/')
      .then((response) => {
        setTrends(response.data);
      })
      .catch((error) => {
        console.error('Error loading water trends:', error);
      });

    api.get('alerts/')
      .then((response) => {
        setAlerts(response.data);
      })
      .catch((error) => {
        console.error('Error loading alerts:', error);
      });

    api.get('recent-activity/')
      .then((response) => {
        setRecentActivity(response.data);
      })
      .catch((error) => {
        console.error('Recent activity error:', error);
      });

    const fetchIntelligence = async () => {
      try {
        const response = await api.get('intelligence/');
        setAreas(response.data);
      } catch (err) {
        setError('Unable to load neighbourhood intelligence.');
      } finally {
        setLoading(false);
      }
    };

    fetchIntelligence();
  }, []);

  const totalContributors = areas.reduce(
    (total, area) => total + area.contributor_count,
    0
  );

  const highConfidence = areas.filter(
    (area) => area.confidence_level === 'high'
  ).length;

  const getStatusLabel = (status) => {
    const labels = {
      available: 'Water Available',
      unavailable: 'No Water',
      intermittent: 'Intermittent Supply',
      unknown: 'Insufficient Data',
    };

    return labels[status] || status;
  };

  const availabilityData = [
    {
      name: 'Available',
      value: recentActivity.filter(
        (report) => report.availability === 'available'
      ).length,
    },
    {
      name: 'Unavailable',
      value: recentActivity.filter(
        (report) => report.availability === 'unavailable'
      ).length,
    },
    {
      name: 'Intermittent',
      value: recentActivity.filter(
        (report) => report.availability === 'intermittent'
      ).length,
    },
  ];

  const chartColors = ['#64D9D0', '#F87171', '#FBBF24'];

  return (
    <div className="dashboard">

      <header className="topbar">
        <div>
          <h1>Water Intelligence Dashboard</h1>
          <p>Monitor water availability across communities.</p>
        </div>

        <div className="profile">MP</div>
      </header>

      <section className="welcome">
        <h2>Welcome to MajiPulse.</h2>
        <p>
          Stay informed. Find water. Make better decisions.
        </p>
      </section>

      <section className="stats">

        <div className="stat-card">
          <span>Areas Monitored</span>
          <h2>{loading ? '...' : areas.length}</h2>
          <small>Registered neighbourhoods</small>
        </div>

        <div className="stat-card">
          <span>Contributors</span>
          <h2>{loading ? '...' : totalContributors}</h2>
          <small>Distinct recent contributors</small>
        </div>

        <div className="stat-card">
          <span>High Confidence Areas</span>
          <h2>{loading ? '...' : highConfidence}</h2>
          <small>Based on available evidence</small>
        </div>

        <div className="stat-card">
          <span>Insufficient Data</span>
          <h2>
            {loading
              ? '...'
              : areas.filter((area) => area.status === 'unknown').length}
          </h2>
          <small>Areas needing more reports</small>
        </div>

      </section>

      <section className="content-grid">

        {/* 1. NEIGHBOURHOOD INTELLIGENCE */}
        <div className="panel">
          <h3>Neighbourhood Water Intelligence</h3>

          {loading && <p>Loading intelligence...</p>}

          {error && <p className="error-message">{error}</p>}

          {!loading && !error && areas.map((area) => (
            <div className="status-row" key={area.id}>

              <div>
                <strong>{area.name}</strong>
                <p>{getStatusLabel(area.status)}</p>
              </div>

              <div className="confidence-info">
                <strong>{area.confidence_score}/100</strong>
                <small>{area.confidence_level}</small>
              </div>

            </div>
          ))}
        </div>

        {/* 2. AVAILABILITY OVERVIEW */}
        <div className="analytics-card">
          <div className="analytics-heading">
            <div>
              <h2>Water Availability Overview</h2>
              <p>Distribution of the latest 10 community reports</p>
            </div>
          </div>

          <div className="availability-chart">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={availabilityData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={4}
                >
                  {availabilityData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={chartColors[index]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: '#101C2C',
                    border: '1px solid #26364A',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                  }}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. CONFIDENCE LEVELS */}
        <div className="analytics-card">
          <div className="analytics-heading">
            <h2>Neighbourhood Confidence Levels</h2>
            <p>Confidence scores across monitored neighbourhoods</p>
          </div>

          <div className="availability-chart">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={areas}
                margin={{ top: 20, right: 15, left: 0, bottom: 35 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#26364A"
                />

                <XAxis
                  dataKey="name"
                  stroke="#94A3B8"
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                  height={65}
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  domain={[0, 100]}
                  stroke="#94A3B8"
                  tick={{ fontSize: 11 }}
                />

                <Tooltip
                  contentStyle={{
                    background: '#101C2C',
                    border: '1px solid #26364A',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                  }}
                  formatter={(value) => [`${value}%`, 'Confidence']}
                />

                <Bar
                  dataKey="confidence_score"
                  fill="#64D9D0"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={45}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. WATER TRENDS */}
        <div className="analytics-card">
          <div className="analytics-heading">
            <div>
              <h2>Water Availability Trends</h2>
              <p>Daily community reports over the last 30 days</p>
            </div>
          </div>

          <div className="availability-chart">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart
                data={trends}
                margin={{ top: 15, right: 20, left: 0, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#26364A" />

                <XAxis
                  dataKey="date"
                  stroke="#94A3B8"
                  tick={{ fontSize: 11 }}
                />

                <YAxis stroke="#94A3B8" allowDecimals={false} />

                <Tooltip
                  contentStyle={{
                    background: '#101C2C',
                    border: '1px solid #26364A',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                  }}
                />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="available"
                  name="Available"
                  stroke="#64D9D0"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />

                <Line
                  type="monotone"
                  dataKey="unavailable"
                  name="Unavailable"
                  stroke="#F87171"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />

                <Line
                  type="monotone"
                  dataKey="intermittent"
                  name="Intermittent"
                  stroke="#FBBF24"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. WATER SHORTAGE RISK MONITOR (full width) */}
        <section className="analytics-card risk-monitor full-width">
          <div className="analytics-heading">
            <div>
              <h2>Water Shortage Risk Monitor</h2>
              <p>Early-warning indicators from community reports in the last 7 days</p>
            </div>
          </div>

          <div className="risk-summary">
            <div className="risk-stat high">
              <span>High Risk</span>
              <strong>{highRiskCount}</strong>
            </div>

            <div className="risk-stat moderate">
              <span>Moderate Risk</span>
              <strong>{moderateRiskCount}</strong>
            </div>

            <div className="risk-stat low">
              <span>Low Risk</span>
              <strong>{lowRiskCount}</strong>
            </div>
          </div>

          <div className="risk-list">
            {riskData.map((item) => (
              <div className="risk-item" key={item.id}>
                <div>
                  <h3>{item.neighbourhood}</h3>
                  <p>
                    {item.total_contributors} contributors ·
                    {' '}{item.unavailable_reports} unavailable ·
                    {' '}{item.intermittent_reports} intermittent
                  </p>
                </div>

                <div className="risk-indicator">
                  <strong>{item.risk_score}%</strong>
                  <span className={`risk-badge ${item.risk_level}`}>
                    {item.risk_level.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. RECENT ACTIVITY */}
        <div className="activity-section">
          <div className="section-header">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest community water reports</p>
            </div>
            <span className="live-indicator">
              <span className="live-dot"></span>
              LIVE DATA
            </span>
          </div>

          {recentActivity.length === 0 ? (
            <p className="empty-activity">
              No recent reports available.
            </p>
          ) : (
            <div className="activity-list">
              {recentActivity.map((report) => (
                <div className="activity-item" key={report.id}>
                  <div className={`activity-icon ${report.availability}`}>
                    <Droplets size={19} />
                  </div>

                  <div className="activity-details">
                    <h4>{report.neighbourhood}</h4>
                    <p>
                      Water status: {report.availability}
                    </p>
                    <span>
                      {report.observation || 'No additional observation'}
                    </span>
                  </div>

                  <div className="activity-meta">
                    <span>{report.reporter}</span>
                    <small>
                      {new Date(report.created_at).toLocaleString()}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 7. SMART WATER ALERTS */}
        <div className="analytics-card smart-alerts-card">
          <div className="analytics-heading">
            <div>
              <h2>Smart Water Alerts</h2>
              <p>Neighbourhoods requiring attention</p>
            </div>
            <span className="alert-count">{alerts.length} Alerts</span>
          </div>

          <div className="alert-summary-grid">
            <div className="alert-summary critical-summary">
              <span>Critical</span>
              <h3>{criticalCount}</h3>
              <small>Urgent attention</small>
            </div>

            <div className="alert-summary warning-summary">
              <span>Warnings</span>
              <h3>{warningCount}</h3>
              <small>Needs monitoring</small>
            </div>

            <div className="alert-summary info-summary">
              <span>Information</span>
              <h3>{infoCount}</h3>
              <small>Limited data</small>
            </div>
          </div>

          <div className="alert-filters">
            {[
              { label: 'All alerts', value: 'all' },
              { label: 'Critical', value: 'critical' },
              { label: 'Warnings', value: 'warning' },
              { label: 'Information', value: 'info' },
            ].map((filter) => (
              <button
                key={filter.value}
                className={`alert-filter ${alertFilter === filter.value ? 'selected' : ''}`}
                onClick={() => setAlertFilter(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="smart-alerts-list">
            {filteredAlerts.length === 0 ? (
              <p className="no-alerts">
                No active alerts. All monitored areas have sufficient information.
              </p>
            ) : (
              filteredAlerts.map((alert) => (
                <div className={`smart-alert ${alert.severity}`} key={alert.id}>
                  <div className="alert-indicator">
                    {alert.severity === 'critical' ? '!' :
                      alert.severity === 'warning' ? '⚠' : 'i'}
                  </div>

                  <div className="alert-content">
                    <h3>{alert.neighbourhood}</h3>
                    <p>{alert.message}</p>
                    <span>
                      Confidence: {alert.confidence_score}% ·
                      Reports: {alert.report_count}
                    </span>
                  </div>

                  <span className={`alert-severity ${alert.severity}`}>
                    {alert.severity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </section>

    </div>
  );
}

export default Dashboard;
