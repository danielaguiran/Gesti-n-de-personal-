
import React, { useState, useMemo, useCallback } from 'react';
import { User, LeaveEntry, LeaveType, UserStats, DeptEvent, UserRole, LeaveStatus } from './types';
import { INITIAL_USERS, LEAVE_TYPE_CONFIG } from './constants';
import Sidebar from './components/Sidebar';
import CalendarGrid from './components/CalendarGrid';
import TeamTimeline from './components/TeamTimeline';
import StatsPanel from './components/StatsPanel';
import EntryModal from './components/EntryModal';
import DeptEventModal from './components/DeptEventModal';
import UserEditModal from './components/UserEditModal';
import TodaySummary from './components/TodaySummary';
import NotificationPanel from './components/NotificationPanel';
import Login from './components/Login';

const INITIAL_EVENTS: DeptEvent[] = [
  { id: 'e1', title: 'Auditoría de Procesos ISO', type: 'SPECIAL_PROD', startDate: new Date().toISOString().split('T')[0], endDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], color: 'bg-red-500', description: 'Revisión externa obligatoria para la renovación de certificación.' },
  { id: 'e2', title: 'Workshop: Lean Manufacturing', type: 'TRAINING', startDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], endDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], color: 'bg-blue-500', description: 'Formación continua para optimización de flujo en línea.' },
  { id: 'e3', title: 'Visita Planta Gotha', type: 'VISIT', startDate: new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0], endDate: new Date(Date.now() + 86400000 * 12).toISOString().split('T')[0], color: 'bg-amber-500', description: 'Benchmarking con la planta alemana para alineación de KPIs.' }
];

const App: React.FC = () => {
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [entries, setEntries] = useState<LeaveEntry[]>([]);
  const [events, setEvents] = useState<DeptEvent[]>(INITIAL_EVENTS);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [viewMode, setViewMode] = useState<'individual' | 'team'>('team');
  const [activeUser, setActiveUser] = useState<User>(users[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isNotifPanelOpen, setIsNotifPanelOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingEntry, setEditingEntry] = useState<any>(null);
  const [editingEvent, setEditingEvent] = useState<Partial<DeptEvent> | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [holidays, setHolidays] = useState<string[]>(['2025-01-01', '2025-12-25']);
  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'error'} | null>(null);

  const isAdmin = sessionUser?.systemRole === UserRole.ADMIN;
  const isViewer = sessionUser?.systemRole === UserRole.VIEWER;

  const showNotify = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleLogin = (user: User) => {
    setSessionUser(user);
    setActiveUser(user);
    setViewMode('team');
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (sessionUser?.id === updatedUser.id) setSessionUser(updatedUser);
    if (activeUser.id === updatedUser.id) setActiveUser(updatedUser);
    setIsUserModalOpen(false);
    setEditingUser(null);
  };

  const handleSaveEntry = (data: any) => {
    if (!sessionUser || isViewer) return;
    
    const needsApproval = data.type === LeaveType.VACATION;

    if (data.id && entries.some(e => e.id === data.id)) {
      setEntries(prev => prev.map(e => {
        if (e.id === data.id) {
          const statusChanged = e.status !== data.status;
          return { 
            ...e, 
            ...data, 
            isRead: statusChanged ? false : e.isRead 
          };
        }
        return e;
      }));
      if (data.status === LeaveStatus.APPROVED) showNotify("Registro actualizado");
      if (data.status === LeaveStatus.REJECTED) showNotify("Solicitud denegada", "error");
    } else {
      const uIds = data.userIds || [sessionUser.id];
      const newEntries = uIds.map((uid: string) => ({
        ...data,
        id: data.id || Math.random().toString(36).substr(2, 9),
        userId: uid,
        status: data.status || ((isAdmin || !needsApproval) ? LeaveStatus.APPROVED : LeaveStatus.PENDING),
        isRead: true, 
      }));
      setEntries(prev => [...prev, ...newEntries]);
      showNotify(needsApproval && !isAdmin ? "Solicitud de vacaciones enviada" : "Registro completado");
    }
    setIsModalOpen(false);
    setEditingEntry(null);
  };

  const handleSaveEvent = (data: DeptEvent) => {
    if (!isAdmin) return;
    if (events.some(e => e.id === data.id)) {
      setEvents(prev => prev.map(e => e.id === data.id ? data : e));
      showNotify("Hito actualizado correctamente");
    } else {
      setEvents(prev => [...prev, data]);
      showNotify("Hito creado correctamente");
    }
    setIsEventModalOpen(false);
    setEditingEvent(null);
  };

  const handleMarkAsRead = (entryId: string) => {
    setEntries(prev => prev.map(e => e.id === entryId ? { ...e, isRead: true } : e));
  };

  const calculateStats = useCallback((userId: string): UserStats & { bonusDays: number } => {
    const user = users.find(u => u.id === userId) || users[0];
    const userEntries = entries.filter(e => e.userId === userId && e.status === LeaveStatus.APPROVED);
    let usedVacation = 0, sickDays = 0, remoteDays = 0, tripDays = 0, paidPermitDays = 0;
    
    userEntries.forEach(entry => {
      const start = new Date(entry.startDate), end = new Date(entry.endDate), current = new Date(start);
      while (current <= new Date(end)) {
        const dStr = current.toISOString().split('T')[0], day = current.getDay();
        const isWorkDay = day !== 0 && day !== 6 && !holidays.includes(dStr);
        let inc = entry.isHalfDay ? 0.5 : 1;
        switch(entry.type) {
          case LeaveType.VACATION: if (isWorkDay) usedVacation += inc; break;
          case LeaveType.REMOTE: if (isWorkDay) remoteDays += inc; break;
          case LeaveType.PAID_PERMIT: if (isWorkDay) paidPermitDays += inc; break;
          case LeaveType.SICK_LEAVE: sickDays += inc; break;
          case LeaveType.TRIP: tripDays += inc; break;
        }
        current.setDate(current.getDate() + 1);
      }
    });
    return { usedVacation, remainingVacation: Math.max(0, user.initialVacationDays - usedVacation), sickDays, remoteDays, tripDays, paidPermitDays, bonusDays: 0 };
  }, [entries, users, holidays]);

  const statsWithBonus = useMemo(() => calculateStats(activeUser.id), [calculateStats, activeUser.id]);
  
  const pendingRequests = entries.filter(e => e.status === LeaveStatus.PENDING && e.type === LeaveType.VACATION);
  
  const myResolvedNotifications = useMemo(() => 
    entries.filter(e => e.userId === sessionUser?.id && e.status !== LeaveStatus.PENDING && e.isRead === false),
    [entries, sessionUser]
  );

  if (!sessionUser) return <Login users={users} onLogin={handleLogin} />;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans relative">
      {notification && (
        <div className={`fixed top-5 right-5 z-[200] px-6 py-4 rounded-2xl shadow-2xl border-l-4 animate-in slide-in-from-right duration-300 ${notification.type === 'success' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-rose-50 border-rose-500 text-rose-800'}`}>
          <div className="flex items-center gap-3">
            <i className={`fas ${notification.type === 'success' ? 'fa-check-circle text-emerald-500' : 'fa-exclamation-circle text-rose-500'}`}></i>
            <p className="text-xs font-black uppercase tracking-widest">{notification.msg}</p>
          </div>
        </div>
      )}

      <div className={`fixed inset-y-0 left-0 z-50 transform lg:relative lg:translate-x-0 transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar 
          users={users} currentUser={activeUser} holidays={holidays} sessionUser={sessionUser}
          onLogout={() => setSessionUser(null)} onSelectUser={(u) => { setActiveUser(u); setViewMode('individual'); }}
          onEditUser={(user) => { setEditingUser(user); setIsUserModalOpen(true); }}
          onToggleHoliday={(date) => setHolidays(prev => prev.includes(date) ? prev.filter(d => d !== date) : [...prev, date])}
          readOnly={!isAdmin}
        />
      </div>
      
      <main className="flex-1 flex flex-col overflow-hidden w-full">
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm z-30">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-black text-[#00549F]">{viewMode === 'team' ? 'Plan de Departamento' : activeUser.name}</h1>
            <div className="flex bg-gray-100 p-1 rounded-xl ml-2">
              <button onClick={() => setViewMode('team')} className={`px-3 py-1 rounded-lg text-[10px] font-bold ${viewMode === 'team' ? 'bg-white text-[#00549F] shadow-sm' : 'text-gray-400'}`}><i className="fas fa-users"></i></button>
              <button onClick={() => { setActiveUser(sessionUser); setViewMode('individual'); }} className={`px-3 py-1 rounded-lg text-[10px] font-bold ${viewMode === 'individual' ? 'bg-white text-[#00549F] shadow-sm' : 'text-gray-400'}`}><i className="fas fa-user"></i></button>
            </div>
          </div>

          <div className="flex items-center gap-4">
             {isAdmin && viewMode === 'team' && (
               <button onClick={() => { setEditingEvent({}); setIsEventModalOpen(true); }} className="bg-gray-800 text-white px-4 py-2 rounded-xl font-black hover:bg-black transition-colors shadow-lg text-[10px] flex items-center gap-2 border-b-4 border-blue-500">
                 <i className="fas fa-star text-blue-400"></i> CREAR HITO DPTO.
               </button>
             )}

             <div className="relative">
               <button 
                 onClick={() => setIsNotifPanelOpen(!isNotifPanelOpen)}
                 className={`p-2 rounded-xl transition-all relative ${myResolvedNotifications.length > 0 ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-gray-400 hover:bg-gray-100'}`}
               >
                 <i className={`fas fa-bell ${myResolvedNotifications.length > 0 ? 'animate-tada' : ''}`}></i>
                 {myResolvedNotifications.length > 0 && (
                   <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                     {myResolvedNotifications.length}
                   </span>
                 )}
               </button>
               {isNotifPanelOpen && (
                 <NotificationPanel 
                   notifications={myResolvedNotifications} 
                   onClose={() => setIsNotifPanelOpen(false)} 
                   onMarkRead={handleMarkAsRead}
                   onViewEntry={(e) => { setEditingEntry({ ...e, userIds: [e.userId] }); setIsModalOpen(true); }}
                 />
               )}
             </div>

             {isAdmin && pendingRequests.length > 0 && (
               <button onClick={() => { setEditingEntry({ ...pendingRequests[0], userIds: [pendingRequests[0].userId] }); setIsModalOpen(true); }} className="bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl flex items-center gap-2 animate-pulse hover:bg-amber-100 transition-colors">
                 <i className="fas fa-tasks text-amber-500 text-xs"></i>
                 <span className="text-[10px] font-black text-amber-700 uppercase">{pendingRequests.length} Vacaciones</span>
               </button>
             )}

            {!isViewer && (
              <button onClick={() => { setEditingEntry({ userIds: [sessionUser.id], type: LeaveType.VACATION }); setIsModalOpen(true); }} className="bg-[#E30613] text-white px-4 py-2 rounded-xl font-black hover:bg-red-700 transition-colors shadow-lg text-[10px] flex items-center gap-2">
                <i className="fas fa-plus"></i> NUEVO REGISTRO
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-gray-50">
          <div className={viewMode === 'team' ? "w-full flex flex-col" : "max-w-7xl mx-auto p-8 space-y-6"}>
            {viewMode === 'individual' && (
              <>
                <StatsPanel stats={statsWithBonus} user={activeUser} />
                <CalendarGrid year={selectedYear} entries={entries.filter(e => e.userId === activeUser.id)} users={users} holidays={holidays} onEditEntry={(e) => { setEditingEntry({ ...e, userIds: [e.userId] }); setIsModalOpen(true); }} />
              </>
            )}
            {viewMode === 'team' && (
              <>
                <div className="p-8 pb-0">
                  <TodaySummary users={users} entries={entries} deptEvents={events} holidays={holidays} isAdmin={isAdmin} onEditEntry={(e) => { setEditingEntry({ ...e, userIds: [e.userId] }); setIsModalOpen(true); }} />
                </div>
                <div className="flex-1 p-8 pt-4 overflow-hidden flex flex-col min-h-[500px]">
                  <TeamTimeline 
                    year={selectedYear} 
                    entries={entries} 
                    deptEvents={events} 
                    users={users} 
                    holidays={holidays} 
                    onEditEntry={(e) => { setEditingEntry({ ...e, userIds: [e.userId] }); setIsModalOpen(true); }} 
                    onEditEvent={(ev) => { setEditingEvent(ev); setIsEventModalOpen(true); }}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {isModalOpen && (
        <EntryModal 
          users={users} 
          sessionUser={sessionUser} 
          initialData={editingEntry} 
          onClose={() => { setIsModalOpen(false); setEditingEntry(null); }} 
          onSubmit={handleSaveEntry} 
          onApprove={(id) => handleSaveEntry({ id, status: LeaveStatus.APPROVED })} 
          onReject={(id) => handleSaveEntry({ id, status: LeaveStatus.REJECTED })}
          onDelete={(id) => { setEntries(prev => prev.filter(e => e.id !== id)); setIsModalOpen(false); }} 
        />
      )}

      {isEventModalOpen && (
        <DeptEventModal
          initialData={editingEvent}
          isAdmin={isAdmin}
          onClose={() => { setIsEventModalOpen(false); setEditingEvent(null); }}
          onSubmit={handleSaveEvent}
          onDelete={(id) => { setEvents(prev => prev.filter(e => e.id !== id)); setIsEventModalOpen(false); }}
        />
      )}

      {isUserModalOpen && editingUser && (
        <UserEditModal user={editingUser} onClose={() => setIsUserModalOpen(false)} onSave={handleUpdateUser} />
      )}
    </div>
  );
};

export default App;
