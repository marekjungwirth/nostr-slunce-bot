#!/bin/bash

LOG_FILE="/tmp/at_node_test.log"

echo "=== NODE TEST START: $(date) ===" >> $LOG_FILE
echo "Kdo jsem (whoami)? $(whoami)" >> $LOG_FILE
echo "---" >> $LOG_FILE

echo "Cesta k node (zadaná): /usr/bin/node" >> $LOG_FILE
echo "Verze node:" >> $LOG_FILE

# Otestujeme spuštění node
/usr/bin/node -v >> $LOG_FILE 2>&1
NODE_EXIT_CODE=$?
echo "Node exit code (0 = OK): $NODE_EXIT_CODE" >> $LOG_FILE

if [ $NODE_EXIT_CODE -eq 0 ]; then
  echo "---" >> $LOG_FILE
  echo "Node běží. Zkouším se přepnout do složky a načíst knihovny..." >> $LOG_FILE

  # Otestujeme přepnutí a načtení knihoven
  cd /home/admin/nostr-sun-bot

  # Zkusíme načíst knihovny, které způsobily chybu
  /usr/bin/node -e "global.WebSocket = require('ws'); const nostr = require('nostr-tools'); console.log('ÚSPĚCH: nostr-tools a ws úspěšně načteny.');" >> $LOG_FILE 2>&1

  LOAD_EXIT_CODE=$?
  echo "Exit code po načtení knihoven (0 = OK): $LOAD_EXIT_CODE" >> $LOG_FILE
else
  echo "CHYBA: Node se nespustil. Ověř cestu /usr/bin/node" >> $LOG_FILE
fi

echo "=== NODE TEST KONEC ===" >> $LOG_FILE
