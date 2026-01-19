
import React, { useState } from 'react';
import { DeptEvent, UserRole, Attachment } from '../types';

interface DeptEventModalProps {
  initialData: Partial<DeptEvent> | null;
  isAdmin: boolean;
  onClose: () => void;
  onSubmit: (data: DeptEvent) => void;
  onDelete?: (id: string) => void;
}

const DeptEventModal: React.FC<DeptEventModalProps> = ({ initialData, isAdmin, onClose, onSubmit, onDelete }) => {
  const [formData, setFormData] = useState<Partial<DeptEvent>>({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    title: initialData?.title || '',
    description: initialData?.description || '',
    type: initialData?.type || 'WORKSHOP',
    startDate: initialData?.startDate || new Date().toISOString().split('T')[0],
    endDate: initialData?.endDate || initialData?.startDate || new Date().toISOString().split('T')[0],
    color: initialData?.color || 'bg-blue-500',
    attachments: initialData?.attachments || []
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newAttachment: Attachment = {
          name: file.name,
          type: file.type,
          data: event.target?.result as string
        };
        setFormData(prev => ({
          ...prev,
          attachments: [...(prev.attachments || []), newAttachment]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attachments: (prev.attachments || []).filter((_, i) => i !== index)
    }));
  };

  const eventTypes: { value: DeptEvent['type']; label: string; icon: string }[] = [
    { value: 'WORKSHOP', label: 'Workshop', icon: 'fa-chalkboard-teacher' },
    { value: 'TRAINING', label: 'Formación', icon: 'fa-graduation-cap' },
    { value: 'VISIT', label: 'Visita', icon: 'fa-map-marker-alt' },
    { value: 'SPECIAL_PROD', label: 'Producción Especial', icon: 'fa-cogs' },
  ];

  const colors = [
    'bg-blue-500', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500', 'bg-purple-500', 'bg-indigo-500'
  ];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className={`p-6 text-white flex justify-between items-center ${formData.color}`}>
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight">Hito del Departamento</h2>
            <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Información Estratégica</p>
          </div>
          <button onClick={onClose} className="hover:bg-black/10 p-2 rounded-full transition-colors">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        <div className="p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Título del Hito</label>
            <input 
              type="text" 
              disabled={!isAdmin}
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Ej: Auditoría Anual ISO 9001"
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold text-gray-800 outline-none focus:border-blue-500 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Inicio</label>
              <input 
                type="date" 
                disabled={!isAdmin}
                value={formData.startDate}
                onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-xs font-bold text-gray-700 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Fin</label>
              <input 
                type="date" 
                disabled={!isAdmin}
                value={formData.endDate}
                onChange={e => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-xs font-bold text-gray-700 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Categoría</label>
            <div className="grid grid-cols-2 gap-2">
              {eventTypes.map(t => (
                <button
                  key={t.value}
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => setFormData(prev => ({ ...prev, type: t.value }))}
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${formData.type === t.value ? 'border-gray-800 bg-gray-50' : 'border-gray-100 opacity-60'}`}
                >
                  <i className={`fas ${t.icon} text-xs`}></i>
                  <span className="text-[10px] font-bold uppercase">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Color en Calendario</label>
            <div className="flex gap-2">
              {colors.map(c => (
                <button
                  key={c}
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => setFormData(prev => ({ ...prev, color: c }))}
                  className={`w-8 h-8 rounded-full border-4 transition-all ${c} ${formData.color === c ? 'border-gray-800 scale-110 shadow-lg' : 'border-white'}`}
                ></button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Descripción / Objetivos</label>
            <textarea 
              disabled={!isAdmin}
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Detalla los puntos clave del evento..."
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-xs font-medium text-gray-700 outline-none min-h-[100px] resize-none focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Documentación Adjunta</label>
            <div className="space-y-3">
              {isAdmin && (
                <div className="relative group">
                  <input 
                    type="file" 
                    multiple
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  />
                  <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center group-hover:bg-gray-50 transition-colors">
                    <i className="fas fa-cloud-upload-alt text-2xl text-gray-300 mb-2"></i>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Haz clic o arrastra archivos</p>
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                {formData.attachments?.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-blue-50 p-3 rounded-xl border border-blue-100 group">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <i className="fas fa-file-pdf text-[#E30613]"></i>
                      <span className="text-[10px] font-bold text-blue-900 truncate">{file.name}</span>
                    </div>
                    <div className="flex gap-2">
                      <a href={file.data} download={file.name} className="p-1.5 bg-white text-blue-600 rounded-lg shadow-sm hover:scale-110 transition-transform">
                        <i className="fas fa-download text-[10px]"></i>
                      </a>
                      {isAdmin && (
                        <button onClick={() => removeAttachment(idx)} className="p-1.5 bg-white text-red-500 rounded-lg shadow-sm hover:scale-110 transition-transform">
                          <i className="fas fa-trash-alt text-[10px]"></i>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {formData.attachments?.length === 0 && (
                  <p className="text-center py-4 text-[9px] text-gray-300 uppercase font-black italic">Sin archivos adjuntos</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 bg-gray-50 flex gap-4 border-t border-gray-100">
          {isAdmin && initialData?.id && (
            <button onClick={() => onDelete?.(formData.id!)} className="px-6 py-4 bg-red-50 text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-100 transition-colors">
              Eliminar
            </button>
          )}
          <button onClick={onClose} className="flex-1 text-xs font-black text-gray-400 uppercase hover:text-gray-600 transition-colors">Cerrar</button>
          {isAdmin && (
            <button 
              onClick={() => onSubmit(formData as DeptEvent)}
              className="flex-[2] py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-black transition-all active:scale-95"
            >
              Guardar Hito
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeptEventModal;
