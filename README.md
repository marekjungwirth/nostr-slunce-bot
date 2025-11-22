# ☀️ Nostr Slunce Bot (CZ)

Automatizovaný Node.js bot pro síť Nostr, který denně publikuje přesné časy východu a západu slunce pro oblast České republiky.

Projekt je navržen pro maximální přenosnost a jednoduchou instalaci pomocí Docker Compose.

---

## 🚀 Jak to funguje

Bot je napsaný v Node.js a spoléhá na externí API pro přesné geografické výpočty.
1. Spustí se jako Docker kontejner.
2. Vypočítá časy.
3. Připojí se k Nostr relayům a odešle notifikaci.
4. Ukončí se (díky tomu, že nezatěžuje server neustálým během).

## 🛠️ Instalace a Spuštění (Docker Compose)

1. **Upravte soubor:** V souboru `bridge.js` (nebo `index.js`) doplňte souřadnice a váš **Nostr Private Key (klíč nsec/hex)** pro autorizaci zpráv.
2. **Spusťte službu:** Přejděte do adresáře s projektem a spusťte build a spuštění:
   ```bash
   docker-compose up -d --build
