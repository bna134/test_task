import { Container } from 'inversify';
import { SubscriptionRepository } from '../repositories/subscriptionRepository';
import { UserRepository } from '../repositories/userRepository';
import { TransactionRepository } from '../repositories/transactionRepository';
import { PaymentController } from '../controllers/payment.controller';
import { AuthController } from '../controllers/auth.controller';

export const container = new Container();

container.bind(AuthController).toSelf();
container.bind(PaymentController).toSelf();
container.bind(SubscriptionRepository).toSelf();
container.bind(UserRepository).toSelf();
container.bind(TransactionRepository).toSelf();