# ☀️ Nostr Slunce Bot

**[Česky](#česky) | [English](#english)**

---

# Česky

Node.js bot pro síť [Nostr](https://nostr.com), který každý den v okamžiku východu a západu slunce publikuje zprávu s časem, délkou dne / noci a časem dalšího východu nebo západu pro střed České republiky (49,74° N, 15,34° E). Data poskytuje [sunrise-sunset.org API](https://sunrise-sunset.org/api).

Ukázka zprávy:

> Dobré ráno, je právě 07:12 a zrovna jsem vyšlo! ☀️
> Den potrvá 8 hodin 34 minut a zapadnu v 15:46. …

## Soubory

| Soubor | Účel |
|---|---|
| `sun-bot.js` | Hlavní bot: `node sun-bot.js sunrise` nebo `node sun-bot.js sunset` |
| `schedule-sun-posts.sh` | Plánovač: jednou denně zjistí dnešní časy a naplánuje bota přes `at` přesně na východ a západ |
| `generate-key.js` | Vygeneruje nový pár klíčů Nostr (nsec / npub) |
| `send-note.js`, `send-notes.js` | Pomocné skripty pro ruční odeslání libovolné zprávy |
| `.env.example` | Vzor souboru s tajným klíčem |

## Nastavení klíče

Soukromý klíč (`nsec`) **nikdy nepatří do kódu ani do gitu**. Bot ho čte z proměnné prostředí `BOT_NOSTR_NSEC`, kterou mu dodá soubor `.env` (je v `.gitignore`).

```bash
npm install
node generate-key.js          # jen pokud ještě nemáš klíč
cp .env.example .env          # a doplň BOT_NOSTR_NSEC=nsec1...
chmod 600 .env
```

## Varianta A (doporučená): cron + at, přesné časy

Plánovač běží jednou denně a naplánuje dvě úlohy na přesný čas východu a západu slunce.

1. Na serveru (Linux) nainstaluj `node`, `jq`, `curl` a `at` (spusť službu `atd`).
2. Uprav cesty na začátku `schedule-sun-posts.sh`, hlavně `BOT_DIR` (složka s botem a souborem `.env`).
3. Přidej do `crontab -e` spuštění krátce po půlnoci:
   ```cron
   5 0 * * * /home/admin/nostr-sun-bot/schedule-sun-posts.sh
   ```
4. Logy najdeš v `/tmp/nostr_scheduler.log` (plánovač) a `/tmp/nostr_bot.log` (bot). Klíč se do nich nezapisuje.

## Varianta B: Docker, pevné časy

Jednodušší, ale zprávy chodí v pevných časech 6:00 a 18:00 (pražský čas), ne přesně při východu a západu.

```bash
cp .env.example .env          # doplň klíč
docker compose up -d --build
docker compose logs -f
```

## Ruční test

```bash
set -a; . ./.env; set +a
node sun-bot.js sunrise
```

## Licence

[MIT](LICENSE)

---

# English

A Node.js bot for the [Nostr](https://nostr.com) network. Every day, exactly at sunrise and sunset, it publishes a note (in Czech) with the current time, the length of the day / night and the time of the next sunrise or sunset for the centre of the Czech Republic (49.74° N, 15.34° E). Data comes from the [sunrise-sunset.org API](https://sunrise-sunset.org/api).

## Files

| File | Purpose |
|---|---|
| `sun-bot.js` | The bot itself: `node sun-bot.js sunrise` or `node sun-bot.js sunset` |
| `schedule-sun-posts.sh` | Scheduler: once a day it fetches today's times and schedules the bot with `at` exactly at sunrise and sunset |
| `generate-key.js` | Generates a new Nostr key pair (nsec / npub) |
| `send-note.js`, `send-notes.js` | Helper scripts for sending any note manually |
| `.env.example` | Template for the secret key file |

## Key setup

The private key (`nsec`) **never belongs in the code or in git**. The bot reads it from the `BOT_NOSTR_NSEC` environment variable, provided by a `.env` file (listed in `.gitignore`).

```bash
npm install
node generate-key.js          # only if you don't have a key yet
cp .env.example .env          # then fill in BOT_NOSTR_NSEC=nsec1...
chmod 600 .env
```

## Option A (recommended): cron + at, exact times

The scheduler runs once a day and schedules two jobs at the exact sunrise and sunset times.

1. On a Linux server, install `node`, `jq`, `curl` and `at` (and start the `atd` service).
2. Adjust the paths at the top of `schedule-sun-posts.sh`, especially `BOT_DIR` (the folder with the bot and its `.env`).
3. Add a run shortly after midnight with `crontab -e`:
   ```cron
   5 0 * * * /home/admin/nostr-sun-bot/schedule-sun-posts.sh
   ```
4. Logs go to `/tmp/nostr_scheduler.log` (scheduler) and `/tmp/nostr_bot.log` (bot). The key is never written to them.

## Option B: Docker, fixed times

Simpler, but notes are posted at fixed times, 6:00 and 18:00 Prague time, not exactly at sunrise and sunset.

```bash
cp .env.example .env          # fill in the key
docker compose up -d --build
docker compose logs -f
```

## Manual test

```bash
set -a; . ./.env; set +a
node sun-bot.js sunrise
```

## License

[MIT](LICENSE)
