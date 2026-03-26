// pages/EmployeeList.js
// Displays all employees in a table.
// Features: search, delete, filter by status, navigate to edit.

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import employeeService from '../services/employeeService';

function EmployeeList() {
  // ── State ──────────────────────────────────────────────────
  const [employees, setEmployees]   = useState([]);   // full list from API
  const [filtered,  setFiltered]    = useState([]);   // displayed list (after filter/search)
  const [loading,   setLoading]     = useState(true);
  const [error,     setError]       = useState('');
  const [success,   setSuccess]     = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deleteId,  setDeleteId]    = useState(null); // track which employee to delete

  const navigate = useNavigate();

  // ── Fetch all employees on mount ──────────────────────────
  useEffect(() => {
    fetchEmployees();
  }, []);

  // ── Re-filter whenever list, search, or status filter changes ──
  useEffect(() => {
    applyFilters();
  }, [employees, searchTerm, statusFilter]); // eslint-disable-line

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await employeeService.getAllEmployees();
      if (response.success) {
        setEmployees(response.data);
      }
    } catch (err) {
      setError('Failed to load employees. Make sure the backend is running on port 8080.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ── Client-side filter + search (no extra API call) ───────
  const applyFilters = useCallback(() => {
    let result = [...employees];

    // Filter by status
    if (statusFilter !== 'ALL') {
      result = result.filter(e => e.status === statusFilter);
    }

    // Filter by search term (name, email, department, role)
    if (searchTerm.trim()) {
      const kw = searchTerm.toLowerCase();
      result = result.filter(e =>
        `${e.firstName} ${e.lastName}`.toLowerCase().includes(kw) ||
        e.email.toLowerCase().includes(kw) ||
        e.department.toLowerCase().includes(kw) ||
        e.role.toLowerCase().includes(kw)
      );
    }

    setFiltered(result);
  }, [employees, searchTerm, statusFilter]);

  // ── Delete employee ────────────────────────────────────────
  const handleDelete = async (id) => {
    // Confirm before delete
    if (!window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      return;
    }
    try {
      setDeleteId(id); // show loading on this row
      const response = await employeeService.deleteEmployee(id);
      if (response.success) {
        setSuccess('Employee deleted successfully.');
        // Remove from local state (no need to re-fetch)
        setEmployees(prev => prev.filter(e => e.id !== id));
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('Failed to delete employee.');
      console.error(err);
    } finally {
      setDeleteId(null);
    }
  };

  // ── Helper: status badge class ─────────────────────────────
  const statusBadge = (status) => {
    const map = {
      ACTIVE:   'badge badge-active',
      INACTIVE: 'badge badge-inactive',
      ON_LEAVE: 'badge badge-on_leave',
    };
    return map[status] || 'badge';
  };

  // ── Helper: initials avatar ────────────────────────────────
  const initials = (first, last) =>
    `${(first || '?')[0]}${(last || '?')[0]}`.toUpperCase();

  // ── Helper: format salary ──────────────────────────────────
  const formatSalary = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
      .format(val);

  // ── Render ─────────────────────────────────────────────────
  return (
    <>
      {/* Top bar */}
      <div className="topbar">
        <div>
          <h1>👤 Employees</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 2 }}>
            {filtered.length} of {employees.length} employees
          </p>
        </div>
        <div className="topbar-right">
          <Link to="/employees/add" className="btn btn-primary">
            ➕ Add Employee
          </Link>
        </div>
      </div>

      {/* Alerts */}
      {success && <div className="alert alert-success">✅ {success}</div>}
      {error   && <div className="alert alert-danger">⚠️ {error}</div>}

      {/* ── Filter & Search Bar ── */}
      <div className="card" style={{ padding: '16px 24px' }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>

          {/* Search input */}
          <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by name, email, department..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{
              padding: '9px 14px',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: '0.875rem',
              fontFamily: 'inherit',
              outline: 'none',
              cursor: 'pointer',
              background: 'white'
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="ON_LEAVE">On Leave</option>
          </select>

          {/* Refresh */}
          <button className="btn btn-secondary" onClick={fetchEmployees}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* ── Employee Table ── */}
      <div className="card" style={{ padding: 0 }}>

        {/* Loading */}
        {loading && (
          <div className="spinner-container">
            <div className="spinner" />
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">👤</div>
            <h3 style={{ marginBottom: 8 }}>No employees found</h3>
            <p style={{ marginBottom: 16 }}>
              {searchTerm || statusFilter !== 'ALL'
                ? 'Try clearing your search or filter.'
                : 'Start by adding your first employee.'}
            </p>
            {!searchTerm && statusFilter === 'ALL' && (
              <Link to="/employees/add" className="btn btn-primary">
                ➕ Add First Employee
              </Link>
            )}
          </div>
        )}

        {/* Table */}
        {!loading && filtered.length > 0 && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Salary</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp, index) => (
                  <tr key={emp.id}>
                    {/* Row number */}
                    <td style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{index + 1}</td>

                    {/* Employee name + email + avatar */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="avatar">
                          {initials(emp.firstName, emp.lastName)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                            {emp.firstName} {emp.lastName}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            {emp.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>{emp.department}</td>
                    <td style={{ color: '#475569' }}>{emp.role}</td>

                    {/* Salary */}
                    <td style={{ fontWeight: 600 }}>
                      {formatSalary(emp.salary)}
                    </td>

                    {/* Status badge */}
                    <td>
                      <span className={statusBadge(emp.status)}>
                        {emp.status?.replace('_', ' ')}
                      </span>
                    </td>

                    <td style={{ color: '#64748b', fontSize: '0.85rem' }}>
                      📍 {emp.location || '—'}
                    </td>

                    {/* Action buttons */}
                    <td>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                        {/* Edit */}
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => navigate(`/employees/edit/${emp.id}`)}
                          title="Edit employee"
                        >
                          ✏️ Edit
                        </button>
                        {/* Delete */}
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(emp.id)}
                          disabled={deleteId === emp.id}
                          title="Delete employee"
                        >
                          {deleteId === emp.id ? '⏳' : '🗑️ Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer count */}
      {!loading && filtered.length > 0 && (
        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem', marginTop: -8 }}>
          Showing {filtered.length} employee{filtered.length !== 1 ? 's' : ''}
        </p>
      )}
    </>
  );
}

export default EmployeeList;
