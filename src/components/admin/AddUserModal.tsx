import React, { useState } from 'react';
import Modal from '../common/Modal.tsx';
import { useTranslation } from '../../hooks/useTranslation.ts';
import type { Role } from '../../types/user.ts';

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (user: NewUserData) => void;
}

export interface NewUserData {
  username: string;
  fullName: string;
  email: string;
  roles: Role[];
}

const allRoles: Role[] = ['user', 'analyst', 'support', 'admin', 'security', 'db_admin', 'super_admin'];

const AddUserModal: React.FC<AddUserModalProps> = ({ isOpen, onClose, onAdd }) => {
  const { t } = useTranslation();
  
  const [formData, setFormData] = useState<NewUserData>({
    username: '',
    fullName: '',
    email: '',
    roles: ['user'],
  });

  const handleRoleToggle = (role: Role) => {
    setFormData((prev) => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter((r) => r !== role)
        : [...prev.roles, role],
    }));
  };

  const handleSubmit = () => {
    if (!formData.username || !formData.fullName || !formData.email) return;
    
    onAdd(formData);
    
    // Reset form
    setFormData({
      username: '',
      fullName: '',
      email: '',
      roles: ['user'],
    });
  };

  const handleClose = () => {
    setFormData({
      username: '',
      fullName: '',
      email: '',
      roles: ['user'],
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t('usersPage.addNewUser')}>
      {/* Form */}
      <div className="space-y-4">
        {/* Username */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('usersPage.username')}
          </label>
          <input
            type="text"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            placeholder={t('usersPage.usernamePlaceholder')}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('usersPage.fullName')}
          </label>
          <input
            type="text"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            placeholder={t('usersPage.fullNamePlaceholder')}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('usersPage.email')}
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder={t('usersPage.emailPlaceholder')}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Roles */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('usersPage.selectRoles')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {allRoles.map((role) => (
              <label
                key={role}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                  formData.roles.includes(role)
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.roles.includes(role)}
                  onChange={() => handleRoleToggle(role)}
                  className="sr-only"
                />
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center ${
                    formData.roles.includes(role)
                      ? 'bg-indigo-600 border-indigo-600'
                      : 'border-gray-300'
                  }`}
                >
                  {formData.roles.includes(role) && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <span className="text-sm">{t(`roles.${role}`)}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={handleClose}
          className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          {t('common.cancel')}
        </button>
        <button
          onClick={handleSubmit}
          disabled={!formData.username || !formData.fullName || !formData.email}
          className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t('usersPage.addUser')}
        </button>
      </div>
    </Modal>
  );
};

export default AddUserModal;