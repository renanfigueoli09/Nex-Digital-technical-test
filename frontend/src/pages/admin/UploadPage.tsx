import React, { useRef, useState } from 'react';
import { transactionsApi } from '../../api/transactions';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const UploadPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    created: number;
    skipped: number;
    errors: string[];
  } | null>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setResult(null);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await transactionsApi.uploadSpreadsheet(file);
      setResult(res);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Erro ao processar planilha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Upload de Planilha</h1>

      <Card title="Enviar planilha de transações">
        <p className="mb-4 text-sm text-gray-500">
          Envie uma planilha <strong>.xlsx</strong> ou <strong>.xls</strong> com as colunas:{' '}
          <em>CPF, Descrição da transação, Data da transação, Valor em pontos, Valor, Status</em>.
        </p>

        <div
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-10 transition-colors hover:border-blue-400 hover:bg-blue-50"
          onClick={() => fileInputRef.current?.click()}
        >
          <svg
            className="mb-3 h-10 w-10 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <p className="text-sm text-gray-600">
            {file ? (
              <span className="font-medium text-blue-600">{file.name}</span>
            ) : (
              <>
                <span className="font-medium text-blue-600">Clique para selecionar</span> ou arraste
                o arquivo
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-gray-400">.xlsx, .xls</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="mt-4 flex gap-2">
          <Button onClick={handleUpload} loading={loading} disabled={!file}>
            Processar planilha
          </Button>
          {file && (
            <Button
              variant="secondary"
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
            >
              Cancelar
            </Button>
          )}
        </div>
      </Card>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 ring-1 ring-red-200">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      )}

      {result && (
        <Card title="Resultado do processamento">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-3xl font-bold text-green-700">{result.created}</p>
              <p className="mt-1 text-sm text-green-600">Criadas</p>
            </div>
            <div className="rounded-lg bg-yellow-50 p-4 text-center">
              <p className="text-3xl font-bold text-yellow-700">{result.skipped}</p>
              <p className="mt-1 text-sm text-yellow-600">Ignoradas</p>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-medium text-gray-700">Erros encontrados:</p>
              <ul className="space-y-1 rounded-lg bg-red-50 p-3">
                {result.errors.map((e, i) => (
                  <li key={i} className="text-xs text-red-600">
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default UploadPage;
