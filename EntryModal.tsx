
import React, { useState } from 'react';
import { User, LeaveType, UserRole, LeaveStatus } from '../types';
import { LEAVE_TYPE_CONFIG, MONTHS, DAYS_SHORT } from '../constants';
import Avatar from './Avatar';

interface EntryModalProps {
  users: User[];
  sessionUser: User;
  initialData: any | null;
  onClose: () => void;
  onSubmit: (data: any) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const EntryModal: React.FC<EntryModalProps> = ({ users, sessionUser, initialData, onClose, onSubmit, onApprove, onReject, onDelete }) => {
  const isAdmin = sessionUser.systemRole === UserRole.ADMIN;
  const [showReport, setShowReport] = useState(false);
  
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>(
    initialData?.userIds || (initialData?.userId ? [initialData.userId] : [sessionUser.id])
  );

  const [formData, setFormData] = useState({
    type: initialData?.type || LeaveType.VACATION,
    startDate: initialData?.startDate || new Date().toISOString().split('T')[0],
    endDate: initialData?.endDate || initialData?.startDate || new Date().toISOString().split('T')[0],
    isHalfDay: initialData?.isHalfDay || false,
    hours: initialData?.hours || 0,
    note: initialData?.note || '',
    resolutionNote: initialData?.resolutionNote || '',
    status: initialData?.status || LeaveStatus.PENDING
  });

  const [calendarMonth, setCalendarMonth] = useState(new Date(formData.startDate).getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date(formData.startDate).getFullYear());

  const currentStatus = formData.status;
  const isApproved = currentStatus === LeaveStatus.APPROVED;
  const isRejected = currentStatus === LeaveStatus.REJECTED;
  const isPending = currentStatus === LeaveStatus.PENDING;
  
  const isVacation = formData.type === LeaveType.VACATION;
  const isLockedForUser = (isApproved || isRejected) && !isAdmin && isVacation;

  const toggleUserSelection = (userId: string) => {
    if (!isAdmin || initialData?.id) return;
    setSelectedUserIds(prev => 
      prev.includes(userId) 
        ? (prev.length > 1 ? prev.filter(id => id !== userId) : prev) 
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUserIds.length === users.length) {
      // Si todos están seleccionados, volvemos a solo el usuario de sesión
      setSelectedUserIds([sessionUser.id]);
    } else {
      // Seleccionamos todos
      setSelectedUserIds(users.map(u => u.id));
    }
  };

  const calculateTotalDays = () => {
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return formData.isHalfDay ? 0.5 : diffDays;
  };

  const handleAdminDecision = (decision: 'approve' | 'reject') => {
    if (decision === 'reject' && !formData.resolutionNote.trim()) {
      alert("Atención: Debes introducir un motivo en la nota de resolución para poder denegar la solicitud.");
      return;
    }

    const finalStatus = decision === 'approve' ? LeaveStatus.APPROVED : LeaveStatus.REJECTED;
    const updatedData = { ...formData, userIds: selectedUserIds, status: finalStatus, id: initialData?.id };

    onSubmit(updatedData);
    onClose();
  };

  const handleDateClick = (dateStr: string) => {
    if (isLockedForUser) return;
    if (formData.startDate === formData.endDate) {
      if (new Date(dateStr) < new Date(formData.startDate)) {
        setFormData(prev => ({ ...prev, startDate: dateStr, endDate: dateStr }));
      } else {
        setFormData(prev => ({ ...prev, endDate: dateStr }));
      }
    } else {
      setFormData(prev => ({ ...prev, startDate: dateStr, endDate: dateStr }));
    }
  };

  const getDaysInMonth = (m: number, y: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDay = (m: number, y: number) => {
    const d = new Date(y, m, 1).getDay();
    return d === 0 ? 6 : d - 1;
  };

  const renderMiniCalendar = () => {
    const daysCount = getDaysInMonth(calendarMonth, calendarYear);
    const firstDay = getFirstDay(calendarMonth, calendarYear);
    const days = Array.from({ length: daysCount }, (_, i) => i + 1);
    const blanks = Array.from({ length: firstDay }, (_, i) => i);

    return (
      <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-inner no-print">
        <div className="flex justify-between items-center mb-2">
          <button type="button" onClick={() => { setCalendarMonth(prev => prev === 0 ? 11 : prev - 1); if(calendarMonth === 0) setCalendarYear(y => y-1); }} className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"><i className="fas fa-chevron-left text-[10px]"></i></button>
          <span className="text-[10px] font-black uppercase text-gray-600 tracking-tighter">{MONTHS[calendarMonth]} {calendarYear}</span>
          <button type="button" onClick={() => { setCalendarMonth(prev => prev === 11 ? 0 : prev + 1); if(calendarMonth === 11) setCalendarYear(y => y+1); }} className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"><i className="fas fa-chevron-right text-[10px]"></i></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {DAYS_SHORT.map(d => <div key={d} className="text-[7px] font-bold text-gray-300 uppercase">{d[0]}</div>)}
          {blanks.map(b => <div key={`b-${b}`} className="h-6"></div>)}
          {days.map(d => {
            const dStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const isSelected = dStr >= formData.startDate && dStr <= formData.endDate;
            return (
              <button key={d} type="button" onClick={() => handleDateClick(dStr)} disabled={isLockedForUser}
                className={`h-6 w-full rounded-md text-[9px] font-bold transition-all ${isSelected ? 'bg-[#00549F] text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}>
                {d}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const reportUser = users.find(u => u.id === (initialData?.userId || selectedUserIds[0]));
  const adminUser = users.find(u => u.systemRole === UserRole.ADMIN) || users[0];

  if (showReport) {
    return (
      <div className="fixed inset-0 z-[150] bg-white flex flex-col overflow-auto">
        <style>{`
          @media print {
            .no-print { display: none !important; }
            body { background: white !important; }
            .print-container { padding: 0 !important; margin: 0 !important; box-shadow: none !important; border: none !important; }
          }
          @page { size: A4 landscape; margin: 1cm; }
        `}</style>
        
        <div className="no-print bg-gray-800 p-4 flex justify-between items-center sticky top-0 shadow-xl">
          <button onClick={() => setShowReport(false)} className="text-white flex items-center gap-2 font-bold text-xs uppercase tracking-widest hover:text-blue-300 transition-colors">
            <i className="fas fa-arrow-left"></i> Volver a la solicitud
          </button>
          <div className="flex gap-4">
            <button onClick={() => window.print()} className="bg-[#00549F] text-white px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg">
              <i className="fas fa-print"></i> Imprimir Informe / Guardar PDF
            </button>
          </div>
        </div>

        <div className="print-container flex-1 bg-gray-100 p-12 flex items-center justify-center">
          <div id="report-content" className="bg-white w-[297mm] h-[210mm] border-[4px] border-black p-16 shadow-2xl flex flex-col justify-between relative overflow-hidden">
            <div>
              <div className="flex justify-between items-start mb-20">
                <div className="space-y-4">
                  <h1 className="text-4xl font-black border-b-[8px] border-black pb-2 inline-block uppercase tracking-tighter text-black">REGISTRO DE VACACIONES</h1>
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-3">
                    <span className="text-[#00549F] font-black text-4xl italic">SCHMITZ</span>
                    <span className="text-[#E30613] font-black text-4xl italic">CARGOBULL</span>
                    <i className="fas fa-elephant text-[#00549F] text-5xl"></i>
                  </div>
                  <p className="text-[10px] font-sans font-bold text-gray-500 mt-2 uppercase tracking-[0.3em]">The Trailer Company.</p>
                </div>
              </div>

              <div className="space-y-20 mt-12">
                <div className="flex items-end gap-8">
                  <span className="text-xl font-bold uppercase whitespace-nowrap mb-2">NOMBRE EMPLEADO :</span>
                  <div className="flex-1 border-b-[3px] border-black pb-2 text-4xl italic font-black px-4">{reportUser?.name}</div>
                </div>

                <div className="flex items-end gap-12 flex-wrap">
                  <div className="flex items-end gap-4">
                    <span className="text-lg font-bold uppercase mb-1">FECHA (dd-mm-aa) DESDE :</span>
                    <div className="w-64 border-b-[3px] border-black pb-1 text-3xl text-center font-bold tracking-widest">
                      {new Date(formData.startDate).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                  <div className="flex items-end gap-4">
                    <span className="text-lg font-bold uppercase mb-1">HASTA :</span>
                    <div className="w-64 border-b-[3px] border-black pb-1 text-3xl text-center font-bold tracking-widest">
                      {new Date(formData.endDate).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                  <div className="flex items-end gap-4">
                    <span className="text-lg font-bold uppercase mb-1">TOTAL :</span>
                    <div className="w-24 border-b-[3px] border-black pb-1 text-4xl text-center font-black">
                      {calculateTotalDays()}
                    </div>
                    <span className="text-lg font-bold uppercase mb-1">Días</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-32 mt-auto">
              <div className="space-y-10 relative">
                 <div className="absolute top-0 left-10 opacity-20 transform -rotate-6">
                    <i className="fas fa-signature text-8xl text-gray-400"></i>
                 </div>
                 <div className="h-40 border-b-2 border-black/10 flex items-center justify-center"></div>
                 <div className="text-xs font-bold uppercase space-y-3">
                    <p className="flex justify-between">Solicitado por : <span className="font-black italic normal-case">{reportUser?.name}</span></p>
                    <p className="flex justify-between">Fecha: <span className="font-bold">{new Date().toLocaleDateString('es-ES')}</span></p>
                 </div>
              </div>
              <div className="space-y-10 relative">
                 <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-30 pointer-events-none">
                    <div className="border-4 border-blue-900 rounded-lg p-4 rotate-12 flex flex-col items-center">
                       <span className="text-blue-900 font-black text-4xl tracking-widest uppercase">AUTORIZADO</span>
                       <span className="text-blue-800 text-[10px] font-bold">{new Date().toLocaleDateString('es-ES')}</span>
                    </div>
                 </div>
                 <div className="h-40 border-b-2 border-black/10 flex items-center justify-center"></div>
                 <div className="text-xs font-bold uppercase space-y-3">
                    <p className="flex justify-between">Autorizado : <span className="font-black italic normal-case text-blue-900">{adminUser?.name || 'Daniel Aguirán'}</span></p>
                    <p className="flex justify-between">Fecha: <span className="font-bold">{new Date().toLocaleDateString('es-ES')}</span></p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm no-print" onClick={onClose}></div>
      
      <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 no-print flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold text-gray-800">{initialData?.id ? 'Gestión de Registro' : 'Nuevo Registro'}</h2>
            <div className="flex items-center gap-2">
              <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${isApproved ? 'bg-emerald-100 text-emerald-700' : isRejected ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                {isApproved ? 'Aprobado' : isRejected ? 'Denegada' : 'Pendiente'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isApproved && isVacation && (
              <button 
                type="button" 
                onClick={() => setShowReport(true)} 
                className="bg-[#00549F] text-white px-4 py-2 rounded-xl text-[10px] font-black transition-all flex items-center gap-2 shadow-lg hover:bg-blue-800 active:scale-95"
              >
                <i className="fas fa-file-pdf"></i> GENERAR INFORME
              </button>
            )}
            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 transition-colors"><i className="fas fa-times text-xl"></i></button>
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit({ ...formData, userIds: selectedUserIds, id: initialData?.id }); }} className="p-6 space-y-5 overflow-y-auto no-print">
          
          {/* SECTOR DE ADMINISTRADOR: SELECCIÓN DE USUARIO */}
          {isAdmin && !initialData?.id && (
            <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-[10px] font-black text-[#00549F] uppercase tracking-widest mb-1">Personal Afectado:</label>
                <button 
                  type="button" 
                  onClick={handleSelectAll}
                  className={`text-[9px] font-black px-3 py-1 rounded-lg transition-all ${
                    selectedUserIds.length === users.length 
                      ? 'bg-rose-500 text-white shadow-lg' 
                      : 'bg-[#00549F] text-white shadow-md'
                  }`}
                >
                  {selectedUserIds.length === users.length ? 'DESMARCAR TODOS' : 'SELECCIONAR TODO EL EQUIPO'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-2 scrollbar-thin">
                {users.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleUserSelection(u.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 transition-all ${
                      selectedUserIds.includes(u.id) 
                        ? 'bg-[#00549F] text-white border-transparent shadow-md' 
                        : 'bg-white text-gray-500 border-gray-100 hover:border-blue-200'
                    }`}
                  >
                    <Avatar name={u.name} id={u.id} size="xs" />
                    <span className="text-[10px] font-bold">{u.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 px-1">
                <i className="fas fa-info-circle text-blue-400 text-xs"></i>
                <p className="text-[8px] text-blue-400 font-bold uppercase italic leading-tight">
                  Has seleccionado {selectedUserIds.length} miembros del departamento.
                </p>
              </div>
            </div>
          )}

          {initialData?.id && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
               <Avatar name={reportUser?.name || ''} id={reportUser?.id || ''} size="sm" />
               <div className="leading-tight">
                  <p className="text-[10px] font-black text-gray-800">{reportUser?.name}</p>
                  <p className="text-[8px] text-gray-400 font-bold uppercase">{reportUser?.role}</p>
               </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Tipo de Registro</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(LEAVE_TYPE_CONFIG) as LeaveType[]).map(type => (
                <button key={type} type="button" disabled={isLockedForUser} onClick={() => setFormData(prev => ({ ...prev, type }))}
                  className={`flex items-center gap-2 p-2 rounded-xl border-2 transition-all text-left ${formData.type === type ? 'border-[#00549F] bg-blue-50' : 'border-gray-100 bg-white'} disabled:opacity-50`}>
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs text-white ${LEAVE_TYPE_CONFIG[type].color}`}>{LEAVE_TYPE_CONFIG[type].icon}</span>
                  <span className="text-[10px] font-bold text-gray-700 leading-tight">{LEAVE_TYPE_CONFIG[type].label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 tracking-widest">Desde</label>
              <input type="date" value={formData.startDate} disabled={isLockedForUser} onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-gray-700 outline-none" />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 tracking-widest">Hasta</label>
              <input type="date" value={formData.endDate} disabled={isLockedForUser} onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-gray-700 outline-none" />
            </div>
          </div>

          {renderMiniCalendar()}

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 tracking-widest">Observaciones</label>
              <textarea value={formData.note} disabled={isLockedForUser} onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-gray-700 outline-none h-16 resize-none" placeholder="Información adicional..." />
            </div>

            {isAdmin && isVacation && (
              <div className={`p-5 rounded-2xl border-2 space-y-4 shadow-inner ${isPending ? 'bg-blue-50 border-blue-100 shadow-blue-100/50' : isApproved ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                <p className={`text-[10px] font-black uppercase tracking-tighter flex items-center gap-2 ${isApproved ? 'text-emerald-800' : isRejected ? 'text-rose-800' : 'text-[#00549F]'}`}>
                  <i className="fas fa-shield-alt"></i> {isPending ? 'Validación de Responsable' : 'Resultado de Validación'}
                </p>
                {isPending ? (
                  <>
                    <textarea value={formData.resolutionNote} onChange={(e) => setFormData(prev => ({ ...prev, resolutionNote: e.target.value }))} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-gray-700 outline-none h-16 resize-none" placeholder="Motivo de la decisión..." />
                    <div className="grid grid-cols-2 gap-3">
                      <button type="button" onClick={() => handleAdminDecision('reject')} className="py-4 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-lg active:scale-95">Denegar</button>
                      <button type="button" onClick={() => handleAdminDecision('approve')} className="py-4 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg active:scale-95">Aprobar</button>
                    </div>
                  </>
                ) : (
                  <div className="bg-white/50 p-3 rounded-xl border border-current/10">
                    <p className="text-[10px] font-bold text-gray-600 italic">"{formData.resolutionNote || 'Sin comentarios de resolución'}"</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100 no-print sticky bottom-0 bg-white">
            {initialData?.id && (isAdmin || !isVacation || isPending) && (
              <button type="button" onClick={() => { if(confirm('¿Eliminar este registro?')) onDelete?.(initialData!.id!); }} className="px-5 py-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"><i className="fas fa-trash-alt"></i></button>
            )}
            <button type="button" onClick={onClose} className="flex-1 text-[11px] font-black text-gray-400 uppercase hover:text-gray-600 transition-colors">Cancelar</button>
            {(!isLockedForUser || isAdmin) && (
              <button type="submit" className="flex-[2] py-4 rounded-xl text-xs font-black shadow-xl uppercase tracking-widest bg-[#00549F] text-white hover:bg-blue-800 transition-all active:scale-[0.98]">
                {initialData?.id ? 'Guardar Cambios' : 'Registrar'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntryModal;
