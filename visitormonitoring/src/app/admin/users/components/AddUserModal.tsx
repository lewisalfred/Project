'use client';
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface AddUserModalProps {
  onClose: () => void;
  onUserAdded: () => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({ onClose, onUserAdded }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!username.trim() || !email.trim() || !password) {
      setError('Username, email, and password are required');
      return;
    }

    if (!fullName.trim()) {
      setError('Full name is required');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Invalid email format');
      return;
    }

    setLoading(true);
    try {
      // Step 1: Create auth user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: email.trim(),
        password: password,
        email_confirm: true,
        user_metadata: {
          username: username.trim(),
          full_name: fullName.trim()
        }
      });

      if (authError) {
        throw new Error(authError.message || 'Failed to create auth user');
      }

      if (!authData.user) {
        throw new Error('Failed to create user: No user returned');
      }

      // Step 2: Create corresponding user record in users table
      const { error: insertError } = await supabase
        .from('users')
        .insert([
          {
            id: authData.user.id,
            username: username.trim(),
            email: email.trim(),
            full_name: fullName.trim(),
            role: 'admin'
          }
        ]);

      if (insertError) {
        // If users table insert fails, we need to clean up the auth user
        // Note: You may need admin privileges to do this
        console.error('Error inserting into users table:', insertError);
        setError('User created in auth but failed to sync to database. Contact admin.');
        throw insertError;
      }

      setSuccess('Admin user created successfully!');
      // Reset form
      setUsername('');
      setEmail('');
      setFullName('');
      setPassword('');
      setConfirmPassword('');

      // Close modal and refresh list after a short delay
      setTimeout(() => {
        onUserAdded();
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to create user');
      console.error('Error creating user:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header" style={{ background: '#1e3c72', color: '#fff' }}>
            <h5 className="modal-title fw-bold" style={{ color: '#f4d03f' }}>Add Admin User</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              disabled={loading}
            ></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && (
                <div className="alert alert-danger d-flex align-items-center py-2" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {error}
                </div>
              )}

              {success && (
                <div className="alert alert-success d-flex align-items-center py-2" role="alert">
                  <i className="bi bi-check-circle-fill me-2"></i>
                  {success}
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="username" className="form-label fw-bold">
                  Username
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  placeholder="Enter username"
                  required
                />
                <small className="text-muted">Unique username for login</small>
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label fw-bold">
                  Email
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="Enter email address"
                  required
                />
                <small className="text-muted">Valid email address for login</small>
              </div>

              <div className="mb-3">
                <label htmlFor="fullName" className="form-label fw-bold">
                  Full Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={loading}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label fw-bold">
                  Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Enter password (min 6 characters)"
                  required
                />
                <small className="text-muted">Minimum 6 characters</small>
              </div>

              <div className="mb-3">
                <label htmlFor="confirmPassword" className="form-label fw-bold">
                  Confirm Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Confirm password"
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn fw-bold"
                style={{ background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)', color: '#1e3c72' }}
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Admin User'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddUserModal;
