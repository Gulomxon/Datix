export type NotificationSchedule = 'daily' | 'weekly' | 'monthly';

export interface ReportNotification {
  id: string;
  reportId: string;
  reportName: string;
  recipients: string[];
  schedule: NotificationSchedule;
  time: string;
  isActive: boolean;
  isBlocked: boolean;
  createdBy: string;
  createdAt: string;
  lastSent?: string;
}

export interface NotificationFormData {
  reportId: string;
  recipients: string[];
  schedule: NotificationSchedule;
  time: string;
  isActive: boolean;
}