export type Subscription = {
    id: number;
    userId: number;
    createdAt: Date;
    updatedAt: Date | null;
    expireAt: Date;
    isActive: boolean;
};

export type CreateSubscription = Omit<Subscription, "id" | "updatedAt" | "createdAt">;