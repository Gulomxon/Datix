// --- TYPES ---
export interface SemanticFolder {
  id: number;
  parent_id: number | null;
  name: string;
  code: string; // Tizim uchun unikal kod
  icon?: string;
}

export interface SemanticDimension {
  id: number;
  folder_id: number;
  name: string;      // User ko'radigan nom (Full Name)
  field_name: string; // Bazadagi ustun (full_name)
  data_type: 'string' | 'date' | 'number' | 'boolean';
}

export interface SemanticMetric {
  id: number;
  folder_id: number;
  name: string;       // User ko'radigan nom (Total Revenue)
  field_name: string; // Bazadagi ustun (amount)
  data_type: 'number' | 'currency' | 'percent';
  aggregation_type: 'sum' | 'avg' | 'count' | 'min' | 'max';
}

// =========================================================================
// MOCK DATA: REALISTIK EXAMPLE
// =========================================================================

export const SEMANTIC_FOLDERS: SemanticFolder[] = [
  // --- 1. HR (Xodimlar Bo'limi) ---
  { id: 1, parent_id: null, name: "HR Management", code: "hr_root", icon: "users" },
  { id: 2, parent_id: 1, name: "Employees Info", code: "hr_employees", icon: "user" },
  { id: 3, parent_id: 1, name: "Recruitment", code: "hr_recruitment", icon: "user-plus" },
  { id: 4, parent_id: 1, name: "Time & Attendance", code: "hr_attendance", icon: "clock" },

  // --- 2. FINANCE (Moliya) ---
  { id: 5, parent_id: null, name: "Finance", code: "finance_root", icon: "dollar-sign" },
  { id: 6, parent_id: 5, name: "Transactions", code: "fin_transactions", icon: "activity" },
  { id: 7, parent_id: 5, name: "Budgeting", code: "fin_budget", icon: "pie-chart" },

  // --- 3. SALES (Sotuv) ---
  { id: 8, parent_id: null, name: "Sales & CRM", code: "sales_root", icon: "shopping-cart" },
  { id: 9, parent_id: 8, name: "Orders", code: "sales_orders", icon: "package" },
  { id: 10, parent_id: 8, name: "Customers", code: "sales_customers", icon: "smile" },

  // --- 4. INVENTORY (Ombor) ---
  { id: 11, parent_id: null, name: "Inventory", code: "inv_root", icon: "box" },
  { id: 12, parent_id: 11, name: "Stock Levels", code: "inv_stock", icon: "layers" },
];

export const SEMANTIC_DIMENSIONS: SemanticDimension[] = [
  // --- HR: Employees ---
  { id: 1, folder_id: 2, name: "Full Name", field_name: "full_name", data_type: "string" },
  { id: 2, folder_id: 2, name: "Gender", field_name: "gender", data_type: "string" },
  { id: 3, folder_id: 2, name: "Department", field_name: "department", data_type: "string" },
  { id: 4, folder_id: 2, name: "Job Title", field_name: "job_title", data_type: "string" },
  { id: 5, folder_id: 2, name: "Employment Type", field_name: "emp_type", data_type: "string" }, // Full-time, Part-time
  { id: 6, folder_id: 2, name: "Join Date", field_name: "join_date", data_type: "date" },
  { id: 7, folder_id: 2, name: "Is Active?", field_name: "is_active", data_type: "boolean" },
  { id: 8, folder_id: 2, name: "City", field_name: "city", data_type: "string" },

  // --- HR: Recruitment ---
  { id: 9, folder_id: 3, name: "Candidate Name", field_name: "candidate_name", data_type: "string" },
  { id: 10, folder_id: 3, name: "Application Source", field_name: "source", data_type: "string" }, // LinkedIn, HeadHunter
  { id: 11, folder_id: 3, name: "Interview Stage", field_name: "stage", data_type: "string" },
  { id: 12, folder_id: 3, name: "Application Date", field_name: "app_date", data_type: "date" },

  // --- FINANCE: Transactions ---
  { id: 13, folder_id: 6, name: "Transaction Date", field_name: "txn_date", data_type: "date" },
  { id: 14, folder_id: 6, name: "Payment Method", field_name: "payment_method", data_type: "string" }, // Cash, Card
  { id: 15, folder_id: 6, name: "Expense Category", field_name: "category", data_type: "string" },
  { id: 16, folder_id: 6, name: "Vendor Name", field_name: "vendor", data_type: "string" },
  { id: 17, folder_id: 6, name: "Status", field_name: "status", data_type: "string" }, // Pending, Paid

  // --- SALES: Orders ---
  { id: 18, folder_id: 9, name: "Order Date", field_name: "order_date", data_type: "date" },
  { id: 19, folder_id: 9, name: "Product Name", field_name: "product_name", data_type: "string" },
  { id: 20, folder_id: 9, name: "Product Category", field_name: "prod_cat", data_type: "string" },
  { id: 21, folder_id: 9, name: "Sales Region", field_name: "region", data_type: "string" }, // Tashkent, Bukhara
  { id: 22, folder_id: 9, name: "Is Returned?", field_name: "is_returned", data_type: "boolean" },

  // --- SALES: Customers ---
  { id: 23, folder_id: 10, name: "Customer Type", field_name: "cust_type", data_type: "string" }, // VIP, Regular
  { id: 24, folder_id: 10, name: "Registration Date", field_name: "reg_date", data_type: "date" },

  // --- INVENTORY ---
  { id: 25, folder_id: 12, name: "Warehouse Name", field_name: "warehouse", data_type: "string" },
  { id: 26, folder_id: 12, name: "SKU Code", field_name: "sku", data_type: "string" },
];

export const SEMANTIC_METRICS: SemanticMetric[] = [
  // --- HR: Employees ---
  { id: 1, folder_id: 2, name: "Headcount", field_name: "emp_count", data_type: "number", aggregation_type: "count" },
  { id: 2, folder_id: 2, name: "Avg Salary", field_name: "salary_avg", data_type: "currency", aggregation_type: "avg" },
  { id: 3, folder_id: 2, name: "Total Salary Cost", field_name: "salary_total", data_type: "currency", aggregation_type: "sum" },
  { id: 4, folder_id: 2, name: "Avg Age", field_name: "age_avg", data_type: "number", aggregation_type: "avg" },
  { id: 5, folder_id: 2, name: "Tenure (Years)", field_name: "tenure_avg", data_type: "number", aggregation_type: "avg" },

  // --- HR: Recruitment ---
  { id: 6, folder_id: 3, name: "Total Applicants", field_name: "app_count", data_type: "number", aggregation_type: "count" },
  { id: 7, folder_id: 3, name: "Hired Count", field_name: "hired_count", data_type: "number", aggregation_type: "sum" },
  { id: 8, folder_id: 3, name: "Conversion Rate", field_name: "conversion_rate", data_type: "percent", aggregation_type: "avg" },

  // --- FINANCE ---
  { id: 9, folder_id: 6, name: "Total Revenue", field_name: "revenue", data_type: "currency", aggregation_type: "sum" },
  { id: 10, folder_id: 6, name: "Total Expenses", field_name: "expenses", data_type: "currency", aggregation_type: "sum" },
  { id: 11, folder_id: 6, name: "Net Profit", field_name: "profit", data_type: "currency", aggregation_type: "sum" },
  { id: 12, folder_id: 6, name: "Tax Amount", field_name: "tax", data_type: "currency", aggregation_type: "sum" },
  { id: 13, folder_id: 6, name: "Avg Transaction Value", field_name: "avg_txn", data_type: "currency", aggregation_type: "avg" },

  // --- SALES ---
  { id: 14, folder_id: 9, name: "Units Sold", field_name: "qty", data_type: "number", aggregation_type: "sum" },
  { id: 15, folder_id: 9, name: "Order Count", field_name: "order_count", data_type: "number", aggregation_type: "count" },
  { id: 16, folder_id: 9, name: "Discount Amount", field_name: "discount", data_type: "currency", aggregation_type: "sum" },
  { id: 17, folder_id: 9, name: "Return Rate", field_name: "return_rate", data_type: "percent", aggregation_type: "avg" },

  // --- INVENTORY ---
  { id: 18, folder_id: 12, name: "Current Stock Level", field_name: "stock_qty", data_type: "number", aggregation_type: "sum" },
  { id: 19, folder_id: 12, name: "Stock Value", field_name: "stock_value", data_type: "currency", aggregation_type: "sum" },
  { id: 20, folder_id: 12, name: "Reorder Point", field_name: "reorder_point", data_type: "number", aggregation_type: "min" },
];