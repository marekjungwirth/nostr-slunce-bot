#!/bin/bash

# --- Absolutní cesty ---
NODE_PATH="/usr/bin/node"
CURL_PATH="/usr/bin/curl"
JQ_PATH="/usr/bin/jq"
AT_PATH="/usr/bin/at"
DATE_PATH="/usr/bin/date"

# --- Cesty k souborům ---
BOT_DIR="/home/admin/nostr-sun-bot"
BOT_SCRIPT="$BOT_DIR/sun-bot.js"
LOG_FILE="/tmp/nostr_scheduler.log"
BOT_LOG_FILE="/tmp/nostr_bot.log"

# --- API Konfigurace ---
CR_LAT=49.74
CR_LNG=15.34
API_URL="https://api.sunrise-sunset.org/json?lat=${CR_LAT}&lng=${CR_LNG}&formatted=0&date=today"

# --- Soubor s tajným klíčem (BOT_NOSTR_NSEC=nsec1...) ---
# Klíč NIKDY nepatří do tohoto skriptu ani do gitu. Viz .env.example.
ENV_FILE="$BOT_DIR/.env"

# --- Přesměrování logování ---
exec >> "$LOG_FILE" 2>&1

# --- Načtení klíče (PŘED zapnutím debug režimu, aby se klíč nedostal do logu) ---
if [ -f "$ENV_FILE" ]; then
    set -a
    . "$ENV_FILE"
    set +a
fi

# --- Debug režim ---
set -x

echo "$($DATE_PATH): Plánovač spuštěn (jednou denně)..."

if [ -z "$BOT_NOSTR_NSEC" ]; then
    echo "$($DATE_PATH): CHYBA - BOT_NOSTR_NSEC je prázdný! Vytvoř $ENV_FILE podle .env.example. Ukončuji."
    echo "---"
    exit 1
fi

echo "$($DATE_PATH): Stahuji data z $API_URL"
API_RESPONSE=$($CURL_PATH -fsSL "$API_URL")
CURL_EXIT_CODE=$?

if [[ $CURL_EXIT_CODE -ne 0 ]]; then
  echo "$($DATE_PATH): CHYBA - curl selhal s kódem $CURL_EXIT_CODE."
  echo "---" 
  exit 1
fi

if [[ -z "$API_RESPONSE" ]]; then
  echo "$($DATE_PATH): CHYBA - API vrátilo prázdnou odpověď."
  echo "---" 
  exit 1
fi

echo "$($DATE_PATH): Zpracovávám JSON odpověď..."
SUNRISE_ISO=$($JQ_PATH -r '.results.sunrise' <<< "$API_RESPONSE")
SUNSET_ISO=$($JQ_PATH -r '.results.sunset' <<< "$API_RESPONSE")
API_STATUS=$($JQ_PATH -r '.status' <<< "$API_RESPONSE")

if [[ "$API_STATUS" != "OK" || "$SUNRISE_ISO" == "null" || "$SUNSET_ISO" == "null" ]]; then
  echo "$($DATE_PATH): CHYBA - Nepodařilo se získat platné časy z API."
  echo "Celá API Response: $API_RESPONSE"
  echo "---" 
  exit 1
fi

echo "$($DATE_PATH): Převádím časy na lokální formát..."
SUNRISE_LOCAL_AT=$($DATE_PATH -d "$SUNRISE_ISO" +"%H:%M")
SUNSET_LOCAL_AT=$($DATE_PATH -d "$SUNSET_ISO" +"%H:%M")

if [[ -z "$SUNRISE_LOCAL_AT" || -z "$SUNSET_LOCAL_AT" ]]; then
    echo "$($DATE_PATH): CHYBA - Nepodařilo se převést ISO časy na lokální formát."
    echo "---"
    exit 1
fi

echo "$($DATE_PATH): Dnešní časy - Východ: $SUNRISE_LOCAL_AT, Západ: $SUNSET_LOCAL_AT"

# Klíč se do naplánované úlohy nevkládá, úloha si ho sama načte z $ENV_FILE
SUNRISE_CMD="cd $BOT_DIR; set -a; . $ENV_FILE; set +a; $NODE_PATH $BOT_SCRIPT sunrise >> $BOT_LOG_FILE 2>&1"
SUNSET_CMD="cd $BOT_DIR; set -a; . $ENV_FILE; set +a; $NODE_PATH $BOT_SCRIPT sunset >> $BOT_LOG_FILE 2>&1"

echo "$($DATE_PATH): Plánuji úkol pro východ na $SUNRISE_LOCAL_AT..."
echo "$SUNRISE_CMD" | $AT_PATH "$SUNRISE_LOCAL_AT"
AT_SUNRISE_EXIT_CODE=$?

echo "$($DATE_PATH): Plánuji úkol pro západ na $SUNSET_LOCAL_AT..."
echo "$SUNSET_CMD" | $AT_PATH "$SUNSET_LOCAL_AT"
AT_SUNSET_EXIT_CODE=$?

if [[ $AT_SUNRISE_EXIT_CODE -ne 0 || $AT_SUNSET_EXIT_CODE -ne 0 ]]; then
    echo "$($DATE_PATH): VAROVÁNÍ - Příkaz 'at' možná selhal (kódy: $AT_SUNRISE_EXIT_CODE, $AT_SUNSET_EXIT_CODE)."
else
    echo "$($DATE_PATH): Úkoly úspěšně naplánovány pomocí 'at'."
fi

echo "---" 

exit 0
