/* ==========================================================
   A quiet corner - script
   Vanilla JS, no dependencies, no network calls.
   ========================================================== */

/* ----------------------------------------------------------
   >>> SETUP: YOUR NOTIFICATION TOPIC <<<
   When she taps send, the message is posted to this ntfy.sh topic
   and shows up as a notification in the ntfy app on your phone.

   1. Install the ntfy app and subscribe to this exact topic name.
   2. Keep the topic long and random. Anyone who knows it can
      post to it (or read it), and this file is public.
   Leave it as "" and the send button shows a setup note instead.
   ---------------------------------------------------------- */
const CONFIG = {
  ntfyTopic: "qc-g8g5k6pbqz92k2buh3s6llze",
  ntfyServer: "https://ntfy.sh",
  cooldownSeconds: 20          // stops accidental double-sends
};

/* ---------- Content: the four signals ---------- */
const SIGNALS = {
  mind: {
    emoji: "🌀",
    line: "Looks like your mind has opened too many tabs again.",
    msg: "My brain has opened 37 tabs again. Can you help me close a few? 😂"
  },
  heavy: {
    emoji: "🌧️",
    line: "Some days are just heavier than others. You don't have to pretend otherwise.",
    msg: "I'm having a difficult day. I'd appreciate talking to you when you're free."
  },
  miss: {
    emoji: "🌙",
    line: "Sometimes you just want a familiar voice.",
    msg: "I'm feeling a little disconnected. Can we talk when you're free?"
  },
  share: {
    emoji: "☀️",
    line: "Something caught your attention? I want to hear about it.",
    msg: "I have something I want to share with you!"
  }
};

/* ---------- Content: fact or assumption ---------- */
const SCENARIOS = [
  {
    text: "You send a friend a message. Three hours later it still says \"seen\" with no reply.",
    fact: "The message was opened, and no reply has arrived yet.",
    assume: "That they're annoyed, ignoring you, or didn't care about what you said.",
    other: "They opened it while busy and meant to answer later. They read it on a notification and forgot. They are waiting until they can reply properly."
  },
  {
    text: "A colleague walks past you in the corridor without saying hello.",
    fact: "They walked past and didn't greet you.",
    assume: "That they're upset with you, or that you did something wrong.",
    other: "They were deep in thought or late for something. They were looking at their phone. They may not have noticed you at all."
  },
  {
    text: "You present something and one person in the room keeps frowning throughout.",
    fact: "One person's face looked tense during the presentation.",
    assume: "That they disliked it or thought it was weak.",
    other: "Some people frown when they concentrate. They may have been trying to follow a hard point. They might have had a headache, or been thinking about something unrelated."
  },
  {
    text: "A friend cancels plans at the last minute.",
    fact: "The plan was cancelled shortly before it was due to happen.",
    assume: "That you're not a priority, or that they didn't want to see you.",
    other: "Something urgent came up. They were exhausted and didn't want to be poor company. Their last-minute timing may say more about their day than about you."
  },
  {
    text: "Someone replies \"ok\" to a long, thoughtful message you sent.",
    fact: "The reply was short.",
    assume: "That they're cold, bored, or upset with what you wrote.",
    other: "Some people type tersely by habit. They may be on their phone while doing something else. \"Ok\" can simply mean \"understood, thank you\"."
  },
  {
    text: "You wake up and your mood is low for no obvious reason.",
    fact: "You feel low this morning, and nothing specific has happened yet.",
    assume: "That the whole day is going to be bad, or that it must mean something is wrong.",
    other: "Poor sleep, hunger and tiredness shape mood a lot. Moods shift through the day. Feeling off doesn't always need a reason or a fix."
  }
];

/* ---------- Content: thought experiments ---------- */
const THOUGHTS = [
  {
    q: "If you could observe one ordinary day of your life from an outsider's perspective, what would surprise you?",
    r: "People often notice how much effort they make that nobody sees, and how much of their inner criticism has no audience at all. An outsider sees actions. You live with the commentary too."
  },
  {
    q: "Do you think people change more because of experiences, or because of the way they interpret those experiences?",
    r: "Psychology has long argued that the same event can leave very different marks depending on the meaning someone gives it. But interpretation itself is built from earlier experiences, so the two chase each other in a loop."
  },
  {
    q: "How much of our personality is genuinely ours, and how much is shaped by the people around us?",
    r: "Twin and family studies suggest temperament has a real inherited component, while habits, values and ways of relating are shaped heavily by environment. The line between \"mine\" and \"borrowed\" may be blurrier than it feels."
  },
  {
    q: "If you could remember one thing perfectly forever, but had to forget something else, what would you trade?",
    r: "Memory is reconstructive: we rebuild the past each time we recall it, and forgetting does real work in keeping us flexible. Which memory you would protect usually says something about what you value."
  },
  {
    q: "Is it possible to know what someone else's experience of the colour red is actually like?",
    r: "This is a classic puzzle about subjective experience. We can compare descriptions and brain activity, but the private feel of an experience may be something we can only infer, never inspect directly."
  },
  {
    q: "Do we make decisions first and explain them later, or reason first and then decide?",
    r: "Research on intuition and rationalisation suggests it's often a mix. Many quick judgements come first, and reasoning then justifies, checks or revises them. Slowing down tends to help most with decisions that matter."
  }
];

/* ---------- Content: moods ---------- */
const MOODS = [
  { name: "Happy",   msg: "Good. It's worth noticing a happy moment while it's happening, even briefly." },
  { name: "Calm",    msg: "Calm is underrated. Nothing needs solving right now." },
  { name: "Curious", msg: "Curiosity is a good place to be. Follow it somewhere small today." },
  { name: "Tired",   msg: "Tired counts as a real answer. Rest isn't a reward, it's maintenance." },
  { name: "Overwhelmed", msg: "That's a lot to carry at once. You don't have to sort it all out now. One small next step is enough, and so is none." },
  { name: "Somewhere in between", msg: "That's allowed. Most days aren't one clean feeling, and you don't have to name it perfectly." }
];

/* ==========================================================
   Helpers
   ========================================================== */
const $ = (id) => document.getElementById(id);
let toastTimer;

function toast(text, ms = 3500) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}

function randomIndex(len, avoid) {
  if (len < 2) return 0;
  let i;
  do { i = Math.floor(Math.random() * len); } while (i === avoid);
  return i;
}

/* ==========================================================
   Routing: hash based, so the Android back button works
   ========================================================== */
const inits = {};

function route() {
  const parts = location.hash.replace("#", "").split("/");
  let name = parts[0] || "home";
  const arg = parts[1];

  if (!document.querySelector('[data-view="' + name + '"]')) name = "home";
  if (name === "signal" && !SIGNALS[arg]) name = "home";

  document.querySelectorAll(".view").forEach((v) => { v.hidden = v.dataset.view !== name; });
  if (inits[name]) inits[name](arg);

  window.scrollTo(0, 0);
  // Move focus to the heading so screen readers announce the new screen
  const h = document.querySelector('[data-view="' + name + '"] .title');
  if (h) h.focus({ preventScroll: true });
}

window.addEventListener("hashchange", route);

/* ==========================================================
   Signal screen
   ========================================================== */
let currentSignal = null;

inits.signal = function (key) {
  currentSignal = SIGNALS[key];
  $("sig-emoji").textContent = currentSignal.emoji;
  $("sig-line").textContent = currentSignal.line;
  $("sig-text").value = currentSignal.msg;
  $("sig-setup").hidden = true;
  $("sig-sent").hidden = true;
};

function topicIsConfigured() {
  return /^[A-Za-z0-9_-]{8,64}$/.test(CONFIG.ntfyTopic);
}

$("sig-reset").addEventListener("click", () => {
  $("sig-text").value = currentSignal.msg;
  $("sig-text").focus();
});

let cooling = false;

$("sig-send").addEventListener("click", async () => {
  const text = $("sig-text").value.trim();
  if (!text) { toast("Write something first, or tap Reset."); return; }
  if (!topicIsConfigured()) { $("sig-setup").hidden = false; return; }
  if (cooling) { toast("Already sent. Give it a moment."); return; }

  const btn = $("sig-send");
  btn.disabled = true;
  btn.textContent = "Sending...";
  try {
    // Plain-text POST: only the message itself is sent, nothing about her.
    const res = await fetch(
      CONFIG.ntfyServer + "/" + CONFIG.ntfyTopic + "?title=" + encodeURIComponent("A little signal"),
      { method: "POST", body: text }
    );
    if (!res.ok) throw new Error("HTTP " + res.status);
    $("sig-sent").hidden = false;
    toast("Sent. It's on its way.");
    cooling = true;
    setTimeout(() => { cooling = false; }, CONFIG.cooldownSeconds * 1000);
  } catch (e) {
    toast("Couldn't send. Check your connection and try again.", 5000);
  } finally {
    btn.disabled = false;
    btn.textContent = "Send a little signal";
  }
});

$("sig-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("sig-text").value);
    toast("Message copied.");
  } catch (e) {
    $("sig-text").select();
    toast("Select and copy the message above.");
  }
});

/* ==========================================================
   Fact or assumption
   ========================================================== */
let factIdx = -1;
let factStep = 0;

function showScenario() {
  factIdx = randomIndex(SCENARIOS.length, factIdx);
  factStep = 0;
  const s = SCENARIOS[factIdx];
  $("fact-scenario").textContent = s.text;
  ["fact-1", "fact-2", "fact-3"].forEach((id) => { $(id).hidden = true; });
  $("fact-next").textContent = "Show what happened";
  $("fact-next").hidden = false;
}

inits.fact = showScenario;

$("fact-next").addEventListener("click", () => {
  const s = SCENARIOS[factIdx];
  const copy = [s.fact, s.assume, s.other];
  const labels = ["Show what I might be assuming", "Show other explanations", ""];
  const el = $("fact-" + (factStep + 1));
  el.querySelector("p").textContent = copy[factStep];
  el.hidden = false;
  factStep++;
  if (factStep >= 3) { $("fact-next").hidden = true; }
  else { $("fact-next").textContent = labels[factStep - 1]; }
});

$("fact-another").addEventListener("click", showScenario);

/* ==========================================================
   Thought experiment
   ========================================================== */
let thIdx = -1;

function showThought() {
  thIdx = randomIndex(THOUGHTS.length, thIdx);
  $("th-q").textContent = THOUGHTS[thIdx].q;
  $("th-a").value = "";
  $("th-r").hidden = true;
}

inits.thought = showThought;

$("th-reveal").addEventListener("click", () => {
  $("th-r").querySelector("p").textContent = THOUGHTS[thIdx].r;
  $("th-r").hidden = false;
});
$("th-next").addEventListener("click", showThought);

/* ==========================================================
   Mood check-in (nothing stored, nothing sent)
   ========================================================== */
(function buildMoods() {
  const list = $("mood-list");
  MOODS.forEach((m) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mood-btn";
    b.textContent = m.name;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      list.querySelectorAll(".mood-btn").forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", "true");
      $("mood-msg").textContent = m.msg;
      $("mood-out").hidden = false;
    });
    list.appendChild(b);
  });
})();

inits.mood = function () {
  $("mood-out").hidden = true;
  document.querySelectorAll(".mood-btn").forEach((x) => x.setAttribute("aria-pressed", "false"));
};

/* ==========================================================
   Private notebook: localStorage only, on this device
   ========================================================== */
const STORE_KEY = "qc-notes-v1";

function loadNotes() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
  catch (e) { return []; }
}
function saveNotes(arr) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(arr)); return true; }
  catch (e) { toast("Couldn't save here. Is private browsing on?"); return false; }
}

function renderNotes() {
  const ul = $("jn-list");
  ul.innerHTML = "";
  const notes = loadNotes();
  if (!notes.length) {
    const li = document.createElement("li");
    li.textContent = "Nothing here yet.";
    ul.appendChild(li);
    return;
  }
  notes.slice().reverse().forEach((n) => {
    const li = document.createElement("li");
    const time = document.createElement("time");
    time.textContent = new Date(n.t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
    const p = document.createElement("p");
    p.textContent = n.text;                      // textContent: no HTML injection
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "Delete this note";
    del.addEventListener("click", () => {
      saveNotes(loadNotes().filter((x) => x.t !== n.t));
      renderNotes();
    });
    li.append(time, p, del);
    ul.appendChild(li);
  });
}

inits.journal = renderNotes;

$("jn-save").addEventListener("click", () => {
  const text = $("jn-text").value.trim();
  if (!text) return;
  const notes = loadNotes();
  notes.push({ t: Date.now(), text });
  if (saveNotes(notes)) { $("jn-text").value = ""; renderNotes(); toast("Saved."); }
});

$("jn-clear").addEventListener("click", () => {
  if (!loadNotes().length) return;
  if (confirm("Delete every note on this device? This can't be undone.")) {
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    renderNotes();
  }
});

/* ==========================================================
   Hidden surprise: tap the moon 5 times in a row
   ========================================================== */
(function easterEgg() {
  let taps = 0, timer;
  $("moon").addEventListener("click", () => {
    taps++;
    clearTimeout(timer);
    timer = setTimeout(() => { taps = 0; }, 1500);   // taps must be quick
    if (taps >= 5) {
      taps = 0;
      toast("Someone thought this little corner of the internet should exist just for you.", 6000);
    }
  });
})();

/* ---------- Make it installable (PWA) ---------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => { /* works fine without it */ });
  });
}

/* ---------- Go ---------- */
route();
