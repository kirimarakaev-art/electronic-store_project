FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --chown=node:node app/ ./app/
COPY --chown=node:node server.js ./
USER node
CMD ["npm", "start"]
