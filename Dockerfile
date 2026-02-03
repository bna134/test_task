FROM node:alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --silent

RUN npm run build

COPY . .

EXPOSE ${PORT}

CMD ["node", "./dist/index.js"]