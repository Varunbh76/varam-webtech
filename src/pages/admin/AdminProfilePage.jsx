import React, { useEffect, useState } from 'react';
import { Save, KeyRound, UserCheck } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { changeAdminPassword } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/ToastProvider';

export function AdminProfilePage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [profile, setProfile] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    mobile: '',
    designation: 'Principal Administrator',
    photoUrl: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    apiClient
      .getAdminProfile()
      .then((res) => {
        if (res.data) {
          setProfile((prev) => ({ ...prev, ...res.data }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile.name?.trim() || profile.name.trim().length < 2) {
      addToast('Full Name must be at least 2 characters.', 'error');
      return;
    }
    if (profile.mobile?.trim() && !/^[0-9+\-\s()]{7,20}$/.test(profile.mobile.trim())) {
      addToast('Enter a valid Mobile Number.', 'error');
      return;
    }
    if (profile.photoUrl?.trim() && !/^https?:\/\/.+/i.test(profile.photoUrl.trim())) {
      addToast('Profile Photo URL must start with http:// or https://', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await apiClient.updateAdminProfile({
        ...profile,
        name: profile.name.trim(),
        mobile: (profile.mobile || '').trim(),
        designation: (profile.designation || '').trim(),
        photoUrl: (profile.photoUrl || '').trim(),
      });
      addToast('Administrator profile updated!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword) {
      addToast('Please enter your current password.', 'error');
      return;
    }
    if (passwords.newPassword.length < 8) {
      addToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await changeAdminPassword(passwords.currentPassword, passwords.newPassword);
      addToast('Password changed securely!', 'success');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      addToast(err.message || 'Could not change password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Admin Profile & Security
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your administrator profile details and update your password securely.
        </p>
      </div>

      {/* Profile Form */}
      <form
        noValidate
        onSubmit={handleSaveProfile}
        className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-5 text-xs"
      >
        <div className="flex items-center gap-4 border-b border-white/10 pb-4">
          {profile.photoUrl ? (
            <img
              src={profile.photoUrl}
              alt={profile.name || 'Admin'}
              className="w-14 h-14 rounded-2xl object-cover border border-white/15"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center">
              <UserCheck className="w-7 h-7 text-white" />
            </div>
          )}
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {profile.name || 'Administrator'}
            </h2>
            <p className="text-slate-400">{profile.designation}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Email Address (Auth Account)</label>
            <input
              type="email"
              disabled
              value={profile.email}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C]/60 border border-white/10 text-slate-400 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Mobile Number</label>
            <input
              type="tel"
              value={profile.mobile}
              onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Designation</label>
            <input
              type="text"
              value={profile.designation}
              onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-400 mb-1">Profile Photo URL</label>
            <input
              type="text"
              placeholder="https://..."
              value={profile.photoUrl}
              onChange={(e) => setProfile({ ...profile, photoUrl: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
        >
          <Save className="w-4 h-4" />
          {savingProfile ? 'Saving...' : 'Update Profile'}
        </button>
      </form>

      {/* Secure Password Change */}
      <form
        noValidate
        onSubmit={handleChangePassword}
        className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4 text-xs"
      >
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-cyan-400" />
          Change Password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-slate-400 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">New Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={savingPassword}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white"
        >
          {savingPassword ? 'Updating Password...' : 'Change Password Securely'}
        </button>
      </form>
    </div>
  );
}
