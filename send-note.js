// Načteme potřebné knihovny
const { getPublicKey, nip19, finalizeEvent, SimplePool } = require('nostr-tools');

// --- Konfigurace ---
const BOT_NSEC = process.env.BOT_NOSTR_NSEC; // Klíč načteme z proměnné prostředí
const RELAYS = [ // Stejné relaye jako u bota
  'wss://relay.damus.io',
  'wss://relay.snort.social',
  'wss://nos.lol',
  'wss://relay.nostr.band'
];
// Zpráva, kterou chceme poslat (vezmeme ji z argumentu příkazové řádky)
const noteContent = process.argv[2]; 
// ------------------

// Funkce pro odeslání poznámky na Nostr (stejná jako v sun-bot.js)
async function publishNote(nsec, content) {
    if (!nsec) { console.error("Chyba: Chybí NSEC klíč!"); return; }
    if (!content) { console.error("Chyba: Chybí text zprávy!"); return; }
    try {
        let sk = nip19.decode(nsec).data;
        let pk = getPublicKey(sk);
        let event = finalizeEvent({
        kind: 1, created_at: Math.floor(Date.now() / 1000), tags: [], content: content,
        }, sk);
        console.log(`Připravuji poznámku: ${content}`);
        const pool = new SimplePool();
        console.log("Odesílám na relaye:", RELAYS);
        // Poznámka: Zjednodušené odeslání bez čekání na potvrzení pro rychlejší test
        pool.publish(RELAYS, event);
        // Počkáme jen chvilku, než se to stihne odeslat
        await new Promise(resolve => setTimeout(resolve, 10000)); // 10 seKUND
        console.log("Příkaz k odeslání byl zadán (nemusí být ještě na všech relayích).");
        pool.close(RELAYS);
    } catch (error) { console.error("Chyba při odesílání na Nostr:", error); }
}

// --- Hlavní část skriptu ---
async function main() {
  console.log("Spouštím odeslání poznámky...");
  await publishNote(BOT_NSEC, noteContent);
  console.log("Skript dokončil práci.");
}

// Spustíme hlavní funkci
main();
