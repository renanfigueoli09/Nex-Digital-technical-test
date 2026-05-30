import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import React, { useState } from "react";
import { transactionsApi } from "../../api/transactions";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Pagination from "../../components/ui/Pagination";
import Select from "../../components/ui/Select";
import { type TransactionFilters, type TransactionStatus } from "../../types";

const statusOptions = [
  { value: "", label: "Todos os status" },
  { value: "Aprovado", label: "Aprovado" },
  { value: "Reprovado", label: "Reprovado" },
  { value: "Em avaliação", label: "Em avaliação" },
];

const ExtratoPage: React.FC = () => {
  const [filters, setFilters] = useState<TransactionFilters>({
    page: 1,
    limit: 10,
  });
  const [form, setForm] = useState({ status: "", startDate: "", endDate: "" });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["statement", filters],
    queryFn: () => transactionsApi.getStatement(filters),
  });

  const applyFilters = () => {
    setFilters({
      ...form,
      status: (form.status as TransactionStatus) || undefined,
      page: 1,
      limit: 10,
    });
  };

  const clearFilters = () => {
    setForm({ status: "", startDate: "", endDate: "" });
    setFilters({ page: 1, limit: 10 });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">
        Extrato de Transações
      </h1>

      <Card title="Filtros">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Status"
            options={statusOptions}
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
          />
          <Input
            label="Data inicial"
            type="date"
            value={form.startDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, startDate: e.target.value }))
            }
          />
          <Input
            label="Data final"
            type="date"
            value={form.endDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, endDate: e.target.value }))
            }
          />
        </div>
        <div className="mt-4 flex gap-2">
          <Button onClick={applyFilters}>Filtrar</Button>
          <Button variant="secondary" onClick={clearFilters}>
            Limpar
          </Button>
        </div>
      </Card>

      <Card>
        {isLoading && (
          <p className="text-center text-gray-500 py-8">Carregando...</p>
        )}
        {isError && (
          <p className="text-center text-red-500 py-8">
            Erro ao carregar transações.
          </p>
        )}
        {data && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-left text-xs font-semibold uppercase text-gray-500">
                    <th className="pb-3 pr-4">Descrição</th>
                    <th className="pb-3 pr-4">Data</th>
                    <th className="pb-3 pr-4">Pontos</th>
                    <th className="pb-3 pr-4">Valor</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.data.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-gray-400"
                      >
                        Nenhuma transação encontrada.
                      </td>
                    </tr>
                  )}
                  {data.data.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium text-gray-900">
                        {t.description}
                      </td>
                      <td className="py-3 pr-4 text-gray-600">
                        {format(new Date(t.transactionDate), "dd/MM/yyyy")}
                      </td>
                      <td className="py-3 pr-4 text-gray-600">
                        {t.pointsValue.toLocaleString("pt-BR")}
                      </td>
                      <td className="py-3 pr-4 text-gray-600">
                        {Number(t.amount).toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </td>
                      <td className="py-3">
                        <Badge status={t.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page}
              lastPage={data.lastPage}
              total={data.total}
              onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
            />
          </>
        )}
      </Card>
    </div>
  );
};

export default ExtratoPage;
