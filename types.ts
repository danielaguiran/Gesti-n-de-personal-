
export enum LeaveType {
  VACATION = 'VACATION',
  SICK_LEAVE = 'SICK_LEAVE',
  PAID_PERMIT = 'PAID_PERMIT',
  TRIP = 'TRIP',
  REMOTE = 'REMOTE',
  FLEXIBILITY = 'FLEXIBILITY',
  DEPT_EVENT = 'DEPT_EVENT'
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER'
}

export interface User {
  id: string;
  name: string;
  role: string;
  systemRole: UserRole;
  avatar: string;
  initialVacationDays: number;
  password?: string;
}

export interface Attachment {
  name: string;
  type: string;
  data: string;
}

export interface LeaveEntry {
  id: string;
  userId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  status: LeaveStatus;
  isHalfDay?: boolean;
  hours?: number;
  note?: string;
  resolutionNote?: string;
  isRead?: boolean;
  attachments?: Attachment[];
}

export interface DeptEvent {
  id: string;
  title: string;
  description?: string;
  type: 'WORKSHOP' | 'TRAINING' | 'VISIT' | 'SPECIAL_PROD';
  startDate: string;
  endDate: string;
  color: string;
  attachments?: Attachment[];
}

export interface UserStats {
  usedVacation: number;
  remainingVacation: number;
  sickDays: number;
  remoteDays: number;
  tripDays: number;
  paidPermitDays: number;
}
