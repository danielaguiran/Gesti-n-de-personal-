
import React from 'react';
import { UserStats, User } from '../types';

interface StatsPanelProps {
  stats: UserStats & { bonusDays: number };
  user: User;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ stats, user }) => {
  const totalBase = user.initialVacationDays + stats.bonusDays;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6">
      {/* Tarjeta de Vacaciones - Ocupa 2 columnas en móvil */}
      <div className="col-span-2 bg-white p-4 lg:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between overflow-hidden relative group">
        <div className="absolute -right-4 -top-4 w-16 h-16 lg:w-24 lg:h-24 bg-emerald-50 rounded-full opacity-50"></div>
        <div>
          <p className="text-gray-500 text-[10px] lg:text-sm font-medium mb-1 uppercase tracking-wider">Vacaciones</p>
          <div className="flex items-baseline gap-1">
             <p className="text-2xl lg:text-3xl font-bold text-emerald-600">{stats.remainingVacation.toFixed(2)}</p>
             <span className="text-[10px] lg:text-sm font-semibold text-emerald-400 uppercase">días libres</span>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-[8px] lg:text-[10px] text-gray-500 font-bold uppercase tracking-tight bg-gray-50 p-2 rounded-lg">
          <div className="flex flex-col">
            <span className="text-gray-400">Base Anual</span>
            <span className="text-gray-800">{user.initialVacationDays}</span>
          </div>
          {stats.bonusDays > 0 && (
            <div className="flex flex-col">
              <span className="text-indigo-400">Bonus Viajes</span>
              <span className="text-indigo-600">+{stats.bonusDays.toFixed(2)}</span>
            </div>
          )}
          <div className="flex flex-col border-t border-gray-100 pt-1">
            <span className="text-emerald-400">Total</span>
            <span className="text-emerald-600">{totalBase.toFixed(2)}</span>
          </div>
          <div className="flex flex-col border-t border-gray-100 pt-1">
            <span className="text-rose-300">Gastado</span>
            <span className="text-rose-400">-{stats.usedVacation.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Tarjetas pequeñas */}
      {[
        { label: 'Teletrabajo', val: stats.remoteDays, color: 'sky' },
        { label: 'Bajas', val: stats.sickDays, color: 'rose' },
      ].map(item => (
        <div key={item.label} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between overflow-hidden relative">
          <div className={`absolute -right-4 -top-4 w-16 h-16 bg-${item.color}-50 rounded-full opacity-50`}></div>
          <p className="text-gray-500 text-[10px] lg:text-sm font-medium mb-1 uppercase tracking-wider truncate">{item.label}</p>
          <p className={`text-2xl font-bold text-${item.color}-600`}>{item.val}</p>
        </div>
      ))}
    </div>
  );
};

export default StatsPanel;
