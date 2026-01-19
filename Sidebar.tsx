
import React, { useState } from 'react';
import { User } from '../types';
import Avatar from './Avatar';

interface SidebarProps {
  users: User[];
  currentUser: User;
  holidays: string[];
  sessionUser: User;
  onLogout: () => void;
  onSelectUser: (user: User) => void;
  onEditUser?: (user: User) => void;
  onSetGlobalVacation?: (days: number) => void;
  onToggleHoliday: (date: string) => void;
  readOnly?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  users, 
  currentUser, 
  holidays, 
  sessionUser, 
  onLogout, 
  onSelectUser, 
  onEditUser, 
  onSetGlobalVacation, 
  onToggleHoliday, 
  readOnly 
}) => {
  const [showGlobalInput, setShowGlobalInput] = useState(false);
  const [showHolidayAdd, setShowHolidayAdd] = useState(false);
  const [globalValue, setGlobalValue] = useState("25");
  const [newHoliday, setNewHoliday] = useState("");

  const handleApplyGlobal = () => {
    const days = parseInt(globalValue);
    if (!isNaN(days)) {
      onSetGlobalVacation?.(days);
      setShowGlobalInput(false);
    }
  };

  const handleAddHoliday = () => {
    if (newHoliday) {
      onToggleHoliday(newHoliday);
      setNewHoliday("");
    }
  };

  return (
    <aside className="w-72 bg-white border-r border-gray-200 flex flex-col shadow-lg z-40 h-full">
      <div className="flex-none p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={sessionUser.name} id={sessionUser.id} size="sm" />
          <div className="min-w-0 leading-tight">
            <p className="text-[11px] font-black text-gray-800 truncate">{sessionUser.name}</p>
            <p className={`text-[8px] font-black uppercase tracking-widest ${sessionUser.systemRole === 'ADMIN' ? 'text-[#E30613]' : 'text-emerald-500'}`}>
              {sessionUser.systemRole}
            </p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          title="Cerrar Sesión"
        >
          <i className="fas fa-sign-out-alt text-xs"></i>
        </button>
      </div>

      <div className="flex-none p-6 border-b border-gray-100 bg-[#00549F] text-white">
        <div className="flex items-center gap-3 mb-1">
          <h2 className="text-lg font-bold tracking-tight text-white leading-tight">Equipo <span className="text-red-400">Procesos</span></h2>
        </div>
        <p className="text-blue-200 text-[9px] uppercase tracking-widest font-bold opacity-80">Gestión de Disponibilidad</p>
      </div>
      
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
        <div className="py-6">
          <div className="px-4 mb-8">
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Miembros</h3>
              <span className="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded-full font-bold">{users.length}</span>
            </div>
            <div className="space-y-1">
              {users.map(user => {
                const canEditThisUser = onEditUser && (!readOnly || user.id === sessionUser.id);
                
                return (
                  <div 
                    key={user.id}
                    className={`group flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer ${
                      currentUser.id === user.id 
                        ? 'bg-blue-50 text-[#00549F] ring-1 ring-blue-100 shadow-sm' 
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                    onClick={() => onSelectUser(user)}
                  >
                    <Avatar name={user.name} id={user.id} size="sm" />
                    <div className="text-left flex-1 min-w-0">
                      <p className="font-bold text-xs truncate">{user.name}</p>
                      <p className="text-[10px] text-gray-400 truncate tracking-tight">{user.role}</p>
                    </div>
                    {canEditThisUser && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onEditUser(user); }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-[#00549F] transition-all hover:bg-white rounded-lg shadow-sm"
                        title="Editar Perfil"
                      >
                        <i className="fas fa-user-edit text-xs"></i>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-4 mb-8">
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Festivos</h3>
              {!readOnly && (
                <button onClick={() => setShowHolidayAdd(!showHolidayAdd)} className="text-[#00549F] hover:bg-blue-50 p-1 rounded transition-colors">
                  <i className={`fas ${showHolidayAdd ? 'fa-times' : 'fa-plus'} text-[10px]`}></i>
                </button>
              )}
            </div>

            {showHolidayAdd && (
              <div className="p-3 bg-amber-50 rounded-xl mb-4 border border-amber-100 flex gap-2">
                <input 
                  type="date" 
                  value={newHoliday}
                  onChange={(e) => setNewHoliday(e.target.value)}
                  className="flex-1 text-[10px] p-1 border rounded outline-none"
                />
                <button onClick={handleAddHoliday} className="bg-amber-500 text-white p-1 px-2 rounded text-[10px]">OK</button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 px-2">
              {holidays.sort().map(h => (
                <div key={h} className="group relative bg-amber-100 text-amber-800 text-[10px] font-bold py-1.5 px-2 rounded-lg flex items-center justify-between">
                  <span>{new Date(h).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}</span>
                  {!readOnly && (
                    <button onClick={() => onToggleHoliday(h)} className="opacity-0 group-hover:opacity-100 text-amber-600 hover:text-red-500">
                      <i className="fas fa-times-circle"></i>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {!readOnly && (
            <div className="px-4 mb-6">
              <div className={`p-4 rounded-2xl shadow-sm border transition-all ${showGlobalInput ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <div className={`flex items-center justify-between mb-3 ${showGlobalInput ? 'text-white' : 'text-gray-800'}`}>
                  <span className="text-[10px] font-bold uppercase tracking-widest">Admin Panel</span>
                  <button 
                    onClick={() => setShowGlobalInput(!showGlobalInput)} 
                    className={`text-[9px] px-2 py-0.5 rounded font-bold transition-all ${showGlobalInput ? 'bg-[#E30613] text-white hover:bg-red-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                  >
                    {showGlobalInput ? 'Cerrar' : 'Ajuste Días'}
                  </button>
                </div>

                {showGlobalInput && (
                  <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="text-[9px] text-gray-400 font-medium leading-tight mb-2">
                      Ajuste masivo de vacaciones anuales base para todo el equipo.
                    </p>
                    <input 
                      type="number" 
                      value={globalValue}
                      onChange={(e) => setGlobalValue(e.target.value)}
                      className="w-full text-sm bg-gray-700 border-none rounded-xl px-3 py-1.5 outline-none font-bold text-white placeholder-gray-500 focus:ring-2 focus:ring-[#E30613]"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleApplyGlobal} className="flex-1 bg-[#E30613] text-white py-2 rounded-lg text-[10px] font-bold shadow-md hover:bg-red-700 transition-colors uppercase tracking-widest">Aplicar</button>
                      <button onClick={() => setShowGlobalInput(false)} className="bg-gray-700 text-gray-300 p-2 rounded-lg text-[10px] hover:bg-gray-600 transition-colors"><i className="fas fa-times"></i></button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-none p-4 text-center border-t border-gray-50">
        <p className="text-[8px] text-gray-300 font-bold uppercase tracking-[0.1em]">Engineered for Performance</p>
      </div>
    </aside>
  );
};

export default Sidebar;
