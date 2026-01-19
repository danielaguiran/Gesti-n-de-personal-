
import React from 'react';

interface AvatarProps {
  name: string;
  id: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ name, id, size = 'md', className = '' }) => {
  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  };

  const getColor = (uid: string) => {
    const colors = [
      'bg-blue-500', 'bg-emerald-500', 'bg-rose-500', 'bg-amber-500', 
      'bg-indigo-500', 'bg-violet-500', 'bg-cyan-500', 'bg-orange-500',
      'bg-teal-500', 'bg-fuchsia-500'
    ];
    const index = parseInt(uid.replace(/\D/g, '') || '0') % colors.length;
    return colors[index];
  };

  const sizeClasses = {
    xs: 'w-6 h-6 text-[8px]',
    sm: 'w-8 h-8 text-[10px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-24 h-24 text-2xl'
  };

  return (
    <div 
      className={`${sizeClasses[size]} ${getColor(id)} rounded-full flex items-center justify-center text-white font-black shadow-sm border-2 border-white object-cover shrink-0 ${className}`}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
