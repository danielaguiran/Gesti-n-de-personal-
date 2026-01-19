
import React from 'react';
import { MONTHS, DAYS_SHORT, LEAVE_TYPE_CONFIG } from '../constants';
import { LeaveEntry, User, LeaveType, LeaveStatus } from '../types';

interface CalendarGridProps {
  year: number;
  entries: LeaveEntry[];
  users: User[];
  holidays: string[];
  onEditEntry: (entry: LeaveEntry) => void;
}

const CalendarGrid: React.FC<CalendarGridProps> = ({ year, entries, users, holidays, onEditEntry }) => {
  const getDaysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month: number, year: number) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; 
  };

  const isDateInRange = (dateStr: string, startStr: string, endStr: string) => {
    const d = new Date(dateStr).setHours(0,0,0,0);
    const s = new Date(startStr).setHours(0,0,0,0);
    const e = new Date(endStr).setHours(0,0,0,0);
    return d >= s && d <= e;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
      {MONTHS.map((monthName, monthIndex) => {
        const daysInMonth = getDaysInMonth(monthIndex, year);
        const firstDay = getFirstDayOfMonth(monthIndex, year);
        const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
        const leadingEmptyDays = Array.from({ length: firstDay }, (_, i) => i);

        return (
          <div key={monthName} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 overflow-x-auto scrollbar-none">
            <div className="min-w-[240px]">
              <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center justify-between border-b border-gray-50 pb-2">
                {monthName}
                <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded-full text-gray-500 uppercase tracking-widest">{year}</span>
              </h3>
              
              <div className="grid grid-cols-7 mb-2">
                {DAYS_SHORT.map((day, idx) => (
                  <div key={day} className={`text-[9px] font-bold text-center uppercase ${idx >= 5 ? 'text-rose-400' : 'text-gray-400'}`}>{day}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {leadingEmptyDays.map(i => <div key={`empty-${i}`} className="h-8"></div>)}
                {daysArray.map(day => {
                  const dateStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const date = new Date(dateStr);
                  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                  const isHoliday = holidays.includes(dateStr);
                  const isWorkDay = !isWeekend && !isHoliday;

                  const dayEntries = entries.filter(e => isDateInRange(dateStr, e.startDate, e.endDate));
                  const mainEntry = dayEntries[0];
                  
                  const isAlwaysVisible = mainEntry && (mainEntry.type === LeaveType.SICK_LEAVE || mainEntry.type === LeaveType.TRIP);
                  const shouldShowEntry = mainEntry && (isAlwaysVisible || isWorkDay);
                  
                  let bgColor = 'bg-white';
                  let borderColor = 'border-gray-50';
                  let ringColor = '';

                  if (shouldShowEntry) {
                    if (mainEntry.status === LeaveStatus.APPROVED) {
                      bgColor = LEAVE_TYPE_CONFIG[mainEntry.type].color;
                      borderColor = 'border-transparent';
                    } else if (mainEntry.status === LeaveStatus.PENDING) {
                      bgColor = 'bg-amber-400';
                      borderColor = 'border-amber-500';
                      ringColor = 'ring-2 ring-amber-100 ring-inset';
                    } else {
                      bgColor = 'bg-rose-500';
                      borderColor = 'border-rose-600';
                    }
                  }

                  return (
                    <div 
                      key={day} 
                      className={`h-8 relative flex items-center justify-center rounded-lg text-xs transition-all group ${mainEntry ? 'cursor-pointer hover:scale-105 z-10' : 'hover:bg-blue-50/50'} ${isWeekend ? 'bg-gray-50/50' : 'bg-white border shadow-sm'} ${isHoliday ? 'bg-amber-50 border-amber-200' : borderColor} ${ringColor}`}
                      onClick={() => mainEntry && onEditEntry(mainEntry)}
                    >
                      <span className={`relative z-10 font-bold ${shouldShowEntry ? 'text-white' : isHoliday ? 'text-amber-700' : isWeekend ? 'text-rose-300' : 'text-gray-700'}`}>{day}</span>
                      {shouldShowEntry && <div className={`absolute inset-0 rounded-lg ${bgColor} opacity-90 shadow-sm`}></div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CalendarGrid;
