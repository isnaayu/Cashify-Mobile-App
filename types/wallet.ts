export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
}

export interface WalletResponse {
  totalBalance: number;
  income: number;
  expense: number;
  transactions: Transaction[];
}
