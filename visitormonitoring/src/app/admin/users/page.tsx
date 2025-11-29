'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import AddUserModal from './components/AddUserModal';
import UserTable from './components/UserTable';

const UsersPage = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (err: any) {
      console.error('Error fetching users:', err.message);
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
    <div className="d-flex">
      <Sidebar />
      <div style={{ flex: 1 }}>
        <TopBar />
        <div className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1 className="fw-bold">Admin Users</h1>
            <button
              className="btn fw-bold"
              style={{ background: '#1877F2', color: '#fff' }}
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

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <UserTable users={users} onUserDeleted={handleUserDeleted} />
          )}
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
