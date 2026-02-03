import { prisma } from '../database/prisma'
import { injectable } from 'inversify'
import { CreateSubscription, Subscription } from '../types/subscription.types';

@injectable()
export class SubscriptionRepository {
    async createSubscription(subscription: CreateSubscription): Promise<Subscription> {
        const subscriptionData = await prisma.subscription.create({
            data: subscription
        })
        return subscriptionData;
    }
    async getCurrentSubscription(userId: number): Promise<Subscription> {
        const subscriptionData = await prisma.subscription.findFirstOrThrow({
            where: {
                userId,
                expireAt: {
                    lte: new Date(Date.now())
                },
                isActive: true
            }
        })
        return subscriptionData;
    }
}