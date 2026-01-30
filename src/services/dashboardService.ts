import { Dashboard } from '../types/dashboard';
import defaultData from '../data/dashboards.json';

const STORAGE_KEY = 'my_app_dashboards_v1';

export const dashboardService = {
  // 1. HAMMA DASHBOARDLARNI OLISH
  getAll: (): Dashboard[] => {
    try {
      // LocalStorage dan o'qish (User o'zgartirgan yoki yangi qo'shganlari)
      const local = localStorage.getItem(STORAGE_KEY);
      const userDashboards: Dashboard[] = local ? JSON.parse(local) : [];

      // Default (JSON) dashboardlarni olamiz, lekin user o'zgartirgan bo'lsa, ularni olmaymiz (dublikat bo'lmasligi uchun)
      // Bu yerda oddiy logika: Defaultlar doim turadi + Usernikilar qo'shiladi.
      // Agar mukammal qilish kerak bo'lsa, ID bo'yicha merge qilish kerak.
      
      // Soddalashtirilgan variant: 
      // Agar local storage bo'sh bo'lsa, JSON ni qaytar va localga yozib qo'y.
      if (!local) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
        return defaultData as Dashboard[];
      }
      
      return userDashboards;
    } catch (e) {
      console.error("Dashboardlarni yuklashda xato:", e);
      return defaultData as Dashboard[];
    }
  },

  // 2. ID ORQALI OLISH
  getById: (id: string): Dashboard | undefined => {
    const all = dashboardService.getAll();
    return all.find(d => d.id === id);
  },

  // 3. SAQLASH (YANGI YOKI UPDATE)
  save: (dashboard: Dashboard) => {
    const all = dashboardService.getAll();
    const index = all.findIndex(d => d.id === dashboard.id);

    if (index >= 0) {
      // Update
      all[index] = { ...dashboard, updatedAt: new Date().toISOString() };
    } else {
      // Create new
      all.push({ ...dashboard, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },

  // 4. O'CHIRISH
  delete: (id: string) => {
    const all = dashboardService.getAll().filter(d => d.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  }
};