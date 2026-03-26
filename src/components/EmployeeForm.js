// components/EmployeeForm.js
// Shared form component used by both AddEmployee and EditEmployee pages.
// Props:
//   initialData  — pre-filled values (for edit mode)
//   onSubmit     — called with form data when user clicks Save
//   isEditMode   — boolean, changes button label and heading
//   loading      — disables the submit button while saving
//   serverErrors — field-level errors returned by Spring Boot validation

import React, { useState, useEffect } from 'react';

// ── Default empty form values ──────────────────────────────
const EMPTY_FORM = {
  firstName:  '',
  lastName:   '',
  email:      '',
  phone:      '',
  department: '',
  role:       '',
  salary:     '',
  joinDate:   '',
  status:     'ACTIVE',
  location:   '',
};

// ── Department options ─────────────────────────────────────
const DEPARTMENTS = [
  'Engineering', 'Product', 'Design', 'Marketing',
  'Sales', 'Finance', 'Human Resources', 'Operations',
  'Customer Support', 'Legal', 'Data Science', 'IT',
];

// ── Status options ─────────────────────────────────────────
const STATUSES = ['ACTIVE', 'INACTIVE', 'ON_LEAVE'];

function EmployeeForm({ initialData, onSubmit, isEditMode = false, loading = false, serverErrors = {} }) {

  // ── Local form state ───────────────────────────────────────
  const [formData, setFormData]   = useState(EMPTY_FORM);
  const [errors,   setErrors]     = useState({});   // client-side validation errors

  // ── Pre-fill form when editing ─────────────────────────────
  useEffect(() => {
    if (initialData) {
      setFormData({
        firstName:  initialData.firstName  || '',
        lastName:   initialData.lastName   || '',
        email:      initialData.email      || '',
        phone:      initialData.phone      || '',
        department: initialData.department || '',
        role:       initialData.role       || '',
        salary:     initialData.salary     || '',
        joinDate:   initialData.joinDate   || '',
        status:     initialData.status     || 'ACTIVE',
        location:   initialData.location   || '',
      });
    }
  }, [initialData]);

  // Merge server errors into local errors when they arrive
  useEffect(() => {
    if (Object.keys(serverErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  // ── Handle input change ────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear this field's error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // ── Client-side validation ─────────────────────────────────
  const validate = () => {
    const newErrors = {};

    if (!formData.firstName.trim())  newErrors.firstName  = 'First name is required.';
    if (!formData.lastName.trim())   newErrors.lastName   = 'Last name is required.';
    if (!formData.email.trim())      newErrors.email      = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(formData.email))
                                     newErrors.email      = 'Enter a valid email address.';
    if (!formData.department)        newErrors.department = 'Please select a department.';
    if (!formData.role.trim())       newErrors.role       = 'Role / position is required.';
    if (!formData.salary)            newErrors.salary     = 'Salary is required.';
    else if (Number(formData.salary) <= 0)
                                     newErrors.salary     = 'Salary must be greater than 0.';
    if (formData.phone && !/^[0-9]{10,15}$/.test(formData.phone))
                                     newErrors.phone      = 'Phone must be 10–15 digits.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0; // true = valid
  };

  // ── Submit ─────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return; // stop if invalid

    // Build the payload — convert salary to number
    const payload = {
      ...formData,
      salary:   parseFloat(formData.salary),
      joinDate: formData.joinDate || null,
      phone:    formData.phone    || null,
      location: formData.location || null,
    };

    onSubmit(payload); // pass up to parent page
  };

  // ── Reset form ─────────────────────────────────────────────
  const handleReset = () => {
    setFormData(initialData ? { ...initialData, salary: initialData.salary || '' } : EMPTY_FORM);
    setErrors({});
  };

  // ── Helper: returns CSS class when field has error ─────────
  const fieldClass = (name) =>
    errors[name] ? 'error' : '';

  // ── Render ─────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} noValidate>

      {/* ── Section: Personal Info ── */}
      <fieldset style={{ border: 'none', marginBottom: 28 }}>
        <legend style={{
          fontWeight: 700, fontSize: '0.9rem', color: '#4f46e5',
          marginBottom: 16, paddingBottom: 8,
          borderBottom: '2px solid #e0e7ff', width: '100%'
        }}>
          👤 Personal Information
        </legend>

        <div className="form-grid">

          {/* First Name */}
          <div className="form-group">
            <label htmlFor="firstName">First Name <span style={{ color: 'red' }}>*</span></label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              placeholder="e.g. Arjun"
              value={formData.firstName}
              onChange={handleChange}
              className={fieldClass('firstName')}
            />
            {errors.firstName && <span className="form-error">{errors.firstName}</span>}
          </div>

          {/* Last Name */}
          <div className="form-group">
            <label htmlFor="lastName">Last Name <span style={{ color: 'red' }}>*</span></label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              placeholder="e.g. Sharma"
              value={formData.lastName}
              onChange={handleChange}
              className={fieldClass('lastName')}
            />
            {errors.lastName && <span className="form-error">{errors.lastName}</span>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email Address <span style={{ color: 'red' }}>*</span></label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="arjun.sharma@company.com"
              value={formData.email}
              onChange={handleChange}
              className={fieldClass('email')}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="9876543210"
              value={formData.phone}
              onChange={handleChange}
              className={fieldClass('phone')}
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>

          {/* Location */}
          <div className="form-group">
            <label htmlFor="location">Location / City</label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="e.g. Bengaluru"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

        </div>
      </fieldset>

      {/* ── Section: Job Info ── */}
      <fieldset style={{ border: 'none', marginBottom: 28 }}>
        <legend style={{
          fontWeight: 700, fontSize: '0.9rem', color: '#4f46e5',
          marginBottom: 16, paddingBottom: 8,
          borderBottom: '2px solid #e0e7ff', width: '100%'
        }}>
          💼 Job Information
        </legend>

        <div className="form-grid">

          {/* Department */}
          <div className="form-group">
            <label htmlFor="department">Department <span style={{ color: 'red' }}>*</span></label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              className={fieldClass('department')}
            >
              <option value="">-- Select Department --</option>
              {DEPARTMENTS.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
            {errors.department && <span className="form-error">{errors.department}</span>}
          </div>

          {/* Role */}
          <div className="form-group">
            <label htmlFor="role">Role / Position <span style={{ color: 'red' }}>*</span></label>
            <input
              id="role"
              name="role"
              type="text"
              placeholder="e.g. Software Engineer"
              value={formData.role}
              onChange={handleChange}
              className={fieldClass('role')}
            />
            {errors.role && <span className="form-error">{errors.role}</span>}
          </div>

          {/* Salary */}
          <div className="form-group">
            <label htmlFor="salary">Monthly Salary (₹) <span style={{ color: 'red' }}>*</span></label>
            <input
              id="salary"
              name="salary"
              type="number"
              min="0"
              step="1000"
              placeholder="e.g. 75000"
              value={formData.salary}
              onChange={handleChange}
              className={fieldClass('salary')}
            />
            {errors.salary && <span className="form-error">{errors.salary}</span>}
          </div>

          {/* Join Date */}
          <div className="form-group">
            <label htmlFor="joinDate">Join Date</label>
            <input
              id="joinDate"
              name="joinDate"
              type="date"
              value={formData.joinDate}
              onChange={handleChange}
            />
          </div>

          {/* Status */}
          <div className="form-group">
            <label htmlFor="status">Employment Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              {STATUSES.map(s => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

        </div>
      </fieldset>

      {/* ── Form Actions ── */}
      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleReset}
          disabled={loading}
        >
          🔁 Reset
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ minWidth: 140 }}
        >
          {loading
            ? '⏳ Saving...'
            : isEditMode ? '💾 Save Changes' : '➕ Add Employee'}
        </button>
      </div>

    </form>
  );
}

export default EmployeeForm;
