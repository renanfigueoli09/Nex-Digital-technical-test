export type UserRole = 'admin' | 'user';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  cpf?: string;
}

export type TransactionStatus = 'Aprovado' | 'Reprovado' | 'Em avaliação';

export interface Transaction {
  id: number;
  cpf: string;
  description: string;
  transactionDate: string;
  pointsValue: number;
  amount: number;
  status: TransactionStatus;
  userId?: number;
  user?: User;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  lastPage: number;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface WalletResponse {
  user: User;
  totalApprovedPoints: number;
}

export interface TransactionFilters {
  cpf?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: string;
  maxAmount?: string;
  status?: TransactionStatus | '';
  page?: number;
  limit?: number;
}
