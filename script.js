// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);

function showScreen(id){
  const screens = document.querySelectorAll(".screen");
  screens.forEach(s => s.classList.remove("active"));
  // allow transition: small timeout so display toggles cleanly
  requestAnimationFrame(() => $(id).classList.add("active"));
}

function norm(s){
  return (s || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ");
}

// ---------- Data (Your quiz) ----------
const QUESTIONS = [
  // 1) Will ...?
  {
    key:"Will",
    prompt:"Riddle (one word):",
    sentence:"Will I ever go back home when I start visiting you?",
    answers:["no","never","not","nah"],
    media:"assets/will.jpg",
    caption:"Correct 😄. Give me no option Okay? Okay."
  },
  // 2) You ...? (your perfect one)
  {
    key:"You",
    prompt:"Fill in the blank (one word):",
    sentence:"You are my ____.",
    answers:["calm"],
    media:"assets/calm.jpeg",
    caption:"Exactly. My calm. 🥰 "
  },
  // 3) Be ...? (your perfect one)
  {
    key:"Be",
    prompt:"Pick one (type the word):",
    sentence:"Be honest: are we dangerously cute together?",
    answers:["yes","yep","absolutely","definitely","100","maybe"],
    media:"assets/cute.jpeg",
    caption:"I’ll accept that. Actually it's obvious init? Just look at us 😌"
  },
  // 4) My ...? (BBT)
  {
    key:"My",
    prompt:"BBT love riddle (one word):",
    sentence:"My favorite ‘I’m joking but I’m serious about you’ word — a certain physicist would say it after cracking a lame joke. What is it?",
    answers:["bazinga"],
    media:"assets/bazinga.jpeg",
    caption:"Bazinga ✅ (You are my bazinga 😄)"
  },
  // 5) Valentine...? (Gossip Girl)
  {
    key:"Valentine?",
    prompt:"Gossip Girl riddle (one word):",
    sentence:"Valentine? Four letters, two kisses — the sign-off that makes secrets feel romantic. What is it?",
    answers:["xoxo"],
    media:"assets/xoxo.jpg",
    caption:"xoxo 💋"
  },
  // 6) Yes ...? (Flowers)
  {
    key:"Yes",
    prompt:"Flowers riddle (one word):",
    sentence:"Yes — I’m the classic flower that says love without talking. What am I?",
    answers:["rose","roses"],
    media:"assets/rose.jpg",
    caption:"🌹 classic. timeless."
  },
  // 7) I ...? (Porsche/Audi)
  {
    key:"I",
    prompt:"Dream-car riddle (one word):",
    sentence:"I’m the brand we’ll sit in when we’re gooooood in life. What is it?",
    answers:["porsche","porche","audi","cadillac"],
    media:"assets/porsche.jpg",
    caption:"Manifesting: engaged 🏁"
  },
  // 8) Would ...? (Tiramisu)
  {
    key:"Would",
    prompt:"Dessert riddle (one word):",
    sentence:"Would you guess me? I’m layered, coffee-kissed, and your favorite finish. What am I?",
    answers:["tiramisu"],
    media:"assets/tiramisu.png",
    caption:"Dessert first. Always."
  },
];

const PHRASE_1 = QUESTIONS.slice(0,5).map(q=>q.key).join(" "); // Will You Be My Valentine?
const PHRASE_2 = QUESTIONS.slice(5).map(q=>q.key).join(" ");   // Yes I Would

// ---------- State ----------
let idx = 0;

// ---------- Cover open ----------
$("coverPage").addEventListener("click", () => {
  $("coverPage").classList.add("open");
  setTimeout(() => showScreen("screen-secret"), 760);
});

$("backToCover").addEventListener("click", () => {
  $("coverPage").classList.remove("open");
  showScreen("screen-cover");
});

// ---------- Secret ----------
$("secretBtn").addEventListener("click", () => {
  const v = norm($("secretInput").value);
  if(v === "rea" || v === "baby" || v === "jaan"){
    $("secretErr").textContent = "";
    showScreen("screen-success");
  } else {
    $("secretErr").textContent = "Not quite 😄 Hint: it’s what I call you.";
  }
});

$("toQuiz").addEventListener("click", () => {
  idx = 0;
  renderQuestion();
  showScreen("screen-quiz");
});

$("restartBtn").addEventListener("click", () => {
  idx = 0;
  $("answerInput").value = "";
  $("answerErr").textContent = "";
  $("answerMedia").classList.add("hidden");
  renderQuestion();
});

// ---------- Quiz logic ----------
function renderQuestion(){
  const q = QUESTIONS[idx];
  $("progressPill").textContent = `Question ${idx+1} / 8`;
  $("qTitle").textContent = `Question ${idx+1}`;
  $("qPrompt").textContent = q.prompt;
  $("qSentence").textContent = q.sentence;

  $("answerInput").value = "";
  $("answerErr").textContent = "";
  $("answerMedia").classList.add("hidden");
  $("answerImg").src = "";
  $("answerCaption").textContent = "";
}

function checkAnswer(){
  const q = QUESTIONS[idx];
  const a = norm($("answerInput").value);

  if(!a){
    $("answerErr").textContent = "Type something 😄";
    return;
  }

  // exact or contains
  const ok = q.answers.some(ans => a === ans || a.includes(ans));
  if(ok){
    $("answerErr").textContent = "";

    // show media
    $("answerImg").src = q.media;
    $("answerCaption").textContent = q.caption;
    $("answerMedia").classList.remove("hidden");
  } else {
    // custom gentle hint
    $("answerErr").textContent = "Close… but not quite 😄 Try again.";
  }
}

$("answerBtn").addEventListener("click", checkAnswer);

$("answerInput").addEventListener("keydown", (e) => {
  if(e.key === "Enter") checkAnswer();
});

$("nextBtn").addEventListener("click", () => {
  idx += 1;
  if(idx >= QUESTIONS.length){
    showScreen("screen-twist");
  } else {
    renderQuestion();
  }
});

// ---------- Twist ----------
$("howBtn").addEventListener("click", async () => {
  showScreen("screen-reveal");
  await playReveal();
});

// ---------- Reveal animation ----------
async function playReveal(){
  // reset reveal UI
  $("revealList").innerHTML = "";
  $("final1").textContent = "";
  $("final2").textContent = "";

  // build lines
  QUESTIONS.forEach((q, i) => {
    const line = document.createElement("div");
    line.className = "revealLine";

    const first = document.createElement("span");
    first.className = "firstWord";
    first.textContent = q.key;

    const rest = document.createElement("span");
    // rest of the sentence without the first word (by removing first occurrence)
    const trimmed = q.sentence.replace(/^(\S+)\s*/, "");
    rest.textContent = trimmed;

    line.appendChild(first);
    line.appendChild(rest);
    $("revealList").appendChild(line);
  });

  // animate highlight one by one + build phrases
  const firstWordEls = Array.from(document.querySelectorAll(".firstWord"));

  let build1 = [];
  let build2 = [];

  for(let i=0; i<firstWordEls.length; i++){
    firstWordEls.forEach(el => el.classList.remove("active"));
    firstWordEls[i].classList.add("active");

    if(i < 5) build1.push(QUESTIONS[i].key);
    else build2.push(QUESTIONS[i].key);

    $("final1").textContent = build1.join(" ");
    $("final2").textContent = build2.join(" ");

    await sleep(950);
  }

  // final emphasis
  $("final1").textContent = PHRASE_1;
  $("final2").textContent = PHRASE_2;
}

function sleep(ms){ return new Promise(res => setTimeout(res, ms)); }

// ---------- Finale buttons ----------
$("confettiBtn").addEventListener("click", () => {
  // simple "confetti" via emojis (zero libs)
  burstHearts();
  // show popup
  $("popup").classList.remove("hidden");
});

$("closePopup").addEventListener("click", () => {
  $("popup").classList.add("hidden");
});

$("replayBtn").addEventListener("click", () => {
  // back to cover with a clean reset
  $("coverPage").classList.remove("open");
  $("secretInput").value = "";
  $("secretErr").textContent = "";
  showScreen("screen-cover");
});

function burstHearts(){
  const n = 36;
  for(let i=0; i<n; i++){
    const el = document.createElement("div");
    el.textContent = ["💘","💖","💗","💞","🌹"][Math.floor(Math.random()*5)];
    el.style.position = "fixed";
    el.style.left = Math.random()*100 + "vw";
    el.style.top = "110vh";
    el.style.fontSize = (40 + Math.random()*40) + "px";
    el.style.transition = "transform 1.8s ease, opacity 1.8s ease";
    el.style.zIndex = 9999;
    document.body.appendChild(el);

    requestAnimationFrame(() => {
      el.style.transform = `translateY(-140vh) rotate(${(Math.random()*360)}deg)`;
      el.style.opacity = "0";
    });

    setTimeout(() => el.remove(), 1900);
  }
}


