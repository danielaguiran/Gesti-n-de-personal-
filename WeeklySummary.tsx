
import React from 'react';
import { User, LeaveEntry, LeaveType } from '../types';
import { LEAVE_TYPE_CONFIG, DAYS_SHORT } from '../constants';

interface WeeklySummaryProps {
  users: User[];
  entries: LeaveEntry[];
  holidays: string[];
}

const WeeklySummary: React.FC<WeeklySummaryProps> = ({ users, entries, holidays }) => {
  const getWeekDates = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Ajustar a Lunes
    const monday = new Date(now.setDate(diff));
    
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  };

  const weekDates = getWeekDates();

  const getEntriesForDate = (date: Date) => {
    const dStr = date.toISOString().split('T')[0];
    const t = new Date(dStr).setHours(0,0,0,0);
    return entries.filter(e => {
      const s = new Date(e.startDate).setHours(0,0,0,0);
      const en = new Date(e.endDate).setHours(0,0,0,0);
      return t >= s && t <= en;
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-4 lg:p-5">
      <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-2">
        <h4 className="text-[#00549F] font-black text-[10px] lg:text-xs uppercase tracking-widest flex items-center gap-2">
          <i className="fas fa-layer-group"></i> Previsión Semanal
        </h4>
        <span className="text-[9px] text-gray-400 font-bold uppercase">Semana Actual</span>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDates.map((date, idx) => {
          const dateStr = date.toISOString().split('T')[0];
          const isToday = dateStr === new Date().toISOString().split('T')[0];
          const isHoliday = holidays.includes(dateStr);
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
          const dayEntries = getEntriesForDate(date);
          
          // Agrupar por tipo para el resumen
          const counts = dayEntries.reduce((acc, curr) => {
            acc[curr.type] = (acc[curr.type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);

          return (
            <div 
              key={idx} 
              className={`flex flex-col items-center p-2 rounded-xl border transition-all ${
                isToday ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-100' : 
                isHoliday ? 'bg-amber-50 border-amber-100' :
                isWeekend ? 'bg-gray-50 border-gray-100 opacity-60' : 'bg-white border-gray-100'
              }`}
            >
              <span className={`text-[8px] font-black uppercase mb-1 ${isWeekend ? 'text-gray-400' : 'text-gray-500'}`}>
                {DAYS_SHORT[idx]}
              </span>
              <span className={`text-xs font-black mb-2 ${isToday ? 'text-blue-600' : 'text-gray-800'}`}>
                {date.getDate()}
              </span>

              <div className="flex flex-wrap justify-center gap-1 min-h-[20px]">
                {Object.entries(counts).map(([type, count]) => (
                  <div 
                    key={type} 
                    title={`${LEAVE_TYPE_CONFIG[type as LeaveType].label}: ${count}`}
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black text-white shadow-sm ${LEAVE_TYPE_CONFIG[type as LeaveType].color}`}
                  >
                    {count}
                  </div>
                ))}
                {dayEntries.length === 0 && !isHoliday && !isWeekend && (
                  <div className="w-4 h-4 rounded-full bg-emerald-50 flex items-center justify-center">
                    <i className="fas fa-check text-[7px] text-emerald-400"></i>
                  </div>
                )}
                {isHoliday && (
                  <i className="fas fa-flag text-[8px] text-amber-400"></i>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklySummary;
