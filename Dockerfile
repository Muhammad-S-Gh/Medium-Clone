FROM node:24.15.0-alpine

WORKDIR /app

COPY package*.json ./

RUN chown -R node:node /app

USER node

RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "start:dev"]
