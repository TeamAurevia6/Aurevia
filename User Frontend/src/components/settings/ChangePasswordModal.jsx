import React, { useState, useEffect } from 'react';
import { X, Lock, Eye, EyeOff } from 'lucide-react';
import { changePassword } from '../../services/settingsService';
import { getCurrentUser } from '../../services/authService';

/**
 * ChangePasswordModal — Glassmorphic modal to update password.
 *
 * Props:
 *   isOpen    – boolean
 *   onClose   – function
 *   addToast  – function (toast notification helper)
 */
export default function ChangePasswordModal({ isOpen, onClose, addToast }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setError('');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    // Rule 1: Min 8 characters
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    // Rule 2: Confirm password must match
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Rule 3: Prevent identical values inside form validation (new password must not be identical to current password)
    const currentUser = getCurrentUser();
    // In our mock database, we look up the user password in sessionStorage alumni_student_users
    const dbUsersStr = sessionStorage.getItem('alumni_student_users');
    let currentPassword = '';
    if (dbUsersStr && currentUser) {
      const dbUsers = JSON.parse(dbUsersStr);
      const matched = dbUsers.find(u => u.id.toString() === currentUser.id.toString());
      if (matched) {
        currentPassword = matched.password;
      }
    }
    
    if (newPassword === currentPassword) {
      setError('New password cannot be the same as your current password');
      return;
    }

    setLoading(true);
    try {
      await changePassword(newPassword);
      addToast('Password updated successfully', 'success');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-white/75 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-[0_24px_64px_rgba(0,0,0,0.12)] p-6 md:p-8 overflow-hidden animate-in fade-in zoom-in-95 duration-250">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-50 text-cyan-600">
              <Lock className="size-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">
                Change Password
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                Ensure your account is secure
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-xs font-semibold text-red-600 animate-in fade-in duration-200">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-750">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="w-full rounded-xl border border-gray-200 bg-white/50 text-sm pl-4 pr-10 py-3 placeholder:text-gray-450 focus:border-cyan-500 focus:outline-hidden focus:ring-4 focus:ring-cyan-500/10 transition-all font-medium text-gray-900"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(prev => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                title={showNewPassword ? 'Hide password' : 'Show password'}
              >
                {showNewPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-750">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-xl border border-gray-200 bg-white/50 text-sm pl-4 pr-10 py-3 placeholder:text-gray-450 focus:border-cyan-500 focus:outline-hidden focus:ring-4 focus:ring-cyan-500/10 transition-all font-medium text-gray-900"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(prev => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4 border-t border-gray-55/60 mt-6 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-55 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold rounded-xl hover:brightness-105 transition-all shadow-[0_4px_12px_rgba(6,182,212,0.15)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
