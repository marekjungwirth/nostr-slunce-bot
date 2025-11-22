// KROK 1: Oprava WebSocket! Musí to být úplně nahoře.
global.WebSocket = require('ws'); 

// Načteme potřebné knihovny
const { getPublicKey, nip19, finalizeEvent, SimplePool } = require('nostr-tools');

// --- Konfigurace ---
const BOT_NSEC = process.env.BOT_NOSTR_NSEC; 
const RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.snort.social',
  'wss://nos.lol',
  'wss://relay.nostr.band'
];
const noteContent = process.argv[2]; 
// ------------------

// Vytvoříme jeden SimplePool, aby spravoval všechna připojení
const pool = new SimplePool();

/**
 * Toto je ta funkce, kterou navrhlo ChatGPT.
 * Odešle událost na JEDEN konkrétní relay a počká na odpověď.
 */
async function publishToRelay(url, eventToPublish) {
  let relay;
  try {
    // Zajistíme připojení k tomuto relayi
    relay = await pool.ensureRelay(url); 
    
    console.log(`[${url}] Připojeno. Odesílám...`);
    
    // 'relay.publish()' je Promise, který čeká na odpověď (OK, FAILED, TIMEOUT)
    // Tady jsme dříve dělali chybu s 'pub.on()'
    await relay.publish(eventToPublish);
    
    console.log(`[${url}] ✅ OK - Přijato.`);
    return { status: 'ok', url }; // Vrátíme úspěch
    
  } catch (error) {
    // 'relay.publish()' vyhodí chybu, pokud selže (timeout nebo 'failed:')
    const errorMessage = error.message || error.toString();
    console.log(`[${url}] ❌ FAILED: ${errorMessage}`);
    return { status: 'failed', url, error: errorMessage }; // Vrátíme selhání
  }
}

// --- Hlavní část skriptu ---
async function main() {
  console.log("Spouštím odeslání testovací poznámky...");
  if (!noteContent) { console.error("Chyba: Chybí text zprávy!"); process.exit(1); }
  if (!BOT_NSEC) { console.error("Chyba: Chybí NSEC klíč!"); process.exit(1); }

  let event;
  try {
      const sk = nip19.decode(BOT_NSEC).data;
      const pk = getPublicKey(sk);
      event = finalizeEvent({
        kind: 1, created_at: Math.floor(Date.now() / 1000), tags: [], content: noteContent,
      }, sk);
      console.log(`Připravuji poznámku: ${noteContent}`);
  } catch (error) {
      console.error("Chyba při vytváření eventu (špatný NSEC klíč?):", error);
      process.exit(1);
  }

  console.log("Odesílám na relaye (čekám na odpověď od každého):");

  // Zde použijeme ten tvůj návrh: Spustíme 'publishToRelay' pro každý relay v poli
  // Použijeme 'Promise.allSettled', aby skript nespadl, i když jeden relay selže
  const results = await Promise.allSettled(
      RELAYS.map(relayUrl => publishToRelay(relayUrl, event))
  );
  
  // Spočítáme úspěchy
  const successCount = results.filter(r => r.status === 'fulfilled' && r.value.status === 'ok').length;

  console.log(`--- DOKONČENO ---`);
  console.log(`Poznámka odeslána (potvrzeno ${successCount} z ${RELAYS.length} relayů).`);
  
  pool.close(RELAYS); // Zavřeme všechna spojení
  process.exit(successCount > 0 ? 0 : 1); // Skončíme s úspěchem, pokud to přijal aspoň jeden
}

main();
