# Používáme Node.js obraz, ale s instalací Cronu
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# INSTALACE CRONu A NASTAVENÍ CRONTABU UVNITŘ KONTEJNERU
# Nainstaluje cron
RUN apk update && apk add dcron

# Vytvoří logický soubor crontabu
RUN echo "0 6 * * * node /app/bridge.js" >> /etc/crontabs/root
RUN echo "0 18 * * * node /app/bridge.js" >> /etc/crontabs/root

# Bot se spustí a už se nevypne - bude čekat na cronjob
CMD ["crond", "-f", "-L", "/var/log/crond.log"]
