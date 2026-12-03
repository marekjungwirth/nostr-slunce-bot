# Varianta v Dockeru: posílá zprávy v pevných časech (6:00 a 18:00 pražského času).
# Přesné časy východu a západu slunce umí varianta s cron + at (schedule-sun-posts.sh), viz README.
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY sun-bot.js ./

RUN apk add --no-cache dcron tzdata

# Cron úlohy nedědí proměnné prostředí kontejneru, proto si je načítají ze souboru /app/.cronenv,
# který se vytvoří při startu kontejneru (klíč tedy není zapečený v image).
RUN echo "0 6 * * * set -a; . /app/.cronenv; set +a; cd /app && node sun-bot.js sunrise" >> /etc/crontabs/root \
 && echo "0 18 * * * set -a; . /app/.cronenv; set +a; cd /app && node sun-bot.js sunset" >> /etc/crontabs/root

CMD ["sh", "-c", "printenv | grep -E '^(BOT_NOSTR_NSEC|TZ)=' > /app/.cronenv && chmod 600 /app/.cronenv && crond -f -L /dev/stdout"]
