export interface Employee {
  cb_id: string;
  user_id: string;
  login: string;
  name: string;
  email: string;
  phone: string;
  branch_id: string;
  local_code: string;
  job_state: 'active' | 'inactive';
  tub_num: string;
  post_id: string;
  post_name: string;
  dep_code: string;
  dep_name: string;
  emp_state: '0' | '1';
  emp_state_name: string;
  birth_date: string;
  gender: 'male' | 'female';
  last_login: string;
  created_at: string;
  updated_at: string;
  updated_by: string;
}

export interface EmployeeFormData {
  login: string;
  name: string;
  email: string;
  phone: string;
  branch_id: string;
  local_code: string;
  tub_num: string;
  post_id: string;
  post_name: string;
  dep_code: string;
  dep_name: string;
  birth_date: string;
  gender: 'male' | 'female';
}