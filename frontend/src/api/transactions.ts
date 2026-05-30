import {
  type Transaction,
  type TransactionFilters,
  type WalletResponse,
  type PaginatedResponse,
} from "../types";
import apiClient from "./client";

export const transactionsApi = {
  uploadSpreadsheet: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post<{
        created: number;
        skipped: number;
        errors: string[];
      }>("/transactions/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  getReport: (filters: TransactionFilters = {}) => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== "" && v !== undefined),
    );
    return apiClient
      .get<PaginatedResponse<Transaction>>("/transactions/report", { params })
      .then((r) => r.data);
  },

  getStatement: (filters: TransactionFilters = {}) => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== "" && v !== undefined),
    );
    return apiClient
      .get<
        PaginatedResponse<Transaction>
      >("/transactions/statement", { params })
      .then((r) => r.data);
  },

  getWallet: () =>
    apiClient.get<WalletResponse>("/transactions/wallet").then((r) => r.data),
};
