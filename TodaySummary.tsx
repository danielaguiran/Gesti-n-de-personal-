
import React from 'react';
import { User, LeaveEntry, LeaveType, DeptEvent, LeaveStatus } from '../types';
import { LEAVE_TYPE_CONFIG } from '../constants';
import WeeklySummary from './WeeklySummary';
import Avatar from './Avatar';

interface TodaySummaryProps {
  users: User[];
  entries: LeaveEntry[];
  deptEvents?: DeptEvent[];
  holidays?: string[];
  isAdmin?: boolean;
  onEditEntry?: (entry: LeaveEntry) => void;
}

const TodaySummary: React.FC<TodaySummaryProps> = ({ users, entries, deptEvents = [], holidays = [], isAdmin, onEditEntry }) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const t = new Date(todayStr).getTime();
  
  const todayEntries = entries.filter(e => {
    const s = new Date(e.startDate).setHours(0,0,0,0);
    const en = new Date(e.endDate).setHours(23,59,59,999);
    return t >= s && t <= en && e.status === LeaveStatus.APPROVED;
  });

  const pendingRequests = entries.filter(e => e.status === LeaveStatus.PENDING && e.type === LeaveType.VACATION);

  // Lógica de Hitos (Agenda Dpto)
  const currentEvents = deptEvents.filter(event => {
    const start = new Date(event.startDate).setHours(0,0,0,0);
    const end = new Date(event.endDate).setHours(23,59,59,999);
    return t >= start && t <= end;
  });

  const nextEvents = deptEvents
    .filter(event => new Date(event.startDate).getTime() > t)
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 3);

  const getEventIcon = (type: DeptEvent['type']) => {
    switch(type) {
      case 'WORKSHOP': return <i className="fas fa-chalkboard-teacher"></i>;
      case 'TRAINING': return <i className="fas fa-graduation-cap"></i>;
      case 'VISIT': return <i className="fas fa-map-marker-alt"></i>;
      case 'SPECIAL_PROD': return <i className="fas fa-cogs"></i>;
      default: return <i className="fas fa-calendar-star"></i>;
    }
  };

  const getStatusGroups = () => {
    const groups: Record<string, { user: User; entry: LeaveEntry }[]> = {};
    todayEntries.forEach(entry => {
      const user = users.find(u => u.id === entry.userId);
      if (user) {
        if (!groups[entry.type]) groups[entry.type] = [];
        groups[entry.type].push({ user, entry });
      }
    });
    return groups;
  };

  const statusGroups = getStatusGroups();
  const activeTypes = Object.keys(statusGroups) as LeaveType[];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white border border-gray-200 p-4 lg:p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-50 pb-2 mb-3">
            <h4 className="text-gray-800 font-black text-[10px] lg:text-xs uppercase tracking-widest flex items-center gap-2">
              <i className="fas fa-calendar-day text-[#00549F]"></i> Estado del Equipo (Hoy)
            </h4>
          </div>

          {todayEntries.length === 0 ? (
            <div className="flex items-center gap-3 py-2">
              <div className="bg-emerald-100 text-emerald-600 w-8 h-8 rounded-full flex items-center justify-center shadow-inner"><i className="fas fa-check text-xs"></i></div>
              <p className="text-emerald-700 text-[10px] font-bold uppercase tracking-tight">Todo el personal disponible</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-8">
              {activeTypes.map(type => (
                <div key={type} className="flex flex-col gap-2">
                  <span className={`text-[8px] font-black uppercase tracking-wider ${LEAVE_TYPE_CONFIG[type].textColor}`}>
                    {LEAVE_TYPE_CONFIG[type].label}
                  </span>
                  <div className="flex -space-x-2">
                    {statusGroups[type].map(({ user, entry }) => (
                      <div key={user.id} className="relative group cursor-pointer" onClick={() => onEditEntry?.(entry)}>
                        <Avatar 
                          name={user.name} 
                          id={user.id} 
                          size="md" 
                        />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-[8px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                          {user.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {isAdmin && pendingRequests.length > 0 && (
          <div className="bg-amber-50 border border-amber-100 p-4 lg:p-5 rounded-2xl shadow-sm">
            <h4 className="text-amber-800 font-black text-[10px] lg:text-xs uppercase tracking-widest mb-3 border-b border-amber-200 pb-2 flex items-center gap-2">
              <i className="fas fa-exclamation-circle text-amber-500"></i> Vacaciones por Aprobar
            </h4>
            <div className="flex flex-wrap gap-3">
              {pendingRequests.map(entry => {
                const user = users.find(u => u.id === entry.userId);
                return user ? (
                  <button 
                    key={entry.id}
                    onClick={() => onEditEntry?.(entry)}
                    className="flex items-center gap-2 bg-white p-2 rounded-xl border border-amber-200 shadow-sm hover:bg-amber-100 transition-colors group"
                  >
                    <Avatar name={user.name} id={user.id} size="sm" />
                    <div className="text-left leading-tight">
                      <p className="text-[10px] font-black text-gray-800">{user.name}</p>
                      <p className="text-[8px] font-bold text-amber-600 uppercase">Solicita {new Date(entry.startDate).toLocaleDateString()}</p>
                    </div>
                  </button>
                ) : null;
              })}
            </div>
          </div>
        )}

        <WeeklySummary users={users} entries={entries} holidays={holidays} />
      </div>

      <div className="bg-white border border-gray-200 p-4 lg:p-5 rounded-2xl shadow-sm flex flex-col h-full overflow-hidden">
        <h4 className="text-[#00549F] font-black text-[10px] lg:text-xs uppercase tracking-widest mb-4 border-b border-gray-50 pb-2 flex items-center gap-2">
          <i className="fas fa-star text-red-500"></i> Agenda Dpto.
        </h4>
        
        <div className="space-y-6 overflow-y-auto">
          {/* HITOS ACTUALES */}
          <div className="space-y-2">
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest flex items-center justify-between">
              Actuales {currentEvents.length > 0 && <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>}
            </p>
            {currentEvents.length === 0 ? (
              <p className="text-[10px] text-gray-300 italic">No hay hitos hoy.</p>
            ) : (
              currentEvents.map(event => (
                <div key={event.id} className="bg-blue-50 border-l-4 border-[#00549F] p-3 rounded-r-xl shadow-sm">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-black text-[#00549F] leading-tight">{event.title}</span>
                    <span className="text-[14px] text-blue-300">{getEventIcon(event.type)}</span>
                  </div>
                  <p className="text-[8px] font-bold text-blue-400 uppercase">Hoy en curso</p>
                </div>
              ))
            )}
          </div>

          {/* PRÓXIMOS HITOS */}
          <div className="space-y-3">
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Siguientes</p>
            {nextEvents.length === 0 ? (
              <p className="text-[10px] text-gray-300 italic">No hay hitos programados.</p>
            ) : (
              <div className="space-y-2">
                {nextEvents.map(event => (
                  <div key={event.id} className="group flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs shadow-sm bg-gray-100 text-gray-400 group-hover:bg-white group-hover:text-[#00549F] transition-all`}>
                      {getEventIcon(event.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-gray-700 truncate">{event.title}</p>
                      <div className="flex items-center gap-1">
                        <i className="far fa-calendar-alt text-[8px] text-gray-400"></i>
                        <p className="text-[8px] font-black text-[#E30613] uppercase tracking-tighter">
                          {new Date(event.startDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {deptEvents.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40 py-10">
             <i className="fas fa-calendar-alt text-3xl mb-2 text-blue-200"></i>
             <p className="text-[10px] text-blue-800 italic font-medium">Sin hitos registrados.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TodaySummary;
