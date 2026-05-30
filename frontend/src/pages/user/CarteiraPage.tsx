import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { transactionsApi } from '../../api/transactions';
import Card from '../../components/ui/Card';

const CarteiraPage: React.FC = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['wallet'],
    queryFn: transactionsApi.getWallet,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Minha Carteira</h1>

      {isLoading && <p className="text-gray-500">Carregando...</p>}
      {isError && <p className="text-red-500">Erro ao carregar carteira.</p>}

      {data && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Card>
            <div className="flex flex-col items-center justify-center py-8">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                Saldo de Pontos Aprovados
              </p>
              <p className="mt-3 text-5xl font-bold text-blue-600">
                {data.totalApprovedPoints.toLocaleString('pt-BR')}
              </p>
              <p className="mt-1 text-sm text-gray-400">pontos</p>
            </div>
          </Card>

          <Card title="Informações da Conta">
            <dl className="space-y-3">
              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">Nome</dt>
                <dd className="mt-0.5 text-sm font-medium text-gray-900">{data.user.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-gray-500">E-mail</dt>
                <dd className="mt-0.5 text-sm text-gray-700">{data.user.email}</dd>
              </div>
              {data.user.cpf && (
                <div>
                  <dt className="text-xs font-medium uppercase text-gray-500">CPF</dt>
                  <dd className="mt-0.5 text-sm text-gray-700">{data.user.cpf}</dd>
                </div>
              )}
            </dl>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CarteiraPage;
