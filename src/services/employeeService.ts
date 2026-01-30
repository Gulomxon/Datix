import usersData from '../data/users.json';
import type { Employee, EmployeeFormData } from '../types/employee.ts';

// LocalStorage key
const STORAGE_KEY = 'datix_employees';

// LocalStorage dan o'qish
const getFromStorage = (): Employee[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  // Agar localStorage bo'sh bo'lsa, JSON dan yuklaymiz
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usersData.users));
  return usersData.users as Employee[];
};

// LocalStorage ga yozish
const saveToStorage = (employees: Employee[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
};

// Barcha foydalanuvchilarni olish
export const getAllEmployees = (): Employee[] => {
  return getFromStorage();
};

// Bitta foydalanuvchini olish (cb_id bo'yicha)
export const getEmployeeById = (cb_id: string): Employee | undefined => {
  const employees = getFromStorage();
  return employees.find((emp) => emp.cb_id === cb_id);
};

// Yangi foydalanuvchi qo'shish
export const addEmployee = (data: EmployeeFormData): Employee => {
  const employees = getFromStorage();
  
  // Yangi cb_id va user_id generatsiya qilish
  const maxCbId = employees.reduce((max, emp) => {
    const num = parseInt(emp.cb_id.replace('CB', ''), 10);
    return num > max ? num : max;
  }, 0);
  
  const maxUserId = employees.reduce((max, emp) => {
    const num = parseInt(emp.user_id.replace('USR', ''), 10);
    return num > max ? num : max;
  }, 0);
  
  const newCbId = `CB${String(maxCbId + 1).padStart(3, '0')}`;
  const newUserId = `USR${String(maxUserId + 1).padStart(3, '0')}`;
  
  const now = new Date().toISOString();
  
  const newEmployee: Employee = {
    cb_id: newCbId,
    user_id: newUserId,
    login: data.login,
    name: data.name,
    email: data.email,
    phone: data.phone,
    branch_id: data.branch_id,
    local_code: data.local_code,
    job_state: 'active',
    tub_num: data.tub_num,
    post_id: data.post_id,
    post_name: data.post_name,
    dep_code: data.dep_code,
    dep_name: data.dep_name,
    emp_state: '1',
    emp_state_name: 'Active',
    birth_date: data.birth_date,
    gender: data.gender,
    last_login: now,
    created_at: now,
    updated_at: now,
    updated_by: 'admin',
  };
  
  employees.unshift(newEmployee);
  saveToStorage(employees);
  
  return newEmployee;
};

// Foydalanuvchini tahrirlash
export const updateEmployee = (cb_id: string, data: Partial<EmployeeFormData>): Employee | null => {
  const employees = getFromStorage();
  const index = employees.findIndex((emp) => emp.cb_id === cb_id);
  
  if (index === -1) return null;
  
  const updatedEmployee: Employee = {
    ...employees[index],
    ...data,
    updated_at: new Date().toISOString(),
    updated_by: 'admin',
  };
  
  employees[index] = updatedEmployee;
  saveToStorage(employees);
  
  return updatedEmployee;
};

// Foydalanuvchini o'chirish
export const deleteEmployee = (cb_id: string): boolean => {
  const employees = getFromStorage();
  const filtered = employees.filter((emp) => emp.cb_id !== cb_id);
  
  if (filtered.length === employees.length) return false;
  
  saveToStorage(filtered);
  return true;
};

// Foydalanuvchi holatini o'zgartirish (block/unblock)
export const toggleEmployeeStatus = (cb_id: string): Employee | null => {
  const employees = getFromStorage();
  const index = employees.findIndex((emp) => emp.cb_id === cb_id);
  
  if (index === -1) return null;
  
  const isActive = employees[index].emp_state === '1';
  
  employees[index] = {
    ...employees[index],
    emp_state: isActive ? '0' : '1',
    emp_state_name: isActive ? 'Blocked' : 'Active',
    job_state: isActive ? 'inactive' : 'active',
    updated_at: new Date().toISOString(),
    updated_by: 'admin',
  };
  
  saveToStorage(employees);
  return employees[index];
};

// Qidiruv
export const searchEmployees = (query: string): Employee[] => {
  const employees = getFromStorage();
  const lowerQuery = query.toLowerCase();
  
  return employees.filter(
    (emp) =>
      emp.login.toLowerCase().includes(lowerQuery) ||
      emp.name.toLowerCase().includes(lowerQuery) ||
      emp.email.toLowerCase().includes(lowerQuery) ||
      emp.dep_name.toLowerCase().includes(lowerQuery)
  );
};

// LocalStorage ni tozalash (reset)
export const resetEmployees = (): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usersData.users));
};