// pages/Dashboard.js
// Shows key statistics: total employees, active count, average salary,
// and a department breakdown table.

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import employeeService from '../services/employeeService';

function Dashboard() {
  // ── State ──────────────────────────────────────────────────
  const [stats, setStats]       = useState(null);   // dashboard stats from API
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // Get logged-in user's name from localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // ── Fetch stats on mount ───────────────────────────────────
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await employeeService.getDashboardStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      setError('Could not load dashboard data. Is the backend running?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ── Loading state ──────────────────────────────────────────
  if (loading) {
    return (
      <>
        <div className="topbar">
          <h1>📊 Dashboard</h1>
        </div>
        <div className="spinner-container">
          <div className="spinner" />
        </div>
      </>
    );
  }

  // ── Error state ────────────────────────────────────────────
  if (error) {
    return (
      <>
        <div className="topbar"><h1>📊 Dashboard</h1></div>
        <div className="alert alert-danger">{error}</div>
      </>
    );
  }

  // ── Helpers ────────────────────────────────────────────────
  const deptEntries = stats?.byDepartment
    ? Object.entries(stats.byDepartment)
    : [];

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
      .format(val);

  // ── Render ─────────────────────────────────────────────────
  return (
    <>
      {/* Top bar */}
      <div className="topbar">
        <div>
          <h1>📊 Dashboard</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 2 }}>
            Welcome back, <strong>{user.name || 'Admin'}</strong> 👋
          </p>
        </div>
        <div className="topbar-right">
          <Link to="/employees/add" className="btn btn-primary">
            ➕ Add Employee
          </Link>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">👥</span>
          <div className="stat-info">
            <h3>{stats?.totalEmployees ?? 0}</h3>
            <p>Total Employees</p>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">✅</span>
          <div className="stat-info">
            <h3>{stats?.activeEmployees ?? 0}</h3>
            <p>Active Employees</p>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🏢</span>
          <div className="stat-info">
            <h3>{deptEntries.length}</h3>
            <p>Departments</p>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">💰</span>
          <div className="stat-info">
            <h3>{formatCurrency(stats?.averageSalary ?? 0)}</h3>
            <p>Average Salary</p>
          </div>
        </div>
      </div>

      {/* ── Two-column row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* Department Breakdown */}
        <div className="card">
          <h2 className="card-title">🏢 Employees by Department</h2>
          {deptEntries.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p>No data yet</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Count</th>
                    <th>% Share</th>
                  </tr>
                </thead>
                <tbody>
                  {deptEntries.map(([dept, count]) => {
                    const pct = stats.totalEmployees > 0
                      ? ((count / stats.totalEmployees) * 100).toFixed(1)
                      : 0;
                    return (
                      <tr key={dept}>
                        <td><strong>{dept}</strong></td>
                        <td>{count}</td>
                        <td>
                          {/* Mini bar */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                              height: 8, width: `${pct}%`, minWidth: 4,
                              maxWidth: 120, background: '#4f46e5',
                              borderRadius: 4
                            }} />
                            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="card-title">⚡ Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Link to="/employees/add" className="btn btn-primary btn-lg">
              ➕ Add New Employee
            </Link>
            <Link to="/employees" className="btn btn-secondary btn-lg">
              👀 View All Employees
            </Link>
            <button
              className="btn btn-secondary btn-lg"
              onClick={fetchStats}
            >
              🔄 Refresh Stats
            </button>
          </div>

          {/* Summary box */}
          <div style={{
            marginTop: 24, padding: '16px', background: '#f8fafc',
            borderRadius: 8, borderLeft: '4px solid #4f46e5'
          }}>
            <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.7 }}>
              <strong>📌 System Summary</strong><br />
              {stats?.totalEmployees} total employees across {deptEntries.length} departments.<br />
              {stats?.activeEmployees} currently active.
            </p>
          </div>
        </div>

      </div>
    </>
  );
}

export default Dashboard;
