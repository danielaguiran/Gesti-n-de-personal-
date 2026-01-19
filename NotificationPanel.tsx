
import React from 'react';
import { LeaveEntry, LeaveStatus } from '../types';
import { LEAVE_TYPE_CONFIG } from '../constants';

interface NotificationPanelProps {
  notifications: LeaveEntry[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onViewEntry: (entry: LeaveEntry) => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ notifications, onClose, onMarkRead, onViewEntry }) => {
  return (
    <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-[60] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <i className="fas fa-bell text-[#00549F] text-xs"></i>
          <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest">Avisos de Gestión</h3>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1"><i className="fas fa-times text-xs"></i></button>
      </div>
      
      <div className="max-h-[320px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-check-double"></i>
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">Estás al día.<br/>No hay avisos nuevos.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {notifications.map(notif => (
              <div 
                key={notif.id} 
                className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer group relative`}
                onClick={() => {
                   onMarkRead(notif.id);
                   onViewEntry(notif);
                }}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${notif.status === LeaveStatus.APPROVED ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                    <i className={`fas ${notif.status === LeaveStatus.APPROVED ? 'fa-check' : 'fa-times'}`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-[10px] font-black text-gray-800 uppercase">
                        {LEAVE_TYPE_CONFIG[notif.type].label}
                      </p>
                      <span className={`text-[7px] font-black px-1.5 py-0.5 rounded uppercase ${notif.status === LeaveStatus.APPROVED ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {notif.status === LeaveStatus.APPROVED ? 'OK' : 'DENIED'}
                      </span>
                    </div>
                    <p className="text-[9px] text-gray-500 leading-tight mb-2 font-medium">
                      Del {new Date(notif.startDate).toLocaleDateString()} al {new Date(notif.endDate).toLocaleDateString()}
                    </p>
                    {notif.resolutionNote && (
                      <div className="bg-gray-50 p-2 rounded-lg border border-gray-100 text-[9px] italic text-gray-400 leading-snug">
                        "{notif.resolutionNote}"
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {notifications.length > 0 && (
        <div className="p-3 bg-white text-center border-t border-gray-100">
          <button 
            onClick={() => notifications.forEach(n => onMarkRead(n.id))}
            className="text-[9px] font-black text-[#00549F] uppercase tracking-widest hover:text-blue-700 transition-colors"
          >
            Marcar todas como leídas
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
