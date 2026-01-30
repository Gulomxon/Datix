export interface DataSourceOption {
  key: string;
  value: string;
}

export interface DataSourceConnection {
  host: string;
  port: number;
  service_name: string;
  sid: string;
  tns_name: string;
  username: string;
  password_encrypted: string;
}

export interface DataSource {
  id: number;
  code: string;
  name: string;
  db_type: 'Oracle' | 'PostgreSQL' | 'MySQL' | 'MSSQL';
  connection_type: 'Basic' | 'TNS';
  is_active: boolean;
  connection: DataSourceConnection;
  options: DataSourceOption[];
  created_at: string;
  updated_at: string;
  updated_by: number;
}

export interface DataSourceFormData {
  name: string;
  code: string;
  db_type: 'Oracle' | 'PostgreSQL' | 'MySQL' | 'MSSQL';
  connection_type: 'Basic' | 'TNS';
  is_active: boolean;
  host: string;
  port: number;
  service_name: string;
  sid: string;
  tns_name: string;
  username: string;
  password: string;
  options: DataSourceOption[];
}