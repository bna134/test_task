import { injectable, inject } from 'inversify'
import { UserRepository } from '../repositories/userRepository';
import { TransactionRepository } from '../repositories/transactionRepository';
import { SubscriptionRepository } from '../repositories/subscriptionRepository';
import axios from 'axios';
import { CreateTransaction } from '../types/transaction.types';
import { redisClient } from '../redis/redis.client';
import axiosRetry from 'axios-retry';

//api сбера
const API_URL = 'https://api.sberbank.ru/prod/fintech/api/v1/payments';

@injectable()
export class PaymentService {
    constructor(
        @inject(UserRepository) public readonly userRepository: UserRepository,
        @inject(TransactionRepository) public readonly transactionRepository: TransactionRepository,
        @inject(SubscriptionRepository) public readonly subscriptionRepository: SubscriptionRepository
    ){}

    async payForSubscription(userId: number, idempotencyKey: string, payment: CreateTransaction): Promise<string>{
        const subscription = await this.subscriptionRepository.getCurrentSubscription(userId);
        //кейс, что подписка уже куплена
        if(subscription){
            throw new Error('subscription already exists')
        }
        const redis = redisClient;
        const isRequestExisting = redis.get(idempotencyKey);
        //кейс с повторными запросами клиента
        if(!isRequestExisting){
            redis.set(idempotencyKey, JSON.stringify(payment))
        } else {
            throw new Error('duplicate request')
        }
        try{
            const token = await this.getAccessToken();
            //кейс что нет доступа
            if(!token) {
                throw new Error('access denied')
            }
            const paymentData = {
                orderNumber: idempotencyKey,
                amount: payment.amount,
                currency: 'RUB'
            }
            //функция для повторных отправок в случае, если прервется соединение
            axiosRetry(axios, {retries: 5, retryCondition: axiosRetry.isNetworkOrIdempotentRequestError})
            const response = await axios.post(`${API_URL}`, paymentData, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            })
            await this.transactionRepository.createTransaction({
                ...payment,
                transactionId: response.data.payment_id,
                status: 'PENDING'
            });
            return response.data.payment_id;
        } catch(error) {
            throw error
        }
    }

    async checkPaymentStatus(userId: number, paymentId: string){
        let status;
        const token = await this.getAccessToken();
        //кейс что нет доступа
        if(!token) {
            throw new Error('access denied')
        }
        //опрос апи
        const intervalId = setInterval(
            async (url: string, headers: object)=>{
                try {
                    //функция для повторных отправок в случае, если прервется соединение
                    axiosRetry(axios, {retries: 5, retryCondition: axiosRetry.isNetworkOrIdempotentRequestError})
                    const response = await axios.post(url,{headers: headers})
                    status = response.data
                    //статусов больше, просто для примера 2
                    if(status === 'ACCEPTED'){
                        clearInterval(intervalId);
                        await this.transactionRepository.updateTransactionStatus(paymentId, 'DONE');
                        const date = new Date();
                        const expirationDate = date.setMonth(date.getMonth() + 1);
                        //покупка подписки после получения инфы о положительном статусе оплаты
                        redisClient.publish('createSubscription', JSON.stringify({
                            userId,
                            expireAt: expirationDate,
                            isActive: true
                        }));
                    }
                    if(status === 'REJECTED') {
                        clearInterval(intervalId);
                        //оплата не прошла
                        await this.transactionRepository.updateTransactionStatus(paymentId, 'REJECTED');
                        throw new Error(`fail to pay for subscription: ${response.statusText}`)
                    }
                } catch(error) {
                    throw error
                }
            },
            5000,
            `${API_URL}/${paymentId}`,
            {
               headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
               }
            }
        )
    }

    private async getAccessToken(): Promise<string> {
        //функция для повторных отправок в случае, если прервется соединение
        axiosRetry(axios, {retries: 5, retryCondition: axiosRetry.isNetworkOrIdempotentRequestError})
        try{
            const response = await axios.post(
                'https://api.sberbank.ru/ic/sso/api/v2/oauth/token',
                'grant_type=client_credentials',
                {
                    headers: {
                        'Authorization': `Basic: ${Buffer.from('my_client_id:my_client_secret').toString('base64')}`,
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            )
            return response.data.access_token;
        } catch(error) {
            throw error
        }
    }
}