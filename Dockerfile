FROM node:20

WORKDIR /app

COPY package*.json ./

RUN apt-get update && apt-get install -y lsof

RUN npm install --legacy-peer-deps

RUN npm install jsonwebtoken

RUN npm rebuild bcrypt --build-from-source

RUN npm install -g prisma

COPY . .

RUN npx prisma db push

RUN npx prisma generate

EXPOSE 4200

CMD ["npm", "run", "start:dev"]
