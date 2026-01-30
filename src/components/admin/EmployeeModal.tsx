import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal.tsx';
import { useTranslation } from '../../hooks/useTranslation.ts';
import type { Employee, EmployeeFormData } from '../../types/employee.ts';

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: EmployeeFormData) => void;
  employee?: Employee | null; // null = add mode, Employee = edit mode
}

const initialFormData: EmployeeFormData = {
  login: '',
  name: '',
  email: '',
  phone: '',
  branch_id: '',
  local_code: '',
  tub_num: '',
  post_id: '',
  post_name: '',
  dep_code: '',
  dep_name: '',
  birth_date: '',
  gender: 'male',
};

const EmployeeModal: React.FC<EmployeeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  employee,
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<EmployeeFormData>(initialFormData);

  const isEditMode = !!employee;

  // Employee o'zgarganda formani yangilash
  useEffect(() => {
    if (employee) {
      setFormData({
        login: employee.login,
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        branch_id: employee.branch_id,
        local_code: employee.local_code,
        tub_num: employee.tub_num,
        post_id: employee.post_id,
        post_name: employee.post_name,
        dep_code: employee.dep_code,
        dep_name: employee.dep_name,
        birth_date: employee.birth_date,
        gender: employee.gender,
      });
    } else {
      setFormData(initialFormData);
    }
  }, [employee, isOpen]);

  const handleChange = (field: keyof EmployeeFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!formData.login || !formData.name || !formData.email) return;
    onSave(formData);
    setFormData(initialFormData);
  };

  const handleClose = () => {
    setFormData(initialFormData);
    onClose();
  };

  const isValid = formData.login && formData.name && formData.email;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? t('employeeModal.editTitle') : t('employeeModal.addTitle')}
      size="lg"
    >
      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
        {/* Row 1: Login, Name */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.login')} *
            </label>
            <input
              type="text"
              value={formData.login}
              onChange={(e) => handleChange('login', e.target.value)}
              placeholder={t('employeeModal.loginPlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.name')} *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder={t('employeeModal.namePlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Row 2: Email, Phone */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.email')} *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder={t('employeeModal.emailPlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.phone')}
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder={t('employeeModal.phonePlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Row 3: Branch ID, Local Code */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.branchId')}
            </label>
            <input
              type="text"
              value={formData.branch_id}
              onChange={(e) => handleChange('branch_id', e.target.value)}
              placeholder={t('employeeModal.branchIdPlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.localCode')}
            </label>
            <input
              type="text"
              value={formData.local_code}
              onChange={(e) => handleChange('local_code', e.target.value)}
              placeholder={t('employeeModal.localCodePlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Row 4: TUB Num, Post */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.tubNum')}
            </label>
            <input
              type="text"
              value={formData.tub_num}
              onChange={(e) => handleChange('tub_num', e.target.value)}
              placeholder={t('employeeModal.tubNumPlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.postName')}
            </label>
            <input
              type="text"
              value={formData.post_name}
              onChange={(e) => handleChange('post_name', e.target.value)}
              placeholder={t('employeeModal.postNamePlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Row 5: Department */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.depCode')}
            </label>
            <input
              type="text"
              value={formData.dep_code}
              onChange={(e) => handleChange('dep_code', e.target.value)}
              placeholder={t('employeeModal.depCodePlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.depName')}
            </label>
            <input
              type="text"
              value={formData.dep_name}
              onChange={(e) => handleChange('dep_name', e.target.value)}
              placeholder={t('employeeModal.depNamePlaceholder')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Row 6: Birth Date, Gender */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.birthDate')}
            </label>
            <input
              type="date"
              value={formData.birth_date}
              onChange={(e) => handleChange('birth_date', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('employeeModal.gender')}
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="male">{t('employeeModal.male')}</option>
              <option value="female">{t('employeeModal.female')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
        <button
          onClick={handleClose}
          className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          {t('common.cancel')}
        </button>
        <button
          onClick={handleSubmit}
          disabled={!isValid}
          className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isEditMode ? t('common.save') : t('employeeModal.add')}
        </button>
      </div>
    </Modal>
  );
};

export default EmployeeModal;