/**
 * Download all 78 Rider-Waite-Smith tarot card images from Wikimedia Commons.
 * Images are public domain (published 1909, artist Pamela Colman Smith).
 *
 * Usage: node scripts/download-card-images.js
 *
 * Uses Wikimedia API to resolve actual image URLs (avoids MD5 hash guessing).
 * Saves to public/cards/ with paths matching the database image_key format.
 */

const fs = require("fs");
const path = require("path");
const https = require("https");

const OUT_DIR = path.join(__dirname, "..", "public", "cards");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// All 78 Wikimedia filenames mapped to local output paths
// Wikimedia uses underscores in URLs but spaces in titles
const CARDS = [
  // ── Major Arcana (0-21) ──
  { wiki: "RWS_Tarot_00_Fool.jpg", local: "major/00-fool.jpg" },
  { wiki: "RWS_Tarot_01_Magician.jpg", local: "major/01-magician.jpg" },
  { wiki: "RWS_Tarot_02_High_Priestess.jpg", local: "major/02-high-priestess.jpg" },
  { wiki: "RWS_Tarot_03_Empress.jpg", local: "major/03-empress.jpg" },
  { wiki: "RWS_Tarot_04_Emperor.jpg", local: "major/04-emperor.jpg" },
  { wiki: "RWS_Tarot_05_Hierophant.jpg", local: "major/05-hierophant.jpg" },
  { wiki: "RWS_Tarot_06_Lovers.jpg", local: "major/06-lovers.jpg" },
  { wiki: "RWS_Tarot_07_Chariot.jpg", local: "major/07-chariot.jpg" },
  { wiki: "RWS_Tarot_08_Strength.jpg", local: "major/08-strength.jpg" },
  { wiki: "RWS_Tarot_09_Hermit.jpg", local: "major/09-hermit.jpg" },
  { wiki: "RWS_Tarot_10_Wheel_of_Fortune.jpg", local: "major/10-wheel-of-fortune.jpg" },
  { wiki: "RWS_Tarot_11_Justice.jpg", local: "major/11-justice.jpg" },
  { wiki: "RWS_Tarot_12_Hanged_Man.jpg", local: "major/12-hanged-man.jpg" },
  { wiki: "RWS_Tarot_13_Death.jpg", local: "major/13-death.jpg" },
  { wiki: "RWS_Tarot_14_Temperance.jpg", local: "major/14-temperance.jpg" },
  { wiki: "RWS_Tarot_15_Devil.jpg", local: "major/15-devil.jpg" },
  { wiki: "RWS_Tarot_16_Tower.jpg", local: "major/16-tower.jpg" },
  { wiki: "RWS_Tarot_17_Star.jpg", local: "major/17-star.jpg" },
  { wiki: "RWS_Tarot_18_Moon.jpg", local: "major/18-moon.jpg" },
  { wiki: "RWS_Tarot_19_Sun.jpg", local: "major/19-sun.jpg" },
  { wiki: "RWS_Tarot_20_Judgement.jpg", local: "major/20-judgement.jpg" },
  { wiki: "RWS_Tarot_21_World.jpg", local: "major/21-world.jpg" },
  // ── Minor: Cups (1-14) ──
  { wiki: "Cups01.jpg", local: "minor/cups/01-ace.jpg" },
  { wiki: "Cups02.jpg", local: "minor/cups/02-two.jpg" },
  { wiki: "Cups03.jpg", local: "minor/cups/03-three.jpg" },
  { wiki: "Cups04.jpg", local: "minor/cups/04-four.jpg" },
  { wiki: "Cups05.jpg", local: "minor/cups/05-five.jpg" },
  { wiki: "Cups06.jpg", local: "minor/cups/06-six.jpg" },
  { wiki: "Cups07.jpg", local: "minor/cups/07-seven.jpg" },
  { wiki: "Cups08.jpg", local: "minor/cups/08-eight.jpg" },
  { wiki: "Cups09.jpg", local: "minor/cups/09-nine.jpg" },
  { wiki: "Cups10.jpg", local: "minor/cups/10-ten.jpg" },
  { wiki: "Cups11.jpg", local: "minor/cups/11-page.jpg" },
  { wiki: "Cups12.jpg", local: "minor/cups/12-knight.jpg" },
  { wiki: "Cups13.jpg", local: "minor/cups/13-queen.jpg" },
  { wiki: "Cups14.jpg", local: "minor/cups/14-king.jpg" },
  // ── Minor: Wands (1-14) ──
  { wiki: "Wands01.jpg", local: "minor/wands/01-ace.jpg" },
  { wiki: "Wands02.jpg", local: "minor/wands/02-two.jpg" },
  { wiki: "Wands03.jpg", local: "minor/wands/03-three.jpg" },
  { wiki: "Wands04.jpg", local: "minor/wands/04-four.jpg" },
  { wiki: "Wands05.jpg", local: "minor/wands/05-five.jpg" },
  { wiki: "Wands06.jpg", local: "minor/wands/06-six.jpg" },
  { wiki: "Wands07.jpg", local: "minor/wands/07-seven.jpg" },
  { wiki: "Wands08.jpg", local: "minor/wands/08-eight.jpg" },
  { wiki: "Tarot_Nine_of_Wands.jpg", local: "minor/wands/09-nine.jpg" }, // Wikimedia: "Tarot Nine of Wands.jpg"
  { wiki: "Wands10.jpg", local: "minor/wands/10-ten.jpg" },
  { wiki: "Wands11.jpg", local: "minor/wands/11-page.jpg" },
  { wiki: "Wands12.jpg", local: "minor/wands/12-knight.jpg" },
  { wiki: "Wands13.jpg", local: "minor/wands/13-queen.jpg" },
  { wiki: "Wands14.jpg", local: "minor/wands/14-king.jpg" },
  // ── Minor: Swords (1-14) ──
  { wiki: "Swords01.jpg", local: "minor/swords/01-ace.jpg" },
  { wiki: "Swords02.jpg", local: "minor/swords/02-two.jpg" },
  { wiki: "Swords03.jpg", local: "minor/swords/03-three.jpg" },
  { wiki: "Swords04.jpg", local: "minor/swords/04-four.jpg" },
  { wiki: "Swords05.jpg", local: "minor/swords/05-five.jpg" },
  { wiki: "Swords06.jpg", local: "minor/swords/06-six.jpg" },
  { wiki: "Swords07.jpg", local: "minor/swords/07-seven.jpg" },
  { wiki: "Swords08.jpg", local: "minor/swords/08-eight.jpg" },
  { wiki: "Swords09.jpg", local: "minor/swords/09-nine.jpg" },
  { wiki: "Swords10.jpg", local: "minor/swords/10-ten.jpg" },
  { wiki: "Swords11.jpg", local: "minor/swords/11-page.jpg" },
  { wiki: "Swords12.jpg", local: "minor/swords/12-knight.jpg" },
  { wiki: "Swords13.jpg", local: "minor/swords/13-queen.jpg" },
  { wiki: "Swords14.jpg", local: "minor/swords/14-king.jpg" },
  // ── Minor: Pentacles (1-14) ──
  { wiki: "Pents01.jpg", local: "minor/pentacles/01-ace.jpg" },
  { wiki: "Pents02.jpg", local: "minor/pentacles/02-two.jpg" },
  { wiki: "Pents03.jpg", local: "minor/pentacles/03-three.jpg" },
  { wiki: "Pents04.jpg", local: "minor/pentacles/04-four.jpg" },
  { wiki: "Pents05.jpg", local: "minor/pentacles/05-five.jpg" },
  { wiki: "Pents06.jpg", local: "minor/pentacles/06-six.jpg" },
  { wiki: "Pents07.jpg", local: "minor/pentacles/07-seven.jpg" },
  { wiki: "Pents08.jpg", local: "minor/pentacles/08-eight.jpg" },
  { wiki: "Pents09.jpg", local: "minor/pentacles/09-nine.jpg" },
  { wiki: "Pents10.jpg", local: "minor/pentacles/10-ten.jpg" },
  { wiki: "Pents11.jpg", local: "minor/pentacles/11-page.jpg" },
  { wiki: "Pents12.jpg", local: "minor/pentacles/12-knight.jpg" },
  { wiki: "Pents13.jpg", local: "minor/pentacles/13-queen.jpg" },
  { wiki: "Pents14.jpg", local: "minor/pentacles/14-king.jpg" },
];

/**
 * Use Wikimedia API to resolve actual image URLs for a batch of filenames.
 * Returns Map<wikiFilename, imageUrl>.
 */
function resolveImageUrls(filenames) {
  return new Promise((resolve, reject) => {
    // API accepts up to 50 titles per request
    const titles = filenames.map((f) => `File:${f}`).join("|");
    const apiUrl =
      `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(titles)}&prop=imageinfo&iiprop=url&format=json`;

    https
      .get(apiUrl, { headers: { "User-Agent": "TarotVN/1.0 (tarot card app)" } }, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            const json = JSON.parse(data);
            const pages = json.query?.pages || {};
            const urlMap = new Map();
            for (const page of Object.values(pages)) {
              if (page.imageinfo?.[0]?.url) {
                // Extract filename from title "File:Cups01.jpg" -> "Cups01.jpg"
                // Normalize: API returns spaces, our CARDS array uses underscores
                const filename = page.title.replace("File:", "").replace(/ /g, "_");
                urlMap.set(filename, page.imageinfo[0].url);
              }
            }
            resolve(urlMap);
          } catch (e) {
            reject(e);
          }
        });
      })
      .on("error", reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const dir = path.dirname(dest);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    function doRequest(requestUrl, redirectsLeft) {
      const mod = requestUrl.startsWith("https") ? https : require("http");
      mod
        .get(
          requestUrl,
          { headers: { "User-Agent": "TarotVN/1.0 (tarot card app)" } },
          (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
              if (redirectsLeft <= 0) return reject(new Error("Too many redirects"));
              return doRequest(res.headers.location, redirectsLeft - 1);
            }
            if (res.statusCode !== 200) {
              res.resume(); // drain
              return reject(new Error(`HTTP ${res.statusCode}`));
            }
            const ws = fs.createWriteStream(dest);
            res.pipe(ws);
            ws.on("finish", () => ws.close(resolve));
            ws.on("error", reject);
          }
        )
        .on("error", reject);
    }
    doRequest(url, 3);
  });
}

async function main() {
  console.log(`Downloading ${CARDS.length} card images to ${OUT_DIR}...\n`);

  // Filter to only cards we haven't downloaded yet
  const needed = CARDS.filter((c) => !fs.existsSync(path.join(OUT_DIR, c.local)));
  const alreadyHave = CARDS.length - needed.length;
  if (alreadyHave > 0) console.log(`  Skipping ${alreadyHave} already downloaded.\n`);

  if (needed.length === 0) {
    console.log("All images already downloaded!");
    return;
  }

  // Resolve URLs in batches of 50 (API limit)
  console.log("  Resolving image URLs via Wikimedia API...");
  const urlMap = new Map();
  for (let i = 0; i < needed.length; i += 50) {
    const batch = needed.slice(i, i + 50).map((c) => c.wiki);
    const resolved = await resolveImageUrls(batch);
    for (const [k, v] of resolved) urlMap.set(k, v);
    if (i + 50 < needed.length) await sleep(1000);
  }
  console.log(`  Resolved ${urlMap.size} URLs.\n`);

  let ok = 0;
  let fail = 0;

  for (const card of needed) {
    const url = urlMap.get(card.wiki);
    if (!url) {
      console.error(`  MISS ${card.wiki} (not found in API)`);
      fail++;
      continue;
    }

    const dest = path.join(OUT_DIR, card.local);
    try {
      await downloadFile(url, dest);
      const size = fs.statSync(dest).size;
      console.log(`  OK   ${card.local} (${(size / 1024).toFixed(0)}KB)`);
      ok++;
    } catch (err) {
      console.error(`  FAIL ${card.local}: ${err.message}`);
      fail++;
    }
    await sleep(3000); // be polite to Wikimedia
  }

  console.log(`\nDone: ${ok} downloaded, ${fail} failed, ${alreadyHave} skipped`);
  console.log(`Total: ${ok + alreadyHave}/${CARDS.length} images available`);
}

main().catch(console.error);
