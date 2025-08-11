FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./

RUN npm install

COPY src ./src
COPY public ./public
COPY tsconfig.json .

EXPOSE 3000

CMD ["npm", "run", "dev"]