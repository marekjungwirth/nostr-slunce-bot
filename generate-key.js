// Importujeme funkce pomocí 'require'
const { generateSecretKey, getPublicKey, nip19 } = require('nostr-tools');

try {
  // 1. Vygenerujeme náhodný soukromý klíč (v hex formátu)
  //    POUŽÍVÁME SPRÁVNÝ NÁZEV FUNKCE!
  const privateKeyHex = generateSecretKey(); 

  // 2. Odvodíme z něj veřejný klíč (taky v hex formátu)
  const publicKeyHex = getPublicKey(privateKeyHex);

  // 3. Převedeme je na NIP-19 formát (nsec a npub)
  const nsec = nip19.nsecEncode(privateKeyHex);
  const npub = nip19.npubEncode(publicKeyHex);

  // 4. Vypíšeme je do konzole
  console.log("-----------------------------------------");
  console.log("Nový Nostr klíč pro tvého bota:");
  console.log("-----------------------------------------");
  console.log(`Soukromý klíč (nsec): ${nsec}`);
  console.log(`Veřejný klíč (npub): ${npub}`);
  console.log("-----------------------------------------");
  console.log("⚠️ ULOŽ SI BEZPEČNĚ SVŮJ nsec KLÍČ! ⚠️");
  console.log("   (A smaž tento skript, až si klíč uložíš.)");
  console.log("-----------------------------------------");

} catch (error) {
  console.error("Došlo k chybě při generování klíčů:", error);
}
