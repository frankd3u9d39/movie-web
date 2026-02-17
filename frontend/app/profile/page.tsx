'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { User, Mail, Shield, Download, Calendar, Edit2, X, Check } from 'lucide-react';
import { authApi } from '@/lib/api';
import Toast from '@/components/admin/Toast';

export default function ProfilePage() {
  const { user, login } = useAuth(); // Assuming login updates the user state, otherwise we might need a refreshUser method
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const startEditing = () => {
    if (user) {
      setFormData({ name: user.name, email: user.email, password: '' });
      setIsEditing(true);
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      const updateData: any = { name: formData.name, email: formData.email };
      if (formData.password) {
        updateData.password = formData.password;
      }

      await authApi.updateProfile(updateData);

      // Optimistically update local user state if possible, or trigger a re-fetch
      // For now, let's just show success
      setToast({ message: 'Profile updated successfully', type: 'success' });
      setIsEditing(false);
      // Ideally we should reload user data here
    } catch (error: any) {
      console.error(error);
      setToast({ message: error.response?.data?.error || 'Failed to update profile', type: 'error' });
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen pt-16">
        <div className="text-white text-xl">Please login to view your profile</div>
      </div>
    );
  }

  return (
    <div className="pt-24 min-h-screen px-4 sm:px-6 lg:px-8">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <div className="mx-auto max-w-4xl">
        <h1 className="text-4xl font-bold text-white mb-8">My Profile</h1>

        <div className="bg-gray-900 rounded-lg p-8 mb-8">
          <div className="flex items-center gap-6 mb-8">
            <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center">
              <User className="h-12 w-12 text-white" />
            </div>
            <div>
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:border-primary focus:outline-none w-full"
                  />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:border-primary focus:outline-none w-full"
                  />
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-semibold text-white mb-2">{user.name}</h2>
                  <p className="text-gray-400">{user.email}</p>
                </>
              )}
            </div>
            <div className="ml-auto">
              {isEditing ? (
                <div className="flex gap-2">
                  <button onClick={handleSave} className="p-2 bg-green-600/20 text-green-500 rounded-full hover:bg-green-600/30">
                    <Check className="h-5 w-5" />
                  </button>
                  <button onClick={cancelEditing} className="p-2 bg-red-600/20 text-red-500 rounded-full hover:bg-red-600/30">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <button onClick={startEditing} className="p-2 bg-gray-800 text-gray-400 rounded-full hover:bg-gray-700 hover:text-white">
                  <Edit2 className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="h-5 w-5 text-blue-500" />
                <h3 className="text-white font-semibold">Account Type</h3>
              </div>
              <p className="text-gray-300 capitalize">{user.role}</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <Mail className="h-5 w-5 text-green-500" />
                <h3 className="text-white font-semibold">Subscription</h3>
              </div>
              <p className="text-gray-300 capitalize">{user.subscription_status}</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <Download className="h-5 w-5 text-purple-500" />
                <h3 className="text-white font-semibold">Downloads</h3>
              </div>
              <p className="text-gray-300">
                {user.downloads_used} / {user.download_limit} used
              </p>
            </div>

            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="h-5 w-5 text-orange-500" />
                <h3 className="text-white font-semibold">Member Since</h3>
              </div>
              <p className="text-gray-300">
                {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-lg p-8">
          <h2 className="text-2xl font-semibold text-white mb-6">Account Settings</h2>
          <div className="space-y-4">
            {isEditing && (
              <div className="mb-4">
                <label className="block text-gray-400 text-sm mb-2">New Password (leave blank to keep current)</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="New Password"
                  className="w-full bg-gray-800 text-white px-6 py-3 rounded-lg border border-gray-700 focus:border-primary focus:outline-none"
                />
              </div>
            )}

            {!isEditing && (
              <>
                <button onClick={startEditing} className="w-full bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-700 text-left">
                  Edit Profile Details
                </button>
                {/* Placeholder buttons for complex actions */}
                <button className="w-full bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-700 text-left opacity-50 cursor-not-allowed" title="Not implemented">
                  Manage Subscription
                </button>
                <button className="w-full bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 text-left opacity-50 cursor-not-allowed" title="Not implemented">
                  Delete Account
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
