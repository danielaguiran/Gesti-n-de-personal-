
import React, { useState } from 'react';
import { User } from '../types';
import Avatar from './Avatar';

interface UserEditModalProps {
  user: User;
  onClose: () => void;
  onSave: (user: User) => void;
}

const UserEditModal: React.FC<UserEditModalProps> = ({ user, onClose, onSave }) => {
  const [formData, setFormData] = useState<User>({ ...user });

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="bg-gray-800 p-6 text-white text-center relative border-b-4 border-orange-500">
          <div className="relative inline-block mb-3">
            <Avatar name={formData.name} id={formData.id} size="xl" className="border-4 border-white/20" />
            <div className="absolute bottom-0 right-0 bg-orange-500 w-8 h-8 rounded-full border-2 border-white flex items-center justify-center shadow-lg">
              <i className="fas fa-user-check text-[10px]"></i>
            </div>
          </div>
          <h2 className="text-xl font-bold">Editar Perfil</h2>
          <p className="text-gray-400 text-[10px] opacity-80 uppercase tracking-widest font-bold">Configuración Individual</p>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 tracking-wider">Nombre del Empleado</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all"
              placeholder="Nombre y apellidos"
            />
          </div>
          
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 tracking-wider">Cargo / Departamento</label>
            <input 
              type="text" 
              value={formData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all"
              placeholder="Ej: Logística"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 tracking-wider">Días Vacaciones Iniciales</label>
            <input 
              type="number" 
              value={formData.initialVacationDays}
              onChange={(e) => setFormData(prev => ({ ...prev, initialVacationDays: parseInt(e.target.value) || 0 }))}
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all"
            />
          </div>
        </div>

        <div className="p-6 bg-gray-50 flex gap-3">
          <button 
            onClick={onClose} 
            className="flex-1 py-3 text-xs font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-widest"
          >
            Cancelar
          </button>
          <button 
            onClick={() => onSave(formData)} 
            className="flex-1 py-3 bg-gray-800 text-white rounded-xl text-xs font-bold shadow-lg hover:bg-gray-900 transition-all uppercase tracking-widest"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserEditModal;
