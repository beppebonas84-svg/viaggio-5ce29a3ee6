// Copia online cifrata: generata da strumenti/crea-online.js, non modificare a mano.
const SALE = "4e5834bc5ab9095dc5b201b8a5518d97";
const TIPI_CIFRATI = {"f2b2365ddd9db5fde02ada27826d0173":"image/jpeg","ad5706a5b33aaf0e37fd7d30486c7c6c":"image/jpeg","44f5ce0a01d89f69963db0807736635f":"text/javascript; charset=utf-8","bb34aad1b6ddd787cb7fd3d065f4e793":"text/css; charset=utf-8","28c3e3383f7923623dfa6bc8bcd06c8e":"application/json; charset=utf-8","d554b4586657b462590650eceeedb5c9":"application/json; charset=utf-8","bda1e6684a02dd4931ad716ff26709ba":"application/json; charset=utf-8","ea6879c8cf4935144cd7555bcd1a5e01":"text/html; charset=utf-8","5963f925d72f7e4a07648984ba95e26f":"text/css; charset=utf-8","0ec5444b8bd477bb11c4c0de6c82ed19":"text/css; charset=utf-8","53b4e283a0df7a5640cd13b5d5b73df0":"text/css; charset=utf-8","e087b06da22d4c71a06e9e00ca6b4bc4":"text/javascript; charset=utf-8","504ba8b4753b3a53c60628d77db41cba":"text/css; charset=utf-8","2468cfb44f361033155e800c2c2e446b":"text/javascript; charset=utf-8","dc7c09c2d1b9063f554b75f3d4bbd007":"text/css; charset=utf-8","444e4741f5c898bb4eaf6af85a29bf11":"text/javascript; charset=utf-8","26188ef56aae3b02bf59f5a16d48ceab":"text/javascript; charset=utf-8","7b513910e4c574a6db8ae34ea806c7fe":"text/javascript; charset=utf-8","7bc6ba204967bfb34a388aefe72ccab8":"text/javascript; charset=utf-8","bac4e1767981c80e92074c162d65dcb9":"text/javascript; charset=utf-8","8c16a110c4c1e8533c33d255d6c09a58":"image/png","a540d5cbef7be0cfaecafdb0bb4b8c1d":"image/png","7f05141263664c013fd6125a4d041b37":"image/png","c974193e34017dcdb710325c53461bb7":"image/png","d3749f4d1c77cba3391043047312c959":"image/png","bf26af760bf62fae3cf72d1f7ec6617b":"image/png","ed609eef361812682b8b955c5c73b117":"image/png","772f4c60116d35972ec5b8a7b32f2878":"image/png","4774900604eb7f6f9f94aca62840d475":"image/png","6b70938d1757cc5f38908319d0d706bb":"image/png","0945d3f71e11f58fd1ba399721d08fe5":"image/png","21d232995d70f77fb1d2fd6e7547ac98":"image/png","40145eb1739af148a8c914dfa153f815":"image/png","0067159bd4f6244652aa90118ca8d8eb":"image/png","9c4e9c3c2769737cfccb7cba45831de6":"image/png","cb3a790b6af24314ae6d9e2d5365f4a3":"image/png","eab9f0f0c5114092c8bed6dbb180a2cb":"image/png","7e510aa3292c85d2771ef9bb045b9790":"image/png","b3be8568c3cdda3ea35e4ef88c77e4bc":"image/png","b07452f0c89f548457c78c6d11f2dd5a":"image/png","456c003ff5a1a2b03a7078994dcd4dad":"image/png","f5c97cd2926ea03b175a875d6ec2258d":"text/calendar; charset=utf-8"};
const PUBBLICI_SW = ["vendor/leaflet/leaflet.js","vendor/leaflet/leaflet.css","vendor/leaflet/LICENSE","vendor/leaflet-rotate/leaflet-rotate.js","vendor/leaflet-rotate/LICENSE","vendor/protomaps/protomaps-leaflet.js","vendor/protomaps/LICENSE","dati/anteprima.pmtiles","dati/francia.pmtiles","dati/cartina.json","icon-180.png","icon-192.png","icon-512.png","icon-maskable-192.png","icon-maskable-512.png","manifest.webmanifest"];
let chiaveAes = null;
function leggiChiave() {
  return new Promise(ok => {
    try {
      const r = indexedDB.open("francia-chiave", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("k");
      r.onerror = () => ok(null);
      r.onsuccess = () => {
        try {
          const t = r.result.transaction("k").objectStore("k").get("aes");
          t.onsuccess = () => ok(t.result || null);
          t.onerror = () => ok(null);
        } catch { ok(null); }
      };
    } catch { ok(null); }
  });
}
function cancellaChiave() {
  chiaveAes = null;
  try { const r = indexedDB.open("francia-chiave", 1); r.onsuccess = () => r.result.transaction("k", "readwrite").objectStore("k").delete("aes"); } catch {}
}
async function chiave() {
  if (chiaveAes) return chiaveAes;
  const grezza = await leggiChiave();
  if (!grezza) return null;
  chiaveAes = await crypto.subtle.importKey("raw", grezza, "AES-GCM", false, ["decrypt"]);
  return chiaveAes;
}
async function hashNome(n) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SALE + ":" + n));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
async function blobCifrato(e, rel) {
  const scope = self.registration.scope;
  const url = new URL(rel, scope).href;
  const nomeCache = RISORSE_MAPPA.includes(rel) ? BASE_MAPPA : CACHE;
  const salvata = await caches.match(url, { cacheName: nomeCache });
  try {
    const controllo = new AbortController();
    const timer = salvata ? setTimeout(() => controllo.abort(), 3000) : null;
    const fresca = await fetch(url, { cache: "no-cache", signal: controllo.signal });
    if (timer) clearTimeout(timer);
    if (fresca.ok) {
      const copia = fresca.clone();
      e.waitUntil(caches.open(nomeCache).then(c => c.put(url, copia)).catch(() => {}));
      return fresca;
    }
  } catch {}
  return salvata || null;
}
async function decifra(risposta, k) {
  const tutto = new Uint8Array(await risposta.arrayBuffer());
  return crypto.subtle.decrypt({ name: "AES-GCM", iv: tutto.slice(0, 12) }, k, tutto.slice(12));
}
async function caricatore(e) {
  const url = new URL("index.html", self.registration.scope).href;
  try { const r = await fetch(url, { cache: "no-cache" }); if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(url, c)).catch(() => {})); return r; } } catch {}
  return (await caches.match(url, { cacheName: CACHE })) || Response.error();
}
self.addEventListener("fetch", e => {
  const richiesta = e.request;
  const url = new URL(richiesta.url);
  if (richiesta.method !== "GET" || url.origin !== self.location.origin) return;
  const scope = self.registration.scope;
  const radice = new URL(scope).pathname;
  if (!url.pathname.startsWith(radice)) return;
  const rel = decodeURIComponent(url.pathname.slice(radice.length));
  const pagina = richiesta.mode === "navigate" && (rel === "" || rel === "index.html");
  // Mappe e librerie pubbliche (e i blocchi ?parte/?scarica) restano al gestore originale qui sotto.
  if (!pagina && (PUBBLICI_SW.includes(rel) || url.search)) return;
  e.stopImmediatePropagation();
  e.respondWith((async () => {
    const nome = pagina ? "index.html" : rel;
    const h = await hashNome(nome);
    if (!pagina && !TIPI_CIFRATI[h]) return (await caches.match(richiesta)) || fetch(richiesta);
    const k = await chiave();
    if (!k) return pagina ? caricatore(e) : new Response("Serve la password", { status: 403 });
    const blob = await blobCifrato(e, "c/" + h + ".bin");
    if (!blob) return pagina ? caricatore(e) : Response.error();
    try {
      const chiaro = await decifra(blob, k);
      return new Response(chiaro, { headers: { "Content-Type": TIPI_CIFRATI[h], "Cache-Control": "no-store" } });
    } catch {
      cancellaChiave();
      return pagina ? caricatore(e) : new Response("Password non valida", { status: 403 });
    }
  })());
});

const CACHE = "francia-2026-v83";
const BASE_MAPPA = "francia-mappa-v15";
const RISORSE_MAPPA = [
  "vendor/protomaps/protomaps-leaflet.js", "c/44f5ce0a01d89f69963db0807736635f.bin", "c/bb34aad1b6ddd787cb7fd3d065f4e793.bin",
  "c/28c3e3383f7923623dfa6bc8bcd06c8e.bin", "c/d554b4586657b462590650eceeedb5c9.bin", "c/bda1e6684a02dd4931ad716ff26709ba.bin", "dati/anteprima.pmtiles", "dati/cartina.json"
];
const ESSENZIALI = [
  ...RISORSE_MAPPA,
  "c/ea6879c8cf4935144cd7555bcd1a5e01.bin", "c/5963f925d72f7e4a07648984ba95e26f.bin", "c/0ec5444b8bd477bb11c4c0de6c82ed19.bin", "c/53b4e283a0df7a5640cd13b5d5b73df0.bin", "c/e087b06da22d4c71a06e9e00ca6b4bc4.bin", "c/504ba8b4753b3a53c60628d77db41cba.bin", "c/2468cfb44f361033155e800c2c2e446b.bin", "c/dc7c09c2d1b9063f554b75f3d4bbd007.bin", "c/444e4741f5c898bb4eaf6af85a29bf11.bin", "c/26188ef56aae3b02bf59f5a16d48ceab.bin", "c/7b513910e4c574a6db8ae34ea806c7fe.bin", "c/7bc6ba204967bfb34a388aefe72ccab8.bin", "c/bac4e1767981c80e92074c162d65dcb9.bin",
  "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css", "vendor/leaflet-rotate/leaflet-rotate.js",
  "c/8c16a110c4c1e8533c33d255d6c09a58.bin",
  "c/a540d5cbef7be0cfaecafdb0bb4b8c1d.bin",
  "c/7f05141263664c013fd6125a4d041b37.bin",
  "c/c974193e34017dcdb710325c53461bb7.bin",
  "c/d3749f4d1c77cba3391043047312c959.bin",
  "c/bf26af760bf62fae3cf72d1f7ec6617b.bin",
  "c/ed609eef361812682b8b955c5c73b117.bin",
  "c/772f4c60116d35972ec5b8a7b32f2878.bin",
  "c/4774900604eb7f6f9f94aca62840d475.bin",
  "c/6b70938d1757cc5f38908319d0d706bb.bin",
  "c/0945d3f71e11f58fd1ba399721d08fe5.bin",
  "c/21d232995d70f77fb1d2fd6e7547ac98.bin",
  "c/40145eb1739af148a8c914dfa153f815.bin",
  "c/0067159bd4f6244652aa90118ca8d8eb.bin",
  "c/9c4e9c3c2769737cfccb7cba45831de6.bin",
  "c/cb3a790b6af24314ae6d9e2d5365f4a3.bin",
  "c/eab9f0f0c5114092c8bed6dbb180a2cb.bin",
  "c/7e510aa3292c85d2771ef9bb045b9790.bin", "c/b3be8568c3cdda3ea35e4ef88c77e4bc.bin",
  "c/b07452f0c89f548457c78c6d11f2dd5a.bin",
  "c/456c003ff5a1a2b03a7078994dcd4dad.bin",
  "c/ad5706a5b33aaf0e37fd7d30486c7c6c.bin",
  "c/f2b2365ddd9db5fde02ada27826d0173.bin",
  "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png"
];
const FACOLTATIVI = ["index.html", "manifest.webmanifest", "c/f5c97cd2926ea03b175a875d6ec2258d.bin"];

function rispostaValida(file, risposta) {
  const tipo = risposta?.headers.get("content-type")?.toLowerCase() || "";
  return risposta?.ok && !risposta.redirected && (file === "index.html" || !tipo.includes("text/html"));
}

// Sia all'installazione sia al tocco si usano solo i nomi locali elencati sopra.
async function salvaFile(soloMancanti) {
  const cache = await caches.open(CACHE);
  const mappe = await caches.open(BASE_MAPPA);
  const mancanti = [];
  await Promise.all([...ESSENZIALI, ...FACOLTATIVI].map(async file => {
    try {
      const url = new URL(file, self.registration.scope);
      const archivio = RISORSE_MAPPA.includes(file) ? mappe : cache;
      if (soloMancanti && rispostaValida(file, await archivio.match(url))) return;
      const risposta = await fetch(url, { cache: "reload" });
      if (!rispostaValida(file, risposta)) throw new Error("Risposta non valida " + risposta.status);
      await archivio.put(url, risposta);
    } catch (errore) {
      console.warn("File offline non salvato", file, errore);
      if (ESSENZIALI.includes(file)) mancanti.push(file);
    }
  }));
  return mancanti;
}

async function installa() {
  const mancanti = await salvaFile(false);
  if (mancanti.length) throw new Error("File indispensabili mancanti: " + mancanti.join(", "));
  await self.skipWaiting();
}

self.addEventListener("install", e => e.waitUntil(installa()));

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const chiavi = await caches.keys();
    await Promise.all(chiavi.filter(k => /^francia-(2026|mappa)-v\d+$/.test(k) &&
      k !== CACHE && k !== BASE_MAPPA).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", e => {
  const elenco = { cache: CACHE, file: ESSENZIALI, facoltativi: FACOLTATIVI, mappe: RISORSE_MAPPA, base: BASE_MAPPA };
  if (e.data === "file-offline") e.ports[0]?.postMessage(elenco);
  if (e.data === "prepara-offline" && e.ports[0]) {
    e.waitUntil(salvaFile(true).then(() => e.ports[0].postMessage(elenco),
      () => e.ports[0].postMessage(null)));
  }
});

// Il browser non può mettere risposte 206 in Cache Storage. La pagina conserva
// blocchi 200 verificati. Qui si leggono solo i blocchi toccati dalla richiesta.
function intervallo(range, totale) {
  if (!range) return [0, totale - 1];
  const m = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!m || (!m[1] && !m[2])) return null;
  const da = m[1] ? Number(m[1]) : Math.max(0, totale - Number(m[2]));
  const a = m[1] && m[2] ? Math.min(Number(m[2]), totale - 1) : totale - 1;
  return da <= a && da < totale ? [da, a] : null;
}
let indice;
async function cartina(req, piccola) {
  const nome = new URL("dati/francia.pmtiles", self.registration.scope);
  const base = await caches.open(BASE_MAPPA);
  const anteprima = piccola && await base.match(req.url);
  if (piccola && !anteprima) return new Response(null, {status: 503});
  indice ||= await (await base.match(new URL("dati/cartina.json", self.registration.scope))).json();
  const totale = piccola ? indice.anteprima : indice.bytes;
  const range = req.headers.get("Range");
  const limiti = intervallo(range, totale);
  const headers = new Headers({"Content-Type":"application/octet-stream", "Accept-Ranges":"bytes",
    "Cache-Control":"no-store", "ETag": '"' + (piccola ? "anteprima-v15" : indice.sha256) + '"'});
  if (!limiti) {
    headers.set("Content-Range", "bytes */" + totale);
    return new Response(null, {status:416, headers});
  }
  const [inizio, fine] = limiti;
  if (range) headers.set("Content-Range", `bytes ${inizio}-${fine}/${totale}`);
  headers.set("Content-Length", String(fine - inizio + 1));
  const opzioni = {status: range ? 206 : 200, headers};
  if (req.method === "HEAD") return new Response(null, opzioni);
  if (piccola) return new Response((await anteprima.blob()).slice(inizio, fine + 1), opzioni);
  const arch = await caches.open("francia-pm-" + indice.sha256);
  const parti = [];
  for (let i = Math.floor(inizio / indice.blocco); i <= Math.floor(fine / indice.blocco); i++) {
    nome.search = "?parte=" + i;
    const r = await arch.match(nome);
    if (!r || r.headers.get("X-SHA256") !== indice.parti[i]) return new Response(null, {status:503});
    const offset = i * indice.blocco;
    parti.push((await r.blob()).slice(Math.max(0, inizio - offset), fine + 1 - offset));
  }
  return new Response(new Blob(parti), opzioni);
}

// Solo risorse locali. Il download esplicito arriva al server anche se manca un blocco.
self.addEventListener("fetch", e => {
  const richiesta = e.request;
  const url = new URL(richiesta.url);
  // Le risposte di api.open-meteo.com (e ogni altra origine) vanno solo in rete: mai nella cache dell'app.
  // La pagina conserva da sola l'ultima previsione, con data e ora.
  if (url.hostname === "api.open-meteo.com") return;
  if (!["GET", "HEAD"].includes(richiesta.method) || url.origin !== self.location.origin) return;
  const scope = self.registration.scope;
  const piccola = url.pathname === new URL("dati/anteprima.pmtiles", scope).pathname;
  if (piccola || url.pathname === new URL("dati/francia.pmtiles", scope).pathname) {
    if (url.searchParams.has("scarica")) return;
    e.respondWith(cartina(richiesta, piccola).catch(() => new Response(null, {status:503})));
    return;
  }
  if (richiesta.method !== "GET") return;
  e.respondWith((async () => {
    const opzioni = { cacheName: RISORSE_MAPPA.some(f => new URL(f, scope).pathname === url.pathname) ? BASE_MAPPA : CACHE };
    // Rete prima (v71): con internet arriva subito l'ultima versione; senza rete, o se la rete
    // non risponde entro 3 secondi, si usa la copia salvata. "no-cache" chiede al server se il file
    // e' cambiato (risposta breve 304 se uguale), cosi' la cache HTTP di 10 minuti non ritarda nulla.
    const pagina = richiesta.mode === "navigate" &&
      (url.pathname === new URL(scope).pathname || url.pathname === new URL("index.html", scope).pathname);
    const chiave = pagina ? new URL("index.html", scope).href : richiesta;
    const conosciuto = pagina || ESSENZIALI.some(f => new URL(f, scope).pathname === url.pathname);
    const salvata = await caches.match(chiave, opzioni);
    if (conosciuto && !url.search) {
      try {
        const controllo = new AbortController();
        const timer = salvata ? setTimeout(() => controllo.abort(), 3000) : null;
        const fresca = await fetch(pagina ? chiave : richiesta.url, { cache: "no-cache", signal: controllo.signal });
        if (timer) clearTimeout(timer);
        if (fresca.ok) {
          const copia = fresca.clone();
          e.waitUntil(caches.open(opzioni.cacheName).then(c => c.put(chiave, copia)).catch(() => {}));
          return fresca;
        }
      } catch {}
      if (salvata) return salvata;
    }
    if (salvata) return salvata;
    try { return await fetch(richiesta); }
    catch {
      if (richiesta.mode === "navigate") return (await caches.match(new URL("index.html", scope).href, opzioni)) || Response.error();
      return Response.error();
    }
  })());
});
