global.WebSocket = require('ws');

// KROK 1: Oprava WebSocket! Musí to být úplně nahoře.
global.WebSocket = require('ws'); 

// Načteme potřebné knihovny
const { getPublicKey, nip19, finalizeEvent, SimplePool } = require('nostr-tools');
const fetch = require('node-fetch');

// --- Konfigurace ---
const BOT_NSEC = process.env.BOT_NOSTR_NSEC; 
const CR_LAT = 49.74; 
const CR_LNG = 15.34;
const RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.snort.social',
  'wss://nos.lol',
  'wss://relay.nostr.band'
];
// ------------------

// --- Funkce pro formátování času (stejná jako dřív) ---
function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours} hodin ${minutes} minut`;
}

// --- Funkce pro získání dat o slunci (stejná jako dřív) ---
async function getSunriseSunsetData(lat, lng) {
  const url = `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&formatted=0`;
  const tomorrowUrl = `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&formatted=0&date=tomorrow`;
  try {
    const [todayRes, tomorrowRes] = await Promise.all([fetch(url), fetch(tomorrowUrl)]);
    if (!todayRes.ok || !tomorrowRes.ok) throw new Error(`Chyba API (HTTP Status)`);
    const [todayData, tomorrowData] = await Promise.all([todayRes.json(), tomorrowRes.json()]);
    if (todayData.status !== 'OK' || tomorrowData.status !== 'OK') throw new Error(`Chyba API (Status not OK)`);

    const sunriseDate = new Date(todayData.results.sunrise);
    const sunsetDate = new Date(todayData.results.sunset);
    const nextSunriseDate = new Date(tomorrowData.results.sunrise);

    const sunriseTime = sunriseDate.toLocaleTimeString('cs-CZ', { timeZone: 'Europe/Prague', hour: '2-digit', minute: '2-digit' });
    const sunsetTime = sunsetDate.toLocaleTimeString('cs-CZ', { timeZone: 'Europe/Prague', hour: '2-digit', minute: '2-digit' });
    const nextSunriseTime = nextSunriseDate.toLocaleTimeString('cs-CZ', { timeZone: 'Europe/Prague', hour: '2-digit', minute: '2-digit' });
    
    const dayLengthSeconds = parseInt(todayData.results.day_length, 10);
    const nightLengthSeconds = Math.round((nextSunriseDate.getTime() - sunsetDate.getTime()) / 1000);

    return { sunriseTime, sunsetTime, dayLengthSeconds, nightLengthSeconds, nextSunriseTime, sunriseDate, sunsetDate }; 
  } catch (error) {
    console.error(`[${new Date().toLocaleString('cs-CZ')}] Chyba při získávání dat o slunci:`, error.message);
    return null;
  }
}

// --- NOVÁ FUNKČNÍ LOGIKA ODESÍLÁNÍ ---

// Vytvoříme jeden SimplePool, aby spravoval všechna připojení
const pool = new SimplePool();

/**
 * Funkce pro odeslání na JEDEN relay (ta, co fungovala)
 */
async function publishToRelay(url, eventToPublish) {
  let relay;
  try {
    relay = await pool.ensureRelay(url); 
    console.log(`[${url}] Připojeno. Odesílám...`);
    await relay.publish(eventToPublish);
    console.log(`[${url}] ✅ OK - Přijato.`);
    return { status: 'ok', url };
  } catch (error) {
    const errorMessage = error.message || error.toString();
    console.log(`[${url}] ❌ FAILED: ${errorMessage}`);
    return { status: 'failed', url, error: errorMessage };
  }
}

/**
 * Hlavní funkce pro publikování, která volá tu malou
 */
async function publishNote(nsec, content) {
    if (!nsec) { console.error("Chyba: Chybí NSEC klíč!"); return 1; }
    if (!content) { console.error("Chyba: Chybí text zprávy!"); return 1; }
    
    let event;
    try {
        const sk = nip19.decode(nsec).data;
        const pk = getPublicKey(sk);
        event = finalizeEvent({
          kind: 1, created_at: Math.floor(Date.now() / 1000), tags: [['t', 'slunce'], ['t', 'cesko']], content: content,
        }, sk);
        console.log(`Připravuji poznámku: ${content.split('\n')[0]}...`);
    } catch (error) {
        console.error("Chyba při vytváření eventu (špatný NSEC klíč?):", error);
        return 1;
    }

    console.log("Odesílám na relaye (čekám na odpověď od každého):");

    // Zde je ten JEDEN SPRÁVNÝ blok
    const results = await Promise.allSettled(
        RELAYS.map(relayUrl => publishToRelay(relayUrl, event))
    );
    
    const successCount = results.filter(r => r.status === 'fulfilled' && r.value.status === 'ok').length;

    console.log(`--- DOKONČENO ---`);
    console.log(`Poznámka odeslána (potvrzeno ${successCount} z ${RELAYS.length} relayů).`);
    
    return successCount > 0 ? 0 : 1; // Vrátíme úspěch, jen pokud to přijal aspoň jeden
}

// --- Hlavní část skriptu (z bota, co jsme opustili) ---
async function main() {
  const reportType = process.argv[2]; 
  if (reportType !== 'sunrise' && reportType !== 'sunset') {
    console.error("Chyba: Spuštěno bez argumentu 'sunrise' nebo 'sunset'.");
    process.exit(1);
  }

  console.log(`[${new Date().toLocaleString('cs-CZ', { timeZone: 'Europe/Prague' })}] Spouštím hlášení: ${reportType}...`);
  const sunData = await getSunriseSunsetData(CR_LAT, CR_LNG);

  if (sunData) {
    const currentTime = new Date().toLocaleTimeString('cs-CZ', { timeZone: 'Europe/Prague', hour: '2-digit', minute: '2-digit' });
    let noteContent = '';

    if (reportType === 'sunrise') {
      const dayDuration = formatDuration(sunData.dayLengthSeconds);
      noteContent = `Dobré ráno, je právě ${currentTime} a zrovna jsem vyšlo! ☀️\n\nDen potrvá ${dayDuration} a zapadnu v ${sunData.sunsetTime}.\n\nUžívejte den a štosujte saty! 💛 #vychodslunce #cesko`;
    } else { // reportType === 'sunset'
      const nightDuration = formatDuration(sunData.nightLengthSeconds);
      noteContent = `Dobrý večer, je právě ${currentTime} a zrovna jsem zapadlo! 🌙\n\nNoc potrvá ${nightDuration} a vrátím se v ${sunData.nextSunriseTime}.\n\nOdpočiňte si a nezapomeňte, že peníze nejsou všechno! 💛 #zapadslunce #cesko`;
    }
    
    const exitCode = await publishNote(BOT_NSEC, noteContent);
    console.log("Hlášení dokončeno.");
    process.exit(exitCode);

  } else {
    console.log("Nepodařilo se získat data o slunci, nic neposílám.");
    process.exit(1);
  }
}

// Spustíme hlavní funkci a pak zavřeme pool
main().finally(() => {
    pool.close(RELAYS);
});
