
import React, { useMemo, useEffect, useRef } from 'react';
import { MONTHS, LEAVE_TYPE_CONFIG } from '../constants';
import { LeaveEntry, User, LeaveType, DeptEvent, LeaveStatus } from '../types';
import Avatar from './Avatar';

interface TeamTimelineProps {
  year: number;
  entries: LeaveEntry[];
  deptEvents?: DeptEvent[];
  users: User[];
  holidays: string[];
  onEditEntry: (entry: LeaveEntry) => void;
  onEditEvent?: (event: DeptEvent) => void;
}

const TeamTimeline: React.FC<TeamTimelineProps> = ({ year, entries, deptEvents = [], users, holidays, onEditEntry, onEditEvent }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const todayRef = useRef<HTMLTableHeaderCellElement>(null);
  const memberHeaderRef = useRef<HTMLTableHeaderCellElement>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const currentYear = new Date().getFullYear();

  const allDaysOfYear = useMemo(() => {
    const days = [];
    for (let m = 0; m < 12; m++) {
      const daysInMonth = new Date(year, m + 1, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        days.push({ month: m, day: d, dateStr });
      }
    }
    return days;
  }, [year]);

  const monthSpans = useMemo(() => {
    return MONTHS.map((name, idx) => ({ name, count: new Date(year, idx + 1, 0).getDate() }));
  }, [year]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (year === currentYear && todayRef.current && containerRef.current && memberHeaderRef.current) {
        const offset = todayRef.current.offsetLeft - memberHeaderRef.current.clientWidth;
        containerRef.current.scrollTo({ left: offset, behavior: 'auto' });
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [year, currentYear]);

  const getEntryForUserDate = (userId: string, dateStr: string) => {
    const d = new Date(dateStr).setHours(0,0,0,0);
    return entries.find(e => {
      if (e.userId !== userId) return false;
      const s = new Date(e.startDate).setHours(0,0,0,0);
      const en = new Date(e.endDate).setHours(0,0,0,0);
      return d >= s && d <= en;
    });
  };

  const getDeptEventForDate = (dateStr: string) => {
    const d = new Date(dateStr).setHours(0,0,0,0);
    return deptEvents.find(e => {
      const s = new Date(e.startDate).setHours(0,0,0,0);
      const en = new Date(e.endDate).setHours(0,0,0,0);
      return d >= s && d <= en;
    });
  };

  const getTypeLabel = (entry: LeaveEntry) => {
    if (entry.hours) return `${entry.hours}h`;
    switch(entry.type) {
      case LeaveType.VACATION: return 'V';
      case LeaveType.REMOTE: return 'T';
      case LeaveType.PAID_PERMIT: return 'P';
      case LeaveType.SICK_LEAVE: return 'B';
      case LeaveType.TRIP: return 'VJ';
      default: return '';
    }
  };

  const getEventIcon = (type: string) => {
    switch(type) {
      case 'WORKSHOP': return <i className="fas fa-chalkboard-teacher"></i>;
      case 'TRAINING': return <i className="fas fa-graduation-cap"></i>;
      case 'VISIT': return <i className="fas fa-map-marker-alt"></i>;
      case 'SPECIAL_PROD': return <i className="fas fa-cogs"></i>;
      default: return <i className="fas fa-star"></i>;
    }
  };

  return (
    <div className="h-full flex flex-col bg-white overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
      <div ref={containerRef} className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent overscroll-contain relative">
        <table className="border-collapse table-fixed w-max text-[9px]">
          <thead className="sticky top-0 z-20 bg-white">
            <tr className="bg-gray-100 border-b border-gray-200">
              <th ref={memberHeaderRef} className="sticky left-0 z-40 bg-gray-100 w-48 sm:w-56 lg:w-64 p-3 text-left font-bold border-r border-gray-300 shadow-[2px_0_5px_rgba(0,0,0,0.05)] text-[#00549F]">Información del Equipo</th>
              {monthSpans.map((m, i) => (
                <th key={i} colSpan={m.count} className="p-1 border-r border-gray-300 text-center uppercase tracking-tighter text-[8px] font-black text-[#00549F] bg-blue-50/50">{m.name}</th>
              ))}
            </tr>
            <tr className="bg-white border-b border-gray-200">
              <th className="sticky left-0 z-40 bg-white border-r border-gray-300 shadow-[2px_0_5px_rgba(0,0,0,0.05)]"></th>
              {allDaysOfYear.map((d, i) => {
                const isToday = d.dateStr === todayStr;
                const date = new Date(d.dateStr);
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                const isHoliday = holidays.includes(d.dateStr);
                return (
                  <th key={i} ref={isToday ? todayRef : null} className={`w-7 h-8 lg:w-8 lg:h-9 text-center border-r border-gray-100 font-bold ${isToday ? 'bg-blue-600 text-white z-10' : isHoliday ? 'bg-amber-100 text-amber-700' : isWeekend ? 'bg-rose-50 text-rose-400' : 'text-gray-400'}`}>{d.day}</th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {/* FILA DE HITOS DEL DEPARTAMENTO */}
            <tr className="border-b-2 border-gray-200 bg-blue-50/30">
              <td className="sticky left-0 z-10 bg-blue-50/80 backdrop-blur-sm p-3 border-r border-gray-300 flex items-center gap-3 w-48 sm:w-56 lg:w-64 shadow-[2px_0_5px_rgba(0,0,0,0.05)]">
                <div className="w-8 h-8 rounded-full bg-[#00549F] flex items-center justify-center text-white text-[10px]">
                  <i className="fas fa-star"></i>
                </div>
                <div className="flex flex-col min-w-0">
                  <p className="font-black text-[#00549F] leading-tight text-[10px] lg:text-[11px] uppercase tracking-wider">HITOS DPTO.</p>
                  <p className="text-[7px] text-blue-400 font-bold uppercase tracking-widest mt-0.5 truncate">Eventos Clave</p>
                </div>
              </td>
              {allDaysOfYear.map((d, i) => {
                const event = getDeptEventForDate(d.dateStr);
                const isStart = event && event.startDate === d.dateStr;
                const isEnd = event && event.endDate === d.dateStr;
                
                return (
                  <td key={i} onClick={() => event && onEditEvent?.(event)} className={`w-7 h-8 lg:w-8 lg:h-9 border-r border-gray-100 text-center relative ${event ? 'group cursor-pointer' : ''}`}>
                    {event && (
                      <>
                        <div className={`absolute inset-y-1 left-0 right-0 ${event.color} opacity-80 shadow-sm ${isStart ? 'rounded-l-md ml-1' : ''} ${isEnd ? 'rounded-r-md mr-1' : ''} group-hover:opacity-100 transition-opacity`}></div>
                        
                        {/* Tooltip flotante */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 hidden group-hover:flex z-[100] bg-gray-900/95 backdrop-blur-md text-white p-3 rounded-xl shadow-2xl flex-col items-center min-w-[140px] border border-white/10 animate-in fade-in zoom-in-95 duration-150 pointer-events-none">
                          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center mb-2 text-blue-300 text-sm">
                            {getEventIcon(event.type)}
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-tight text-center leading-tight mb-1">
                            {event.title}
                          </span>
                          <span className="text-[7px] text-blue-300 uppercase font-bold mb-1 opacity-70">Haz clic para ver detalles</span>
                          <div className="flex items-center gap-2 mt-1 pt-1 border-t border-white/10 w-full justify-center">
                            <span className="text-[8px] font-bold text-gray-400">
                              {new Date(event.startDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                            </span>
                            <i className="fas fa-long-arrow-alt-right text-[8px] text-gray-600"></i>
                            <span className="text-[8px] font-bold text-gray-400">
                              {new Date(event.endDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                            </span>
                          </div>
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-gray-900/95"></div>
                        </div>
                      </>
                    )}
                  </td>
                );
              })}
            </tr>

            {/* FILAS DE MIEMBROS DEL EQUIPO */}
            {users.map((user) => (
              <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 group">
                <td className="sticky left-0 z-10 bg-white p-3 border-r border-gray-300 flex items-center gap-3 w-48 sm:w-56 lg:w-64 group-hover:bg-blue-50 transition-colors shadow-[2px_0_5px_rgba(0,0,0,0.05)]">
                  <Avatar name={user.name} id={user.id} size="sm" />
                  <div className="flex flex-col min-w-0">
                    <p className="font-black text-gray-800 leading-tight text-[10px] lg:text-[11px] truncate">{user.name}</p>
                    <p className="text-[8px] lg:text-[9px] text-blue-600 font-bold uppercase tracking-tighter mt-0.5 truncate">{user.role}</p>
                  </div>
                </td>
                {allDaysOfYear.map((d, i) => {
                  const entry = getEntryForUserDate(user.id, d.dateStr);
                  const date = new Date(d.dateStr);
                  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                  const isHoliday = holidays.includes(d.dateStr);
                  const isWorkDay = !isWeekend && !isHoliday;
                  const shouldShow = entry && (entry.type === LeaveType.TRIP || entry.type === LeaveType.SICK_LEAVE || isWorkDay);
                  
                  let bgColor = 'bg-transparent';
                  if (shouldShow) {
                    if (entry.status === LeaveStatus.APPROVED) {
                      bgColor = 'bg-emerald-500';
                    } else if (entry.status === LeaveStatus.PENDING) {
                      bgColor = 'bg-amber-400';
                    } else {
                      bgColor = 'bg-rose-500';
                    }
                    if (![LeaveType.VACATION, LeaveType.PAID_PERMIT].includes(entry.type)) {
                       bgColor = LEAVE_TYPE_CONFIG[entry.type].color;
                    }
                  }

                  return (
                    <td key={i} onClick={() => entry && onEditEntry(entry)} className={`w-7 h-8 lg:w-8 lg:h-9 border-r border-gray-100 text-center relative ${entry ? 'cursor-pointer hover:brightness-95' : ''}`}>
                      {shouldShow && <div className={`absolute inset-1 flex items-center justify-center font-bold text-[7px] text-white shadow-sm ${bgColor} rounded-sm`}>{getTypeLabel(entry)}</div>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamTimeline;
