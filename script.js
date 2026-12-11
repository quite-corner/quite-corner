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
  free: {
    emoji: "🌙",
    line: "A good moment for a conversation?",
    msg: "I'm free right now if you want to talk."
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
  },
  {
    text: "A group chat goes quiet right after you send a joke.",
    fact: "You sent a joke and nobody has replied to it yet.",
    assume: "That it fell flat, or that people found it odd.",
    other: "People may be busy, or smiled and didn't type. Group chats often move in bursts, and silence after a message is very common."
  },
  {
    text: "A teacher or supervisor says \"Can we talk later?\" and gives no reason.",
    fact: "They asked to talk later. No reason was given.",
    assume: "That you're in trouble or did something wrong.",
    other: "It could be a routine question, a scheduling matter, a favour, or good news. Short, vague requests are usually just short."
  },
  {
    text: "You see photos of friends at a gathering you weren't invited to.",
    fact: "They met up, and you weren't there.",
    assume: "That you were left out on purpose, or that they don't like you.",
    other: "It may have been a spur-of-the-moment plan, a small group who live nearby, or someone assumed you were busy."
  },
  {
    text: "You get a lower mark than you hoped for.",
    fact: "The result is lower than what you were aiming for.",
    assume: "That it says something fixed about your ability.",
    other: "One test measures one day. Tiredness, question style or strict marking can all play a part. A mark is information about preparation, not about your worth."
  },
  {
    text: "Someone doesn't laugh at a story you tell.",
    fact: "There was no laughter at the end of your story.",
    assume: "That you were boring, or that it was a bad story.",
    other: "They may be tired or distracted, or the humour may not suit them. Some people enjoy things quietly."
  },
  {
    text: "You share something personal and the reply takes a long time.",
    fact: "You shared something, and you haven't heard back yet.",
    assume: "That you overshared and they've pulled away.",
    other: "They may want to answer properly, be busy, not know what to say, or be a bit moved and need a minute."
  },
  {
    text: "Conversation stops when you walk into the room.",
    fact: "People were talking, and it paused when you arrived.",
    assume: "That they were talking about you, and not kindly.",
    other: "A sentence may have just ended. They may have been planning something. Pauses at arrivals happen all the time."
  },
  {
    text: "Your phone is quiet all day.",
    fact: "You got few notifications today.",
    assume: "That nobody is thinking about you.",
    other: "Everyone's days fill up. People often think of someone and never write, and quiet days say little about how people feel."
  },
  {
    text: "A colleague gets praised in a meeting and you aren't mentioned.",
    fact: "Someone else was praised, and your name wasn't said.",
    assume: "That your work goes unnoticed or doesn't matter.",
    other: "The praise was probably for one specific thing. Recognition shows up in other ways and at other times, and praising one person doesn't take anything away from another."
  },
  {
    text: "You mispronounce a word in front of other people.",
    fact: "You said a word differently from how it's usually said.",
    assume: "That everyone noticed and judged you.",
    other: "Most people didn't notice, and the ones who did have likely forgotten. We tend to overestimate how much others notice our slips (psychologists call it the spotlight effect)."
  },
  {
    text: "Someone gives you a compliment and you think \"they're only being polite\".",
    fact: "They said something kind about you.",
    assume: "That they didn't really mean it.",
    other: "People tend to mention what they actually notice. Being polite and being sincere aren't opposites."
  },
  {
    text: "Your work comes back with three corrections.",
    fact: "Three things were pointed out for change.",
    assume: "That the work was poor, or that they think you're bad at this.",
    other: "Corrections are what a review is for. A longer list can mean someone read it carefully and thought it was worth improving."
  },
  {
    text: "A friend says \"I'm fine\" in a flat voice.",
    fact: "They said they're fine, and the tone sounded flat.",
    assume: "That they're secretly upset with you.",
    other: "They could be tired, genuinely fine, dealing with something unrelated, or wanting some quiet."
  },
  {
    text: "You sleep badly and decide the whole day is ruined.",
    fact: "You slept less than usual.",
    assume: "That today is going to go badly from start to finish.",
    other: "Many people cope better on a short night than they expect, and tired days still hold good moments. Predictions about how a day will go are often wrong."
  },
  {
    text: "You haven't heard back about an application in two weeks.",
    fact: "Two weeks have passed without a reply.",
    assume: "That you were rejected.",
    other: "Many processes are slow. Decisions may not be made yet, or a message may have been missed. Waiting is the usual state, not a verdict."
  },
  {
    text: "A relative sounds short with you on a call.",
    fact: "They were brief on the phone.",
    assume: "That they're upset with you.",
    other: "They may be tired, distracted, worried about something else, or on a bad connection. Short calls are often just short."
  },
  {
    text: "Something you used to find easy feels harder lately.",
    fact: "The task feels more effortful than before.",
    assume: "That you've lost the ability.",
    other: "Stress, rest and workload all affect performance. Skills fluctuate, and expectations may have risen quietly too."
  },
  {
    text: "A stranger glances at you and looks away.",
    fact: "Someone looked in your direction briefly.",
    assume: "That they were judging how you look.",
    other: "Glancing is reflexive. They may have been looking past you or thinking about something else entirely."
  },
  {
    text: "You sent an invitation and haven't had an answer.",
    fact: "There's no reply to the invite yet.",
    assume: "That they don't want to come.",
    other: "They may not have seen it, may be checking their schedule, or plan to reply later. Invitations are easy to lose in a busy inbox."
  },
  {
    text: "Someone interrupts you in the middle of a sentence.",
    fact: "They started speaking before you finished.",
    assume: "That they don't respect what you're saying.",
    other: "Some people overlap when they're engaged or excited. Conversation styles differ, and it may say more about their habits than about you."
  },
  {
    text: "A friend reaches a milestone you haven't, and you feel behind.",
    fact: "They've done something you haven't done yet.",
    assume: "That you're falling behind in life.",
    other: "People follow different timelines. You usually see someone else's highlights and not their whole picture."
  },
  {
    text: "A teammate answers someone else's message but not yours.",
    fact: "They replied to another message and not to yours.",
    assume: "That they're avoiding you.",
    other: "Yours may not have needed a reply, or they may have missed it. Replies follow what's urgent, not who matters."
  },
  {
    text: "You feel nervous before an event and decide it will go badly.",
    fact: "You feel nervous right now.",
    assume: "That the feeling predicts how it will go.",
    other: "Nervousness often shows up around things we care about. A feeling is not a forecast, and many things go well despite jitters."
  },
  {
    text: "Someone says \"we should hang out sometime\" and nothing happens.",
    fact: "It was said, and no plan has been made.",
    assume: "That they didn't mean it.",
    other: "It's a casual phrase. Both people may be waiting for the other to suggest a day, and a specific suggestion often brings it back to life."
  },
  {
    text: "The person serving you seems unfriendly.",
    fact: "Their manner was curt.",
    assume: "That it's about you.",
    other: "They may be in the middle of a long shift or a hard day. Many people are the same with everyone."
  },
  {
    text: "You feel guilty after saying no to a request.",
    fact: "You declined, and now you feel guilty.",
    assume: "That the guilt proves you did something wrong, or that they resent you.",
    other: "Guilt can follow any boundary, including a reasonable one. The other person often accepts quickly. Feeling bad isn't proof of wrongdoing."
  },
  {
    text: "A friend posts something vague and sad online.",
    fact: "There's a short, unclear post.",
    assume: "That you know what it's about, or that it's about you.",
    other: "It could be about almost anything. A simple \"thinking of you\" is usually better than guessing."
  },
  {
    text: "Someone looks serious while you're talking to them.",
    fact: "Their expression looked serious.",
    assume: "That they disagree or disapprove.",
    other: "Concentrating often looks serious. Some faces rest that way, and they may be taking it in carefully."
  },
  {
    text: "You feel relieved when plans are cancelled, then worry about what that means.",
    fact: "You felt relief when the plans fell through.",
    assume: "That it means you don't like the person, or that something is wrong with you.",
    other: "Relief can come from needing rest or from a full week. It says much less about the person than it feels like it does."
  },
  {
    text: "You reread an old message and it sounds colder than you remember.",
    fact: "You're reading words on a screen, today.",
    assume: "That the sender was cold back then.",
    other: "Text carries no tone of voice, and your mood now colours how you read it. Reread in a different mood, it may sound different."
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
  },
  {
    q: "Think of something you believed strongly five years ago and see differently now. What changed: the evidence, or you?",
    r: "Research on this suggests people readily see how much they've changed in the past, but expect to change much less in the future. The you of five years from now is probably more different than it feels."
  },
  {
    q: "If a friend described your day, what would they notice that you usually skip over?",
    r: "We tend to judge ourselves by our intentions and others by their actions. An outside description often highlights effort and kindness that feel too ordinary to us to count."
  },
  {
    q: "Is it better to be remembered for what you did, or for how you made people feel?",
    r: "Memory research suggests emotional tone often outlasts the details of an interaction. People may forget the exact words and still keep the feeling."
  },
  {
    q: "What are you quietly good at that you rarely get credit for?",
    r: "Skills that come easily tend to feel unremarkable to the person who has them, so we undervalue exactly what comes naturally to us."
  },
  {
    q: "When you picture yourself a few years from now, does that person feel like you or like a stranger?",
    r: "Some studies suggest people think about their future selves in ways that resemble how they think about other people. Feeling connected to the future self may change how we treat it today."
  },
  {
    q: "What small habit changes your mood more than it should?",
    r: "Small routines can act as anchors. Sleep, light, movement and food all influence mood more than we usually credit, and tiny habits are easier to keep than big plans."
  },
  {
    q: "Are you better at giving advice or taking it?",
    r: "Researchers have found people often reason more wisely about other people's problems than their own, a pattern sometimes called Solomon's paradox. Imagining it's a friend's situation can help."
  },
  {
    q: "Which unwritten rule did you pick up growing up that you've never really questioned?",
    r: "Many of our everyday rules are absorbed, not chosen: how to behave, what counts as success, when to rest. Noticing them is the first step to deciding which ones you'd keep."
  },
  {
    q: "Is it harder to forgive others or to forgive yourself?",
    r: "Studies on self-compassion find that many people are noticeably harsher with themselves than they would be with a friend in the same situation."
  },
  {
    q: "What does being understood feel like? Can you remember a moment when you felt it?",
    r: "Psychologists studying close relationships describe feeling understood, valued and cared for as perceived responsiveness. It's often less about agreement and more about feeling truly heard."
  },
  {
    q: "If your mind had a typical weather pattern, what would the forecast be today?",
    r: "Putting a feeling into words, even through a metaphor, can make it feel less overwhelming. Researchers call this affect labelling, and some brain-imaging studies suggest it can dial down emotional intensity."
  },
  {
    q: "Which is more tiring: doing too much, or having too little to do?",
    r: "In one well-known study, many people chose to give themselves a mild electric shock rather than sit alone with their thoughts for a few minutes. Boredom and stillness can be harder than they sound."
  },
  {
    q: "Do you notice more what people say, or what they leave unsaid?",
    r: "Reading between the lines is a real skill, but people are usually less accurate at reading others than they feel they are. Checking gently often beats assuming."
  },
  {
    q: "If kindness were a skill instead of a trait, how would you practise it?",
    r: "Research on compassion and loving-kindness training suggests these qualities can be strengthened with practice, which means they're less fixed than we often think."
  },
  {
    q: "What would you try if you knew nobody would be watching or judging?",
    r: "We tend to overestimate how much others notice and remember what we do (the spotlight effect). Often, far fewer people are watching than it feels like."
  },
  {
    q: "Is a memory more yours when it's accurate, or when it matters?",
    r: "Memory is reconstructive: each time we recall something we rebuild it, and details can shift. Feeling very confident about a memory isn't a guarantee that it's accurate."
  },
  {
    q: "Do you find meaning in coincidences, or write them off?",
    r: "Human minds are tuned to find patterns, which helps us in many ways but sometimes links things that aren't connected. Both the meaning-finders and the sceptics are using the same machinery."
  },
  {
    q: "What did you enjoy as a kid that you've stopped doing for no good reason?",
    r: "Many people drop playful activities as life fills up, not because they stopped enjoying them. Some researchers think play remains valuable well into adulthood."
  },
  {
    q: "Are you more of a planner or an improviser? Has it ever surprised you?",
    r: "Planners aren't immune to the planning fallacy: people tend to underestimate how long tasks will take, even when similar ones ran late before. Improvisers and planners both get caught out by it."
  },
  {
    q: "What makes a place feel like somewhere you can really relax?",
    r: "Environmental psychology points to a sense of control, predictability, and, for many people, natural elements. Some research suggests time in green spaces can help restore attention."
  },
  {
    q: "What's a question you wish people asked you more often?",
    r: "Studies of conversations suggest people who ask follow-up questions are generally liked more, and that we often underestimate how much people enjoy being asked about themselves."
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

// Shuffled "decks": each item appears once before any repeats.
const decks = {};
function draw(name, len, last) {
  if (!decks[name] || !decks[name].length) {
    const a = Array.from({ length: len }, (_, i) => i);
    for (let i = len - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    // don't open a new round with the item she just saw
    if (len > 1 && a[a.length - 1] === last) a.reverse();
    decks[name] = a;
  }
  return decks[name].pop();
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
  factIdx = draw("fact", SCENARIOS.length, factIdx);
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
  thIdx = draw("thought", THOUGHTS.length, thIdx);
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
