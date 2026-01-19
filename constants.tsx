
import React from 'react';
import { LeaveType, User, UserRole } from './types';

export const LEAVE_TYPE_CONFIG = {
  [LeaveType.VACATION]: {
    label: 'Vacaciones',
    color: 'bg-emerald-500',
    lightColor: 'bg-emerald-100',
    textColor: 'text-emerald-700',
    icon: <i className="fas fa-umbrella-beach"></i>,
  },
  [LeaveType.SICK_LEAVE]: {
    label: 'Baja Médica',
    color: 'bg-rose-500',
    lightColor: 'bg-rose-100',
    textColor: 'text-rose-700',
    icon: <i className="fas fa-medkit"></i>,
  },
  [LeaveType.PAID_PERMIT]: {
    label: 'Permiso Retribuido',
    color: 'bg-purple-500',
    lightColor: 'bg-purple-100',
    textColor: 'text-purple-700',
    icon: <i className="fas fa-hand-holding-heart"></i>,
  },
  [LeaveType.TRIP]: {
    label: 'Viaje',
    color: 'bg-indigo-500',
    lightColor: 'bg-indigo-100',
    textColor: 'text-indigo-700',
    icon: <i className="fas fa-plane"></i>,
  },
  [LeaveType.REMOTE]: {
    label: 'Teletrabajo',
    color: 'bg-sky-500',
    lightColor: 'bg-sky-100',
    textColor: 'text-sky-700',
    icon: <i className="fas fa-laptop-house"></i>,
  },
  [LeaveType.FLEXIBILITY]: {
    label: 'Flexibilidad',
    color: 'bg-orange-500',
    lightColor: 'bg-orange-100',
    textColor: 'text-orange-700',
    icon: <i className="fas fa-clock"></i>,
  },
  [LeaveType.DEPT_EVENT]: {
    label: 'Evento Dpto.',
    color: 'bg-yellow-500',
    lightColor: 'bg-yellow-100',
    textColor: 'text-yellow-700',
    icon: <i className="fas fa-star"></i>,
  }
};

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export const DAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const INITIAL_USERS: User[] = [
  { id: '4', name: 'Daniel Aguirán', role: 'Head of Process Department', avatar: 'https://i.pravatar.cc/150?u=danielaguiran', initialVacationDays: 25, systemRole: UserRole.ADMIN, password: 'daniel' },
  { id: '1', name: 'Sergio García', role: 'Product Manager', avatar: 'https://i.pravatar.cc/150?u=sergiog', initialVacationDays: 25, systemRole: UserRole.MEMBER, password: 'sergio' },
  { id: '2', name: 'Ana Colás', role: 'Product Manager', avatar: 'https://i.pravatar.cc/150?u=anacolas', initialVacationDays: 24, systemRole: UserRole.MEMBER, password: 'ana' },
  { id: '3', name: 'Gabriel Soteras', role: 'MCO Coordinator', avatar: 'https://i.pravatar.cc/150?u=gabriels', initialVacationDays: 26, systemRole: UserRole.MEMBER, password: 'gabriel' },
  { id: '5', name: 'Víctor López', role: 'Production Support', avatar: 'https://i.pravatar.cc/150?u=victorlopez', initialVacationDays: 25, systemRole: UserRole.MEMBER, password: 'victor' },
  { id: '6', name: 'Claudia López', role: 'Process Support', avatar: 'https://i.pravatar.cc/150?u=claudialopez', initialVacationDays: 24, systemRole: UserRole.MEMBER, password: 'claudia' },
  { id: '7', name: 'Daniel Bailo', role: 'Production Support', avatar: 'https://i.pravatar.cc/150?u=danielbailo', initialVacationDays: 25, systemRole: UserRole.MEMBER, password: 'daniel' },
  { id: '8', name: 'Víctor Méndez', role: 'SPS Coordintaror', avatar: 'https://i.pravatar.cc/150?u=victormendez', initialVacationDays: 25, systemRole: UserRole.MEMBER, password: 'victor' },
  { id: '9', name: 'Fernando Navascuez', role: 'IT Service', avatar: 'https://i.pravatar.cc/150?u=fernandon', initialVacationDays: 25, systemRole: UserRole.MEMBER, password: 'fernando' },
  { id: '10', name: 'Asier Sardón', role: 'IT Service', avatar: 'https://i.pravatar.cc/150?u=asiersardon', initialVacationDays: 26, systemRole: UserRole.MEMBER, password: 'asier' }
];
