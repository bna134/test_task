export type Transaction = {
    id: number;
    userId: number;
    transactionId: string;
    createdAt: Date;
    updatedAt: Date | null;
    amount: number;
    operationType: OperationType;
    status: PaymentStatus;
};

export type CreateTransaction = Omit<Transaction, "id" | "createdAt" | "updatedAt">;

export type OperationType = 'PAYMENT' | 'REFILL';

export type PaymentStatus = 'PENDING' | 'REJECTED' | 'DONE';