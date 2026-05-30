import React from 'react';
import { type TransactionStatus } from '../../types';

interface BadgeProps {
  status: TransactionStatus;
}

const statusConfig: Record<TransactionStatus, { label: string; className: string }> = {
  Aprovado: { label: 'Aprovado', className: 'bg-green-100 text-green-800' },
  Reprovado: { label: 'Reprovado', className: 'bg-red-100 text-red-800' },
  'Em avaliação': { label: 'Em avaliação', className: 'bg-yellow-100 text-yellow-800' },
};

const Badge: React.FC<BadgeProps> = ({ status }) => {
  const config = statusConfig[status] ?? { label: status, className: 'bg-gray-100 text-gray-800' };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
};

export default Badge;
