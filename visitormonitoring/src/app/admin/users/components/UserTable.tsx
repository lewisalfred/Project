'use client';
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

interface UserTableProps {
  users: User[];
  onUserDeleted: () => void;
}

const UserTable: React.FC<UserTableProps> = ({ users, onUserDeleted }) => {
  const [deleting, setDeleting] = useState<number | null>(null);

  const handleDelete = async (userId: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    setDeleting(userId);
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);

      if (error) throw error;
      onUserDeleted();
    } catch (err: any) {
      alert('Failed to delete user: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="table-responsive">
      <table className="table table-hover">
        <thead className="table-light">
          <tr>
            <th>Username</th>
            <th>Email</th>
            <th>Created At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={4} className="text-center text-muted py-4">
                No admin users found
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id}>
                <td className="fw-bold">{user.username}</td>
                <td>{user.email}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(user.id)}
                    disabled={deleting === user.id}
                  >
                    {deleting === user.id ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-trash me-1"></i>
                        Delete
                      </>
                    )}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;
