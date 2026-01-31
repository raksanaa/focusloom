import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Analytics.css';

const Analytics = () => {
  const [weeklyData, setWeeklyData] = useState({});
  const [patterns, setPatterns] = useState({});
  const [insights, setInsights] = useState([]);
  const [timeRange, setTimeRange] = useState('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getWeeklyTrends();
      setWeeklyData(response.data);
      setPatterns(response.data.patterns);
      setInsights(response.data.insights || []);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const distractionCategories = [
    { name: 'Notifications', value: 35, color: '#FF6B6B' },
    { name: 'Phone', value: 25, color: '#4ECDC4' },
    { name: 'Internal', value: 20, color: '#FFD166' },
    { name: 'Environment', value: 15, color: '#06D6A0' },
    { name: 'Social', value: 5, color: '#118AB2' },
  ];

  const hourlyData = Object.entries(patterns.byHour || {}).map(([hour, count]) => ({
    hour: `${hour}:00`,
    distractions: count,
  }));

  if (loading) {
    return (
      <div className="analytics-loading">
        <div className="spinner"></div>
        <p>Crunching your focus numbers...</p>
      </div>
    );
  }

  return (
    <div className="analytics">
      <div className="analytics-header">
        <h1>Analytics Dashboard</h1>
        <div className="time-range-selector">
          <button 
            className={timeRange === 'week' ? 'active' : ''}
            onClick={() => setTimeRange('week')}
          >
            Week
          </button>
          <button 
            className={timeRange === 'month' ? 'active' : ''}
            onClick={() => setTimeRange('month')}
          >
            Month
          </button>
          <button 
            className={timeRange === 'quarter' ? 'active' : ''}
            onClick={() => setTimeRange('quarter')}
          >
            3 Months
          </button>
        </div>
      </div>

      {/* Insights Section */}
      {insights.length > 0 && (
        <div className="insights-section">
          <h2>Personalized Insights</h2>
          <div className="insights-grid">
            {insights.map((insight, index) => (
              <div key={index} className={`insight-card ${insight.priority}`}>
                <div className="insight-icon">
                  {insight.priority === 'high' ? '🔥' : 
                   insight.priority === 'medium' ? '⚠️' : '💡'}
                </div>
                <div className="insight-content">
                  <p>{insight.message}</p>
                  {insight.action && (
                    <button className="insight-action">
                      {insight.action === 'enable_dnd' ? 'Enable DND' : 'Try This'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Focus Time Trend</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={Object.values(weeklyData.dailyData || {})}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                  stroke="#718096"
                />
                <YAxis stroke="#718096" />
                <Tooltip 
                  formatter={(value) => [`${Math.round(value)}m`, 'Focus Time']}
                  labelFormatter={(label) => new Date(label).toLocaleDateString()}
                />
                <Line 
                  type="monotone" 
                  dataKey="focusTime" 
                  stroke="#4299e1" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3>Distraction Categories</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={distractionCategories}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {distractionCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3>Hourly Distraction Pattern</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" stroke="#718096" />
                <YAxis stroke="#718096" />
                <Tooltip />
                <Bar dataKey="distractions" fill="#f56565" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3>Focus vs Distractions</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={Object.values(weeklyData.dailyData || {}).slice(-5)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                  stroke="#718096"
                />
                <YAxis stroke="#718096" />
                <Tooltip 
                  formatter={(value, name) => {
                    if (name === 'focusTime') return [`${Math.round(value)}m`, 'Focus Time'];
                    return [value, 'Distractions'];
                  }}
                />
                <Bar dataKey="focusTime" name="Focus Time (min)" fill="#48bb78" />
                <Bar dataKey="distractionCount" name="Distractions" fill="#f56565" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Patterns Section */}
      <div className="patterns-section">
        <h2>Your Distraction Patterns</h2>
        <div className="patterns-grid">
          <div className="pattern-card">
            <h3>⏰ Peak Distraction Time</h3>
            <div className="pattern-value">
              {Object.entries(patterns.byHour || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'}:00
            </div>
            <p>Most distractions occur at this hour</p>
          </div>
          
          <div className="pattern-card">
            <h3>📱 Top Distraction Source</h3>
            <div className="pattern-value">
              {Object.entries(patterns.commonSources || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'}
            </div>
            <p>Your most frequent distraction trigger</p>
          </div>
          
          <div className="pattern-card">
            <h3>⏳ Avg Recovery Time</h3>
            <div className="pattern-value">
              {patterns.averageDuration ? `${Math.round(patterns.averageDuration / 60)}m` : 'N/A'}
            </div>
            <p>Average time to refocus after distraction</p>
          </div>
          
          <div className="pattern-card">
            <h3>📊 Distraction Frequency</h3>
            <div className="pattern-value">
              {patterns.totalCount || 0}
            </div>
            <p>Total distractions recorded</p>
          </div>
        </div>
      </div>

      {/* Recommendations Section */}
      <div className="recommendations-section">
        <h2>Recommended Actions</h2>
        <div className="recommendations-grid">
          <div className="recommendation-card">
            <div className="recommendation-icon">🍅</div>
            <h3>Try Pomodoro Technique</h3>
            <p>25 minutes focus, 5 minutes break. Perfect for your average session duration.</p>
            <button className="recommendation-btn">Start Pomodoro</button>
          </div>
          
          <div className="recommendation-card">
            <div className="recommendation-icon">📵</div>
            <h3>Digital Detox Hour</h3>
            <p>Based on your patterns, schedule device-free hours during peak distraction times.</p>
            <button className="recommendation-btn">Set Reminder</button>
          </div>
          
          <div className="recommendation-card">
            <div className="recommendation-icon">🎯</div>
            <h3>Focus Goal Setting</h3>
            <p>Set achievable focus goals based on your historical performance.</p>
            <button className="recommendation-btn">Set Goals</button>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="export-section">
        <h2>Export Your Data</h2>
        <div className="export-options">
          <button className="export-btn">
            📊 Export as CSV
          </button>
          <button className="export-btn">
            📈 Generate PDF Report
          </button>
          <button className="export-btn">
            🔗 Share Insights
          </button>
        </div>
      </div>
    </div>
  );
};

export default Analytics;