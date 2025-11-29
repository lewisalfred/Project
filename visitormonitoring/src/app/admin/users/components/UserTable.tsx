'use client';
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
}

interface UserTableProps {
  users: User[];
  onUserDeleted: () => void;
}

const UserTable: React.FC<UserTableProps> = ({ users, onUserDeleted }) => {
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

    setDeleting(userId);
    try {
      // Delete from users table first
      const { error: deleteUserError } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);

      if (deleteUserError) throw deleteUserError;

      // Delete from auth
      const { error: deleteAuthError } = await supabase.auth.admin.deleteUser(userId);

      if (deleteAuthError) {
        console.error('Error deleting auth user:', deleteAuthError.message);
        // Continue anyway as the user record was deleted
      }

      onUserDeleted();
    } catch (err: any) {
      alert('Failed to delete user: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        padding: '32px 32px 0 32px',
        fontWeight: 700,
        fontSize: 22,
        color: '#222',
        textAlign: 'left',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ marginRight: 12 }}>Admin Users</span>
          <i className="bi bi-shield-lock-fill" style={{ color: '#f4d03f', fontSize: 20 }}></i>
        </div>
      </div>
      <div style={{ padding: '16px 32px' }}>
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th style={{ fontWeight: 600, color: '#333', background: '#f9f9f9' }}>Username</th>
                <th style={{ fontWeight: 600, color: '#333', background: '#f9f9f9' }}>Email</th>
                <th style={{ fontWeight: 600, color: '#333', background: '#f9f9f9' }}>Full Name</th>
                <th style={{ fontWeight: 600, color: '#333', background: '#f9f9f9' }}>Role</th>
                <th style={{ fontWeight: 600, color: '#333', background: '#f9f9f9' }}>Created At</th>
                <th style={{ fontWeight: 600, color: '#333', background: '#f9f9f9' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    No admin users found
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td className="fw-bold">{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.full_name || '-'}</td>
                    <td>
                      <span className="badge" style={{ background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)', color: '#1e3c72', fontWeight: 600 }}>
                        {user.role}
                      </span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-sm fw-bold"
                        onClick={() => handleDelete(user.id)}
                        disabled={deleting === user.id}
                        style={{ background: '#dc3545', color: '#fff', borderRadius: 6, padding: '6px 12px' }}
                      >
                        {deleting === user.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserTable;
