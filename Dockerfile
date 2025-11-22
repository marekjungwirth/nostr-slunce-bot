# Používáme oficiální lehký obraz Node.js
FROM node:20-alpine

# Nastav pracovní adresář
WORKDIR /app

# Zkopíruj soubory s definicemi závislostí
COPY package*.json ./

# Nainstaluj závislosti (včetně Node.js modules)
RUN npm install

# Zkopíruj zbytek kódu projektu
COPY . .

# Příkaz ke spuštění bota
# Nahrazuje crontab - bot se spustí, vykoná práci, a kontejner se vypne
CMD [ "node", "bridge.js" ]
