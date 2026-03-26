// pages/EditEmployee.js
// Page for editing an existing employee.
// Fetches current employee data by ID, pre-fills the form, then PUTs the changes.

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import EmployeeForm    from '../components/EmployeeForm';
import employeeService from '../services/employeeService';

function EditEmployee() {
  // useParams() reads the :id from the URL — e.g. /employees/edit/5 → id = "5"
  const { id }       = useParams();
  const navigate     = useNavigate();

  const [employee,     setEmployee]     = useState(null);  // current data from DB
  const [loading,      setLoading]      = useState(false); // save button loading
  const [fetchLoading, setFetchLoading] = useState(true);  // initial load
  const [error,        setError]        = useState('');
  const [serverErrors, setServerErrors] = useState({});

  // ── Fetch employee data on mount ───────────────────────────
  useEffect(() => {
    fetchEmployee();
  }, [id]); // eslint-disable-line

  const fetchEmployee = async () => {
    try {
      setFetchLoading(true);
      setError('');
      // GET /api/employees/{id}
      const response = await employeeService.getEmployeeById(id);
      if (response.success) {
        setEmployee(response.data);
      } else {
        setError('Employee not found.');
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setError(`No employee found with ID ${id}.`);
      } else {
        setError('Failed to load employee data. Is the backend running?');
      }
      console.error('Fetch employee error:', err);
    } finally {
      setFetchLoading(false);
    }
  };

  // ── Called when form is submitted ─────────────────────────
  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      setError('');
      setServerErrors({});

      // PUT /api/employees/{id}
      const response = await employeeService.updateEmployee(id, formData);

      if (response.success) {
        // Redirect to employee list with success message
        navigate('/employees', {
          state: { successMessage: `Employee "${formData.firstName} ${formData.lastName}" updated successfully!` }
        });
      } else {
        setError(response.message || 'Failed to update employee.');
      }
    } catch (err) {
      if (err.response?.status === 400 && err.response?.data?.data) {
        setServerErrors(err.response.data.data);
        setError('Please fix the validation errors below.');
      } else if (err.response?.status === 409) {
        setError(err.response.data.message || 'This email is already used by another employee.');
      } else if (err.response?.status === 404) {
        setError('Employee no longer exists. It may have been deleted.');
      } else {
        setError('Server error. Please try again.');
      }
      console.error('Update employee error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Loading state while fetching employee data ─────────────
  if (fetchLoading) {
    return (
      <>
        <div className="topbar"><h1>✏️ Edit Employee</h1></div>
        <div className="spinner-container"><div className="spinner" /></div>
      </>
    );
  }

  // ── Employee not found ─────────────────────────────────────
  if (!employee && !fetchLoading) {
    return (
      <>
        <div className="topbar"><h1>✏️ Edit Employee</h1></div>
        <div className="alert alert-danger">⚠️ {error || 'Employee not found.'}</div>
        <Link to="/employees" className="btn btn-secondary">← Back to List</Link>
      </>
    );
  }

  // ── Render ─────────────────────────────────────────────────
  return (
    <>
      {/* Top bar */}
      <div className="topbar">
        <div>
          <h1>✏️ Edit Employee</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 2 }}>
            Editing: <strong>{employee?.firstName} {employee?.lastName}</strong>
            &nbsp;·&nbsp; ID: #{id}
          </p>
        </div>
        <div className="topbar-right">
          <Link to="/employees" className="btn btn-secondary">
            ← Back to List
          </Link>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger">
          ⚠️ {error}
        </div>
      )}

      {/* Form Card */}
      <div className="card">
        <EmployeeForm
          initialData={employee}          /* pre-fill all fields */
          onSubmit={handleSubmit}
          isEditMode={true}
          loading={loading}
          serverErrors={serverErrors}
        />
      </div>
    </>
  );
}

export default EditEmployee;
