// pages/AddEmployee.js
// Page for creating a new employee.
// Uses the shared <EmployeeForm> component.

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import EmployeeForm  from '../components/EmployeeForm';
import employeeService from '../services/employeeService';

function AddEmployee() {
  const navigate = useNavigate();

  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [serverErrors, setServerErrors] = useState({});

  // ── Called when the form is submitted ─────────────────────
  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      setError('');
      setServerErrors({});

      // POST /api/employees
      const response = await employeeService.createEmployee(formData);

      if (response.success) {
        // Navigate to employee list with a success message in state
        navigate('/employees', {
          state: { successMessage: `Employee "${formData.firstName} ${formData.lastName}" added successfully!` }
        });
      } else {
        setError(response.message || 'Failed to create employee.');
      }
    } catch (err) {
      // Handle validation errors from Spring Boot (400 Bad Request)
      if (err.response?.status === 400 && err.response?.data?.data) {
        // err.response.data.data = { fieldName: "error message", ... }
        setServerErrors(err.response.data.data);
        setError('Please fix the validation errors below.');
      } else if (err.response?.status === 409) {
        // Duplicate email (409 Conflict)
        setError(err.response.data.message || 'This email is already registered.');
      } else {
        setError('Server error. Please try again. Is the backend running?');
      }
      console.error('Create employee error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Top bar */}
      <div className="topbar">
        <div>
          <h1>➕ Add New Employee</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 2 }}>
            Fill in the details below to add a new team member.
          </p>
        </div>
        <div className="topbar-right">
          {/* Breadcrumb-style back link */}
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
          onSubmit={handleSubmit}
          isEditMode={false}
          loading={loading}
          serverErrors={serverErrors}
        />
      </div>
    </>
  );
}

export default AddEmployee;
