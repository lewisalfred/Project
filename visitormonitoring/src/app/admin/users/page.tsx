'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import AddUserModal from './components/AddUserModal';
import UserTable from './components/UserTable';

interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
}

const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (err) throw err;
      setUsers(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUserAdded = () => {
    setShowModal(false);
    fetchUsers();
  };

  const handleUserDeleted = () => {
    fetchUsers();
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Sidebar />
      <div style={{ flex: 1, marginLeft: 220, minHeight: '100vh' }}>
        <TopBar />
        <div style={{ padding: '32px 40px' }}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="fw-bold">Admin Users</h1>
              <p className="text-muted">Manage admin user accounts and permissions</p>
            </div>
            <button
              className="btn fw-bold"
              style={{ background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)', color: '#1e3c72' }}
              onClick={() => setShowModal(true)}
            >
              <i className="bi bi-plus-lg me-2"></i>Add Admin User
            </button>
          </div>

          {showModal && (
            <AddUserModal
              onClose={() => setShowModal(false)}
              onUserAdded={handleUserAdded}
            />
          )}

          {error && (
            <div className="alert alert-danger d-flex align-items-center" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="text-muted mt-2">Loading admin users...</p>
            </div>
          ) : (
            <div className="card" style={{ borderRadius: 22, boxShadow: '0 2px 16px #0001', background: '#fff', border: 'none', width: 'calc(100% - 40px)' }}>
              <div className="card-body p-0">
                <UserTable users={users} onUserDeleted={handleUserDeleted} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
