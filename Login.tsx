
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { User } from '../types';
import Avatar from './Avatar';

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ users, onLogin }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return users;
    return users.filter(user => 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, users]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser && password.toLowerCase() === selectedUser.password?.toLowerCase()) {
      onLogin(selectedUser);
    } else {
      setError('Contraseña incorrecta');
    }
  };

  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setSearchTerm(user.name);
    setIsDropdownOpen(false);
    setError('');
    setPassword('');
  };

  return (
    <div className="fixed inset-0 bg-gray-50 flex items-center justify-center p-4 z-[200]">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-300">
        <div className="p-8 lg:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-50 text-[#00549F] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
              <i className="fas fa-calendar-check text-3xl"></i>
            </div>
            <h1 className="text-2xl font-black text-gray-800 tracking-tight">Team Planner <span className="text-[#E30613]">Pro</span></h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-1">Gestión Departamento de Procesos</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative" ref={dropdownRef}>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 block mb-2">Usuario</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {selectedUser ? (
                    <Avatar name={selectedUser.name} id={selectedUser.id} size="xs" />
                  ) : (
                    <i className="fas fa-search text-sm"></i>
                  )}
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    if (selectedUser && e.target.value !== selectedUser.name) {
                      setSelectedUser(null);
                    }
                    setIsDropdownOpen(true);
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  placeholder="Escribe tu nombre..."
                  className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl pl-12 pr-10 py-4 text-sm font-bold text-gray-700 outline-none focus:border-[#00549F] transition-all"
                />
              </div>

              {isDropdownOpen && filteredUsers.length > 0 && (
                <div className="absolute z-10 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto scrollbar-thin">
                  {filteredUsers.map(user => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => handleSelectUser(user)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0"
                    >
                      <Avatar name={user.name} id={user.id} size="sm" />
                      <div className="text-left overflow-hidden">
                        <p className="text-xs font-black text-gray-800 truncate">{user.name}</p>
                        <p className="text-[9px] text-gray-400 font-bold uppercase truncate">{user.role}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={`space-y-2 transition-all duration-300 ${selectedUser ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="Introduce tu código"
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold text-gray-700 outline-none focus:border-[#00549F] transition-all"
              />
              {error && <p className="text-[#E30613] text-[10px] font-bold mt-1 ml-1 animate-pulse">{error}</p>}
            </div>

            <button
              type="submit"
              disabled={!selectedUser || !password}
              className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95 ${
                selectedUser && password 
                  ? 'bg-[#00549F] text-white hover:bg-blue-800 shadow-blue-100' 
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              Acceder al Sistema
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
