#!/bin/bash

LOG_FILE="/tmp/at_investigation.log"

echo "=== ATD DIAGNOSTICKÝ TEST ZAČÁTEK: $(date) ===" >> $LOG_FILE
echo "Kdo jsem (whoami)? $(whoami)" >> $LOG_FILE
echo "Kde jsem (pwd)? $(pwd)" >> $LOG_FILE
echo "---" >> $LOG_FILE
echo "Pokouším se o výpis obsahu /home/admin/nostr-sun-bot/..." >> $LOG_FILE
ls -la /home/admin/nostr-sun-bot/ >> $LOG_FILE 2>&1
echo "Výsledek výpisu (0 = OK): $?" >> $LOG_FILE
echo "---" >> $LOG_FILE
echo "Pokouším se o zápis do /home/admin/nostr-sun-bot/test_zapis.log..." >> $LOG_FILE
touch /home/admin/nostr-sun-bot/test_zapis.log >> $LOG_FILE 2>&1
echo "Výsledek zápisu do /home/admin/ (0 = OK): $?" >> $LOG_FILE
echo "---" >> $LOG_FILE
echo "Pokouším se o zápis do /tmp/test_zapis_tmp.log..." >> $LOG_FILE
touch /tmp/test_zapis_tmp.log >> $LOG_FILE 2>&1
echo "Výsledek zápisu do /tmp/ (0 = OK): $?" >> $LOG_FILE
echo "=== ATD DIAGNOSTICKÝ TEST KONEC ===" >> $LOG_FILE
