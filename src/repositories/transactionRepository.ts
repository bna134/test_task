import { prisma } from '../database/prisma'
import { injectable } from 'inversify'
import { CreateTransaction, PaymentStatus, Transaction } from '../types/transaction.types';

@injectable()
export class TransactionRepository {
    async createTransaction(transaction: CreateTransaction): Promise<Transaction> {
        const transactionData = await prisma.transaction.create({
            data: transaction
        })
        return transactionData;
    }
    async getTransactionByTransactionId(transactionId: string): Promise<Transaction> {
        const transactionData = await prisma.transaction.findFirstOrThrow({
            where: {
                transactionId
            }
        })
        return transactionData;
    }
    async updateTransactionStatus(transactionId: string, status: PaymentStatus): Promise<Transaction> {
        const transactionData = await prisma.transaction.update({
            where: {
                transactionId
            },
            data: {
                status
            }
        })
        return transactionData;
    }
}