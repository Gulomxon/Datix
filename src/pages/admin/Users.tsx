import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, User, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation.ts';
import EmployeeModal from '../../components/admin/EmployeeModal.tsx';
import {
  getAllEmployees,
  addEmployee,
  updateEmployee,
  searchEmployees,
} from '../../services/employeeService.ts';
import type { Employee, EmployeeFormData } from '../../types/employee.ts';

const ITEMS_PER_PAGE = 10;

const Users: React.FC = () => {
  const { t } = useTranslation();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Ma'lumotlarni yuklash
  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = () => {
    const data = getAllEmployees();
    setEmployees(data);
  };

  // Qidiruv
  const filteredEmployees = searchQuery
    ? searchEmployees(searchQuery)
    : employees;

  // Pagination
  const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedEmployees = filteredEmployees.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Yangi foydalanuvchi qo'shish
  const handleAddEmployee = (data: EmployeeFormData) => {
    addEmployee(data);
    loadEmployees();
    setIsModalOpen(false);
    setCurrentPage(1);
  };

  // Foydalanuvchini tahrirlash
  const handleEditEmployee = (data: EmployeeFormData) => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.cb_id, data);
      loadEmployees();
      setEditingEmployee(null);
      setIsModalOpen(false);
    }
  };

  // Modal ochish (add mode)
  const openAddModal = () => {
    setEditingEmployee(null);
    setIsModalOpen(true);
  };

  // Modal ochish (edit mode)
  const openEditModal = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsModalOpen(true);
  };

  // Modal yopish
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEmployee(null);
  };

  // Sana formati
  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('usersPage.title')}</h1>
          <p className="text-gray-500">{t('usersPage.subtitle')}</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={20} />
          <span>{t('usersPage.newUser')}</span>
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('usersPage.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col min-h-0">
        <div className="overflow-auto flex-1">
          <table className="w-full">
            <thead className="sticky top-0 bg-white z-10">
              <tr className="border-b border-gray-200">
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  {t('usersPage.user')}
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  {t('usersPage.department')}
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  {t('usersPage.position')}
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  {t('usersPage.lastLogin')}
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  {t('usersPage.status')}
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  {t('usersPage.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedEmployees.map((employee) => (
                <tr key={employee.cb_id} className="border-b border-gray-100 hover:bg-gray-50">
                  {/* User */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        <User size={20} className="text-gray-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{employee.login}</p>
                        <p className="text-sm text-gray-500">{employee.name}</p>
                      </div>
                    </div>
                  </td>

                  {/* Department */}
                  <td className="px-6 py-4">
                    <p className="text-gray-900">{employee.dep_name}</p>
                    <p className="text-sm text-gray-500">{employee.dep_code}</p>
                  </td>

                  {/* Position */}
                  <td className="px-6 py-4">
                    <p className="text-gray-900">{employee.post_name}</p>
                  </td>

                  {/* Last Login */}
                  <td className="px-6 py-4">
                    <p className="text-gray-600">{formatDate(employee.last_login)}</p>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    {employee.emp_state === '0' ? (
                      <span className="inline-flex items-center gap-1.5 text-red-600">
                        <XCircle size={16} />
                        <span className="text-sm font-medium">{t('usersPage.blocked')}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-green-600">
                        <CheckCircle size={16} />
                        <span className="text-sm font-medium">{t('usersPage.active')}</span>
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <button
                      onClick={() => openEditModal(employee)}
                      className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      <Edit size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredEmployees.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">{t('common.noData')}</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between bg-white">
            <p className="text-sm text-gray-500">
              {t('usersPage.showing')} {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredEmployees.length)} {t('usersPage.of')} {filteredEmployees.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-indigo-600 text-white'
                      : 'border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Employee Modal */}
      <EmployeeModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={editingEmployee ? handleEditEmployee : handleAddEmployee}
        employee={editingEmployee}
      />
    </div>
  );
};

export default Users;