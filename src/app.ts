import express from 'express';
import session from 'express-session';
import { InversifyExpressServer } from 'inversify-express-utils';
import { redisClient } from './redis/redis.client'
import { RedisStore } from "connect-redis";
import { container } from './inversify/container';

const app = express();

//redis connection
redisClient.connect();
redisClient.on('connect', () => console.log('connected to redis'));

redisClient.PING().then((res) => {
  console.log('PING : ', res)
}).then(() => {
  redisClient.quit();
});

app.use(session({
    store: new RedisStore({ client: redisClient }),
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: false
}));

let inversifyServer = new InversifyExpressServer(container, null, null, app);

const server =inversifyServer.build();
server.listen(3000);