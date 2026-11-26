// ====== CONFIG ======
// Supabase vide = mode démo (données stockées dans le navigateur seulement).
const CONFIG = {
  SUPABASE_URL: "https://ftrzyxrcnavuzmttvfcq.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ0cnp5eHJjbmF2dXptdHR2ZmNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3MTE5MDQsImV4cCI6MjExMTI4NzkwNH0.folRbeUuLwDrrWuPriPDgAY9dYywX4xu3TJUCKThXlk",
  // Texte affiché au moment du paiement : remplacez par vos coordonnées réelles.
  PAYMENT_INFO: "Virement à : [Votre nom] — IBAN / numéro de carte : [à remplacer]. Indiquez votre e-mail en référence."
};

const LEVELS = { deb: "Débutant (A1–A2)", int: "Intermédiaire (B1–B2)", av: "Avancé (C1)" };
const COURSES = {
  deb1: { l: "deb", t: "Français pour débutants", d: "A1 · 10 séances d’1 h", price: 120, p: "Sons, présentations, vie quotidienne : vos premières phrases dès la première séance." },
  deb2: { l: "deb", t: "Premières conversations", d: "A2 · 10 séances d’1 h", price: 130, p: "Parler de soi, voyager, commander : des dialogues guidés pour gagner en assurance." },
  int1: { l: "int", t: "Grammaire et expression", d: "B1 · 12 séances d’1 h", price: 150, p: "Temps du passé, conditionnel, connecteurs : écrire et parler avec précision." },
  int2: { l: "int", t: "Préparation TCF Canada", d: "B1–B2 · 12 séances", price: 180, p: "Compréhension, expression, simulations chronométrées et corrections détaillées." },
  av1:  { l: "av",  t: "DELF B2 et DALF C1", d: "B2–C1 · 12 séances", price: 200, p: "Méthode par épreuve, banque de sujets et entraînement à l’oral." },
  av2:  { l: "av",  t: "Conversation avancée et débat", d: "C1 · 10 séances d’1 h", price: 170, p: "Argumenter, nuancer, débattre : fluidité et richesse du vocabulaire." }
};
const GROUP = { A1: "deb", A2: "deb", B1: "int", B2: "int", C1: "av" };
const ST = { pending: "En attente de validation", paid: "✓ Inscrit", rejected: "Refusé" };

// [question, choix, index de la bonne réponse]
const Q = [
  ["Je ___ étudiante.", ["suis", "es", "est", "sommes"], 0],
  ["Elle ___ deux frères.", ["a", "as", "ai", "ont"], 0],
  ["Hier, je ___ au marché.", ["vais", "suis allé", "ai allé", "allais"], 1],
  ["Demain, je vais ___ une pizza.", ["mange", "mangé", "manger", "mangeons"], 2],
  ["Quand j’étais petit, je ___ au foot chaque week-end.", ["joue", "jouais", "ai joué", "jouerai"], 1],
  ["Si j’avais le temps, je ___ plus.", ["voyagerai", "voyage", "voyagerais", "voyageais"], 2],
  ["Le livre ___ je t’ai parlé est excellent.", ["que", "qui", "où", "dont"], 3],
  ["Il faut que tu ___ ton travail avant demain.", ["finis", "finisses", "finiras", "finir"], 1],
  ["Bien qu’il ___ fatigué, il a continué.", ["est", "soit", "sera", "était"], 1],
  ["Elle m’a dit qu’elle ___ déjà vu ce film.", ["a", "aura", "avait", "eut"], 2],
  ["Je doute qu’il ___ la vérité.", ["dit", "dira", "disait", "dise"], 3],
  ["Une fois le rapport ___, nous déciderons.", ["lire", "lit", "lisant", "lu"], 3]
];
const levelOf = s => s <= 2 ? "A1" : s <= 4 ? "A2" : s <= 7 ? "B1" : s <= 10 ? "B2" : "C1";

const EIFFEL = `<svg class="eiffel" viewBox="0 0 200 300" role="img" aria-label="Illustration de la tour Eiffel">
<rect x="0" y="0" width="200" height="300" rx="16" fill="#cfe2f7"/><circle cx="160" cy="48" r="20" fill="#f6f8fb"/>
<g fill="#14233b" stroke="#14233b" stroke-linejoin="round">
<path d="M100 14V62" stroke-width="3" fill="none"/>
<polygon points="93,62 107,62 115,138 85,138" stroke-width="1"/>
<rect x="78" y="136" width="44" height="7" stroke-width="1"/>
<polygon points="85,143 115,143 130,208 70,208" stroke-width="1"/>
<rect x="64" y="206" width="72" height="8" stroke-width="1"/>
<polygon points="68,214 90,214 78,284 40,284" stroke-width="1"/>
<polygon points="132,214 110,214 122,284 160,284" stroke-width="1"/>
<rect x="30" y="282" width="140" height="6" stroke-width="1"/></g>
<path d="M90 214Q100 262 110 214Z" fill="#cfe2f7"/>
<g stroke="#cfe2f7" stroke-width="1.5" fill="none"><path d="M88 66L112 134M112 66L88 134M80 148L120 204M120 148L80 204"/></g></svg>`;

// ====== helpers ======
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LS = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k) || "null") : localStorage.setItem(k, JSON.stringify(v));
const eur = n => n + " €";
const cart = () => (LS("fs_cart") || []).filter(c => COURSES[c]);
let U = null;

// ====== API : mode démo (localStorage) ======
const demo = {
  async user() { return LS("fs_sess"); },
  async signUp(name, email, pw) {
    const u = LS("fs_users") || {};
    if (u[email]) throw Error("Cet e-mail est déjà inscrit.");
    u[email] = { id: email, email, name, pw }; LS("fs_users", u);
    LS("fs_sess", { id: email, email, name }); return true;
  },
  async signIn(email, pw) {
    const u = (LS("fs_users") || {})[email];
    if (!u || u.pw !== pw) throw Error("E-mail ou mot de passe incorrect.");
    LS("fs_sess", { id: u.id, email, name: u.name });
  },
  async signOut() { LS("fs_sess", null); },
  async orders() { return LS("fs_ord_" + (await this.user()).id) || []; },
  async createOrder(o) {
    const k = "fs_ord_" + (await this.user()).id, l = LS(k) || [];
    l.push({ id: Date.now(), status: "pending", items: o.items, total: o.total, email: o.email, receipt: o.file.name, created_at: new Date().toISOString() });
    LS(k, l);
  },
  async saveResult(r) { LS("fs_res_" + (await this.user()).id, r); },
  async result() { return LS("fs_res_" + (await this.user()).id); }
};

// ====== API : Supabase ======
const sb = CONFIG.SUPABASE_URL ? supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY) : null;
const live = {
  async user() {
    const { data } = await sb.auth.getUser(), u = data.user;
    return u && { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || u.email };
  },
  async signUp(name, email, pw) {
    const { data, error } = await sb.auth.signUp({ email, password: pw, options: { data: { name } } });
    if (error) throw error; return !!data.session;
  },
  async signIn(email, pw) { const { error } = await sb.auth.signInWithPassword({ email, password: pw }); if (error) throw error; },
  async signOut() { await sb.auth.signOut(); },
  async orders() {
    const { data, error } = await sb.from("orders").select("id,status,total,created_at,order_items(course)").order("created_at", { ascending: false });
    if (error) throw error;
    return data.map(o => ({ ...o, items: o.order_items.map(i => i.course) }));
  },
  async createOrder(o) {
    const u = await this.user(), path = `${u.id}/${Date.now()}-${o.file.name.replace(/[^\w.-]/g, "_")}`;
    const up = await sb.storage.from("receipts").upload(path, o.file);
    if (up.error) throw up.error;
    const { data, error } = await sb.from("orders").insert({ email: o.email, total: o.total, receipt_path: path }).select("id").single();
    if (error) throw error;
    const r = await sb.from("order_items").insert(o.items.map(c => ({ order_id: data.id, course: c })));
    if (r.error) throw r.error;
  },
  async saveResult(r) { const { error } = await sb.from("placement_results").insert(r); if (error) throw error; },
  async result() {
    const { data } = await sb.from("placement_results").select("score,level").order("created_at", { ascending: false }).limit(1);
    return (data && data[0]) || null;
  }
};
const api = sb ? live : demo;

// ====== composants ======
const view = html => { $("#view").innerHTML = html; };
const stateMap = orders => {
  const m = {};
  orders.forEach(o => o.status !== "rejected" && o.items.forEach(c => { if (m[c] !== "paid") m[c] = o.status; }));
  return m;
};
function courseCard(id, st) {
  const c = COURSES[id], s = st[id];
  const act = s ? `<span class="tag ${s === "paid" ? "ok" : ""}">${ST[s]}</span>`
    : cart().includes(id) ? '<a class="tag" href="#/cart">✓ Dans le panier</a>'
    : `<button class="btn alt" data-add="${id}">Ajouter au panier</button>`;
  return `<article class="course"><h3>${c.t}</h3><p>${c.p}</p><span class="tag">${c.d}</span><strong class="price">${eur(c.price)}</strong>${act}</article>`;
}
const cardsFor = (ids, st) => `<div class="grid">${ids.map(c => courseCard(c, st)).join("")}</div>`;
const idsOf = l => Object.keys(COURSES).filter(c => COURSES[c].l === l);
function navHTML() {
  const n = cart().length, cartLink = `<a href="#/cart">Panier${n ? " (" + n + ")" : ""}</a>`;
  return (U ? '<a href="#/panel">Mon espace</a> <a href="#/out">Déconnexion</a>' : '<a href="#/login">Connexion</a> <a href="#/signup">Inscription</a>') + " " + cartLink;
}

// ====== vues ======
function authView(mode) {
  const up = mode === "signup";
  view(`<div class="card"><h2>${up ? "Créer un compte" : "Connexion"}</h2>
    ${sb ? "" : '<p class="note">Mode démo : les comptes restent dans ce navigateur. Connectez Supabase pour de vrais comptes.</p>'}
    <form id="af">
      ${up ? '<div><label for="nm">Prénom et nom</label><input id="nm" required autocomplete="name"></div>' : ""}
      <div><label for="em">E-mail</label><input id="em" type="email" required autocomplete="email"></div>
      <div><label for="pw">Mot de passe (6 caractères minimum)</label><input id="pw" type="password" minlength="6" required autocomplete="${up ? "new-password" : "current-password"}"></div>
      <p class="err" id="er" role="alert"></p>
      <button class="btn" type="submit">${up ? "Créer mon compte" : "Me connecter"}</button>
    </form>
    <p style="margin-top:1rem;font-size:1rem">${up ? 'Déjà un compte ? <a href="#/login">Connexion</a>' : 'Pas de compte ? <a href="#/signup">Créer un compte</a>'}</p></div>`);
  $("#af").onsubmit = async e => {
    e.preventDefault();
    try {
      const ok = up ? await api.signUp($("#nm").value.trim(), $("#em").value.trim(), $("#pw").value) : (await api.signIn($("#em").value.trim(), $("#pw").value), true);
      if (!ok) { $("#er").textContent = "Compte créé. Confirmez votre e-mail, puis connectez-vous."; return; }
      const next = sessionStorage.getItem("fs_next") || "#/panel"; sessionStorage.removeItem("fs_next");
      location.hash = next; route();
    } catch (x) { $("#er").textContent = x.message; }
  };
}

async function panelView() {
  const [orders, res] = await Promise.all([api.orders(), api.result()]), st = stateMap(orders);
  const mine = Object.keys(st), others = Object.keys(COURSES).filter(c => !st[c]);
  const rec = res ? idsOf(GROUP[res.level]) : [];
  view(`<h2>Bonjour, ${esc(U.name)}</h2>
    <div class="card wide" style="margin-bottom:2rem">
      <h3 style="margin-bottom:.8rem">Mon niveau</h3>
      ${res ? `<div class="level">${res.level}</div><p style="margin:.6rem 0 1rem">Score : ${res.score}/${Q.length}. Classes conseillées : ${rec.map(c => COURSES[c].t).join(", ")}.</p><a class="btn alt" href="#/test">Refaire le test</a>`
            : '<p style="margin-bottom:1rem">Vous n’avez pas encore passé le test de niveau.</p><a class="btn" href="#/test">Passer le test (3 minutes)</a>'}
    </div>
    <h3 style="margin-bottom:.6rem">Mes cours</h3>
    ${mine.length ? mine.map(c => `<div class="row"><div><strong>${COURSES[c].t}</strong><br><span class="tag">${COURSES[c].d}</span></div><span class="tag ${st[c] === "paid" ? "ok" : ""}">${ST[st[c]]}</span></div>`).join("")
                  : '<p>Vous n’êtes inscrit à aucun cours. Ajoutez-en un au panier.</p>'}
    ${mine.some(c => st[c] === "pending") ? '<p class="note" style="margin-top:1rem">Votre reçu est en cours de vérification. Le cours passe à « Inscrit » dès qu’il est validé.</p>' : ""}
    ${others.length ? `<h3 style="margin:2.2rem 0 1.2rem">Autres cours</h3>${cardsFor(others, st)}` : ""}`);
}

function testView() {
  let i = 0, score = 0, pick = null;
  const draw = () => {
    const [q, o] = Q[i];
    view(`<div class="card"><p class="tag">Question ${i + 1} sur ${Q.length}</p>
      <div class="bar"><i style="width:${i / Q.length * 100}%"></i></div>
      <h3 style="font-size:1.4rem">${esc(q)}</h3>
      <div class="opts">${o.map((t, k) => `<button class="opt" data-k="${k}">${esc(t)}</button>`).join("")}</div>
      <button class="btn" id="nx" disabled>${i === Q.length - 1 ? "Voir mon résultat" : "Suivant"}</button></div>`);
    document.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      pick = +b.dataset.k; document.querySelectorAll(".opt").forEach(x => x.classList.toggle("sel", x === b)); $("#nx").disabled = false;
    });
    $("#nx").onclick = async () => {
      if (pick === Q[i][2]) score++; pick = null; i++;
      if (i < Q.length) return draw();
      const level = levelOf(score), ids = idsOf(GROUP[level]);
      let st = {};
      if (U) { try { await api.saveResult({ score, level }); st = stateMap(await api.orders()); } catch (e) { /* résultat affiché quand même */ } }
      view(`<div class="two"><div class="card"><p class="tag">Votre niveau estimé</p><div class="level">${level}</div>
        <p style="margin:.8rem 0 1rem">Score : ${score}/${Q.length}. Voici les deux classes qui vous correspondent : niveau <strong>${LEVELS[GROUP[level]]}</strong>.</p>
        ${U ? '<a class="btn alt" href="#/panel">Voir mon espace</a>' : '<p style="font-size:1rem">Créez un compte pour enregistrer ce résultat.</p><a class="btn alt" href="#/signup">Créer un compte</a>'}</div>${EIFFEL}</div>
        <h3 style="margin:2.2rem 0 1.2rem">Classes proposées</h3>${cardsFor(ids, st)}`);
    };
  };
  view(`<div class="two"><div class="card"><h2>Test de niveau</h2><p style="margin-bottom:1.2rem">${Q.length} questions de grammaire, du niveau A1 au C1. Choisissez la bonne réponse. À la fin, vous recevez deux classes adaptées à votre niveau. Ce test donne une estimation, pas un diplôme.</p><button class="btn" id="go">Commencer</button></div>${EIFFEL}</div>`);
  $("#go").onclick = draw;
}

function cartView() {
  const items = cart(), total = items.reduce((s, c) => s + COURSES[c].price, 0);
  if (!items.length) return view('<div class="card"><h2>Votre panier est vide</h2><p style="margin-bottom:1rem">Choisissez une classe pour commencer.</p><a class="btn" href="#/cours">Voir les classes</a></div>');
  view(`<h2>Mon panier</h2>
    <div class="card wide">${items.map(c => `<div class="row"><div><strong>${COURSES[c].t}</strong><br><span class="tag">${COURSES[c].d}</span></div><div><strong>${eur(COURSES[c].price)}</strong> <button class="link" data-rm="${c}">Retirer</button></div></div>`).join("")}
      <div class="row"><strong>Total</strong><strong class="level" style="font-size:1.6rem">${eur(total)}</strong></div></div>
    <div class="card wide" style="margin-top:1.5rem">${U ? `<h3 style="margin-bottom:.8rem">Finaliser la commande</h3>
      <p class="note">${esc(CONFIG.PAYMENT_INFO)}</p>
      <form id="of"><div><label for="oe">E-mail de contact</label><input id="oe" type="email" required value="${esc(U.email)}"></div>
        <div><label for="rc">Reçu de paiement (image ou PDF, 5 Mo maximum)</label><input id="rc" type="file" accept="image/*,application/pdf" required></div>
        <p class="err" id="er" role="alert"></p><button class="btn" type="submit">Envoyer ma commande</button></form>`
      : '<h3 style="margin-bottom:.8rem">Connectez-vous pour commander</h3><p style="margin-bottom:1rem">Votre panier est conservé.</p><button class="btn" id="lg">Se connecter ou créer un compte</button>'}</div>`);
  if (!U) $("#lg").onclick = () => { sessionStorage.setItem("fs_next", "#/cart"); location.hash = "#/signup"; };
  else $("#of").onsubmit = async e => {
    e.preventDefault();
    const f = $("#rc").files[0];
    if (!f) { $("#er").textContent = "Ajoutez votre reçu."; return; }
    if (f.size > 5 * 1024 * 1024) { $("#er").textContent = "Fichier trop lourd (5 Mo maximum)."; return; }
    try {
      await api.createOrder({ email: $("#oe").value.trim(), items, total, file: f });
      LS("fs_cart", []); $("#nav").innerHTML = navHTML();
      view('<div class="card"><h2>Commande envoyée</h2><p style="margin-bottom:1rem">Merci ! Votre reçu va être vérifié. Vos cours apparaissent dans votre espace avec le statut « En attente de validation ».</p><a class="btn" href="#/panel">Voir mon espace</a></div>');
    } catch (x) { $("#er").textContent = "Envoi impossible : " + x.message; }
  };
}

// ====== routeur ======
async function route() {
  const h = (location.hash.replace("#/", "") || "home");
  U = await api.user();
  const home = h === "home" || h === "cours";
  $("#home").hidden = !home; $("#app").hidden = home;
  $("#nav").innerHTML = navHTML();
  if (h === "out") { await api.signOut(); location.hash = "#/"; return route(); }
  if (home) {
    const st = U ? stateMap(await api.orders()) : {};
    $("#courseGrid").innerHTML = Object.keys(LEVELS).map(l => `<div class="lvl"><h3>${LEVELS[l]}</h3>${cardsFor(idsOf(l), st)}</div>`).join("");
    return h === "cours" ? $("#cours").scrollIntoView() : window.scrollTo(0, 0);
  }
  window.scrollTo(0, 0);
  if (h === "login" || h === "signup") return U ? (location.hash = "#/panel") : authView(h);
  if (h === "panel") return U ? panelView() : (location.hash = "#/login");
  if (h === "test") return testView();
  if (h === "cart") return cartView();
  location.hash = "#/";
}
document.addEventListener("click", e => {
  const a = e.target.closest("[data-add]"), r = e.target.closest("[data-rm]");
  if (a) {
    const l = cart(); if (!l.includes(a.dataset.add)) LS("fs_cart", [...l, a.dataset.add]);
    a.outerHTML = '<a class="tag" href="#/cart">✓ Dans le panier</a>'; $("#nav").innerHTML = navHTML();
  }
  if (r) { LS("fs_cart", cart().filter(c => c !== r.dataset.rm)); $("#nav").innerHTML = navHTML(); cartView(); }
});
window.addEventListener("hashchange", route);
$("#heroArt").innerHTML = EIFFEL;
$("#y").textContent = new Date().getFullYear();
route();
