import { container } from "../inversify/container";
import { SubscriptionRepository } from "../repositories/subscriptionRepository";
import { CreateSubscription } from "../types/subscription.types";
import { redisClient } from "./redis.client";
const Parser = require('redis-parser');

export const channelSub = redisClient.duplicate();
channelSub.connect();

channelSub.subscribe('createSubscription', async (data) => {
  const subscriptionRepository = container.get(SubscriptionRepository)
  //Парсер для обработки буфера
  const parser = new Parser()
  const subscription: CreateSubscription = parser.execute(data)
  await subscriptionRepository.createSubscription(subscription)
  //стоит оповещать пользователя об успешной подписке, но не прописала это, чтоб сэкономить время
  //также не реализовывала выдачу прав на некую функциональность по той же причине
},true);