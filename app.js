// Change this code and the messages below to personalize the surprise.
const SECRET_CODE = "251226";
const memories = [
  ["Blessing of Joy", "May your smile shine brightly, and may laughter fill your days, dear sister."],
  ["Blessing of Love", "May you always be surrounded by people who love, respect, and cherish you."],
  ["Blessing of Comfort", "May you find comfort in difficult times and always know how deeply you are cared for."],
  ["Blessing of Peace", "May your heart be calm, your mind be at ease, and your home be full of peace."],
  ["Blessing of Health", "May you be granted good health, strength, and energy throughout the year."],
  ["Blessing of Success", "May every effort you make bring you closer to your dreams."],
  ["Blessing of Courage", "May you have the courage to face challenges and the confidence to follow your path."],
  ["Blessing of Hope", "May each new morning bring you hope and something beautiful to look forward to."],
  ["Blessing of Gratitude", "I’m grateful to have you as my sister. May life return the kindness you share."],
  ["Blessing of a Bright Future", "May this new year of your life open doors to happiness, growth, and wonderful opportunities."]
].map(([title, note], i) => ({ title, note, image: `images/memory-${i + 1}.png` }));
const $ = id => document.getElementById(id);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const digitInputs = [];
let unlocked = false;
for (let i = 0; i < SECRET_CODE.length; i++) {
  const input = document.createElement("input");
  input.id = `digit-${i}`;
  input.type = "text";
  input.inputMode = "numeric";
  input.maxLength = 1;
  input.setAttribute("aria-label", `Code digit ${i + 1}`);
  if (i === 0) input.autocomplete = "one-time-code";
  $("digits").append(input);
  digitInputs.push(input);
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(-1);
    $("code-error").textContent = "";
    if (input.value && i < digitInputs.length - 1) digitInputs[i + 1].focus();
    if (digitInputs.every(el => el.value)) checkCode();
  });
  input.addEventListener("keydown", e => {
    if (e.key === "Backspace" && !input.value && i > 0) digitInputs[i - 1].focus();
    if (e.key === "ArrowLeft" && i > 0) digitInputs[i - 1].focus();
    if (e.key === "ArrowRight" && i < digitInputs.length - 1) digitInputs[i + 1].focus();
  });
  input.addEventListener("paste", e => {
    e.preventDefault();
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, digitInputs.length - i);
    [...digits].forEach((d, n) => { digitInputs[i + n].value = d; });
    digitInputs[Math.min(i + digits.length, digitInputs.length - 1)].focus();
    if (digitInputs.every(el => el.value)) checkCode();
  });
}
$("hint").onclick = () => { $("hint-text").hidden = !$("hint-text").hidden; };
$("code-form").onsubmit = e => { e.preventDefault(); checkCode(); };
function checkCode() {
  if (unlocked) return;
  const code = digitInputs.map(el => el.value).join("");
  if (code.length !== SECRET_CODE.length) {
    $("code-error").textContent = "Please enter all six digits.";
    return;
  }
  if (code !== SECRET_CODE) {
    $("code-error").textContent = "That code didn’t work. Try again.";
    digitInputs.forEach(el => { el.value = ""; });
    digitInputs[0].focus();
    return;
  }
  unlocked = true;
  $("gate").hidden = true;
  $("intro").hidden = false;
  runIntro();
}
function addStars(container, count) {
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("i");
    dot.className = "star-dot";
    dot.style.left = `${(i * 37.71 + 7) % 100}%`;
    dot.style.top = `${(i * 61.37 + 13) % 100}%`;
    dot.style.animationDelay = `-${(i % 19) / 5}s`;
    container.append(dot);
  }
}
document.querySelectorAll(".stars-bg").forEach(el => addStars(el, 95));
let introTimer;
function finishIntro() {
  clearTimeout(introTimer);
  $("intro").hidden = true;
  $("surprise").hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
}
function runIntro() {
  const lines = ["For my dear sister...", "Gathering birthday wishes...", "Sending love and happiness...", "Preparing your blessings..."];
  let i = 0;
  function step() {
    if (i < lines.length) {
      $("intro-line").textContent = lines.slice(0, ++i).join("  ✦  ");
      introTimer = setTimeout(step, 650);
    } else {
      $("intro-title").textContent = "Happy Birthday, Sister!";
      introTimer = setTimeout(finishIntro, 1800);
    }
  }
  if (reducedMotion) finishIntro(); else step();
}
$("skip-intro").onclick = finishIntro;

const dialog = $("memory-dialog");
const content = $("dialog-content");
function openMemory(index) {
  const m = memories[index];
  content.replaceChildren();
  const img = document.createElement("img");
  img.className = "memory-photo";
  img.src = m.image;
  img.alt = m.title;
  const copy = document.createElement("div");
  copy.className = "dialog-copy";
  const title = document.createElement("h3");
  title.textContent = m.title;
  const note = document.createElement("p");
  note.textContent = m.note;
  copy.append(title, note);
  content.append(img, copy);
  if (!dialog.open) dialog.showModal();
}
$("close-dialog").onclick = () => dialog.close();
dialog.addEventListener("click", e => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }
});
const balloonIcons = ["🧸", "🎀", "💕", "✨", "🌷"];
const openedBalloons = new Set();
balloonIcons.forEach((icon, i) => {
  const button = document.createElement("button");
  button.className = "balloon";
  button.setAttribute("aria-label", `Open balloon blessing ${i + 1}`);
  const body = document.createElement("span");
  body.className = "balloon-body";
  body.textContent = icon;
  const string = document.createElement("span");
  string.className = "balloon-string";
  button.append(body, string);
  button.onclick = () => {
    openedBalloons.add(i);
    $("balloon-count").textContent = `${openedBalloons.size} of 5 blessings opened`;
    openMemory(i);
  };
  $("balloon-field").append(button);
});

let current = 0;
function renderGallery() {
  const stage = $("gallery-stage");
  stage.replaceChildren();
  for (let offset = -2; offset <= 2; offset++) {
    const index = (current + offset + memories.length) % memories.length;
    const m = memories[index];
    const card = document.createElement("button");
    card.className = "gallery-card";
    const distance = Math.abs(offset);
    card.style.transform = `translate(-50%, -50%) translateX(${offset * 36}%) rotate(${offset * 7}deg) scale(${1 - distance * .13})`;
    card.style.zIndex = String(5 - distance);
    card.style.opacity = String(1 - distance * .18);
    card.setAttribute("aria-label", offset === 0 ? `Open ${m.title}` : `Show ${m.title}`);
    const img = document.createElement("img");
    img.src = m.image;
    img.alt = m.title;
    img.draggable = false;
    const caption = document.createElement("span");
    caption.textContent = m.title;
    card.append(img, caption);
    card.onclick = () => {
      if (offset === 0) openMemory(index);
      else { current = index; renderGallery(); }
    };
    stage.append(card);
  }
  $("gallery-count").textContent = `${current + 1} / ${memories.length}`;
}
function moveGallery(direction) {
  current = (current + direction + memories.length) % memories.length;
  renderGallery();
}
$("gallery-prev").onclick = () => moveGallery(-1);
$("gallery-next").onclick = () => moveGallery(1);
$("gallery-stage").addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    moveGallery(e.key === "ArrowLeft" ? -1 : 1);
  }
});
let touchStart;
$("gallery-stage").addEventListener("touchstart", e => { touchStart = e.changedTouches[0].clientX; }, { passive: true });
$("gallery-stage").addEventListener("touchend", e => {
  const delta = e.changedTouches[0].clientX - touchStart;
  if (Math.abs(delta) > 35) moveGallery(delta < 0 ? 1 : -1);
}, { passive: true });
renderGallery();

$("open-letter").onclick = () => {
  content.replaceChildren();
  const paper = document.createElement("div");
  paper.className = "letter-paper";
  const p = document.createElement("p");
  paper.append(p);
  content.append(paper);
  const letter = "Dear sister, on your special day, I wish you a lifetime of happiness, good health, and peace. May you always be protected from harm and find strength whenever life feels difficult. May your dreams come true, your hard work be rewarded, and your heart be filled with love. Thank you for being my sister. I’m grateful for you every day. Happy Birthday! May this new chapter bring you endless blessings. ❤️";
  dialog.showModal();
  if (reducedMotion) { p.textContent = letter; return; }
  let n = 0;
  const timer = setInterval(() => {
    if (!dialog.open || !paper.isConnected) { clearInterval(timer); return; }
    p.textContent = letter.slice(0, ++n);
    if (n >= letter.length) clearInterval(timer);
  }, 24);
};

let tracks = [], trackIndex = -1;
const audio = $("audio");
function selectTrack(index) {
  if (!tracks.length) return;
  trackIndex = (index + tracks.length) % tracks.length;
  audio.src = tracks[trackIndex].url;
  $("track-title").textContent = tracks[trackIndex].name;
  $("track-status").textContent = `Track ${trackIndex + 1} of ${tracks.length}`;
  [...$("track-list").querySelectorAll("button")].forEach((b, i) => b.classList.toggle("active", i === trackIndex));
  audio.play().catch(() => {});
}
$("music-files").onchange = e => {
  const files = [...e.target.files];
  files.forEach(file => {
    tracks.push({ name: file.name.replace(/\.[^.]+$/, ""), url: URL.createObjectURL(file) });
    const li = document.createElement("li");
    const button = document.createElement("button");
    const index = tracks.length - 1;
    button.textContent = tracks[index].name;
    button.onclick = () => selectTrack(index);
    li.append(button);
    $("track-list").append(li);
  });
  if (trackIndex < 0 && tracks.length) selectTrack(0);
  e.target.value = "";
};
audio.onplay = () => $("record").classList.add("playing");
audio.onpause = () => $("record").classList.remove("playing");
audio.onended = () => { if (tracks.length) selectTrack(trackIndex + 1); };

const points = [[17,25],[43,13],[72,29],[35,65],[63,79],[84,57]];
const starFound = new Set();
const ns = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(ns, "svg");
svg.setAttribute("viewBox", "0 0 100 100");
svg.setAttribute("aria-hidden", "true");
const line = document.createElementNS(ns, "polyline");
line.setAttribute("points", points.map(p => p.join(",")).join(" "));
line.setAttribute("fill", "none");
line.setAttribute("stroke", "#ad867b55");
line.setAttribute("stroke-width", ".35");
svg.append(line);
$("constellation").append(svg);
points.forEach(([x,y], i) => {
  const b = document.createElement("button");
  b.className = "star-button";
  b.style.left = `${x}%`;
  b.style.top = `${y}%`;
  b.setAttribute("aria-label", `Open star blessing ${i + 1}`);
  b.onclick = () => {
    starFound.add(i);
    b.classList.add("found");
    $("star-count").textContent = `${starFound.size} of 6 stars discovered`;
    openMemory((i + 4) % memories.length);
  };
  $("constellation").append(b);
});

const foundGifts = new Set();
["🎀","🧸","💝","📦","🎁"].forEach((icon, i) => {
  const b = document.createElement("button");
  b.className = "gift";
  b.textContent = icon;
  b.setAttribute("aria-label", `Open gift ${i + 1}`);
  b.onclick = () => {
    if (foundGifts.has(i)) return;
    if ([0, 2, 4].includes(i)) {
      foundGifts.add(i);
      b.classList.add("found");
      $("gift-count").textContent = `${foundGifts.size} / 3 gifts found`;
      openMemory(i + 5);
    } else {
      content.replaceChildren();
      const copy = document.createElement("div");
      copy.className = "dialog-copy";
      const title = document.createElement("h3");
      title.textContent = "Keep looking! 💕";
      const p = document.createElement("p");
      p.textContent = "A birthday blessing is waiting in another gift.";
      copy.append(title, p);
      content.append(copy);
      dialog.showModal();
    }
  };
  $("gift-field").append(b);
});

let hearts = 0, heartTimer = null;
function stopHearts() {
  clearInterval(heartTimer);
  heartTimer = null;
  $("heart-field").querySelectorAll(".catch-heart").forEach(el => el.remove());
}
function spawnHeart() {
  const b = document.createElement("button");
  b.className = "catch-heart";
  b.textContent = ["❤️","💕","💖","💗"][Math.floor(Math.random() * 4)];
  b.setAttribute("aria-label", "Catch a heart");
  b.style.left = `${Math.random() * 83 + 2}%`;
  b.onclick = () => {
    b.remove();
    hearts++;
    $("heart-count").textContent = `${hearts} / 20 hearts`;
    if (hearts >= 20) {
      stopHearts();
      $("heart-secret").hidden = false;
    }
  };
  b.addEventListener("animationend", () => b.remove());
  // Keep hearts clickable for keyboard and reduced-motion users too.
  if (reducedMotion) {
    b.style.animation = "none";
    b.style.top = `${Math.random() * 75 + 5}%`;
    setTimeout(() => b.remove(), 4000);
  }
  $("heart-field").append(b);
}
$("start-hearts").onclick = () => {
  $("start-hearts").hidden = true;
  spawnHeart();
  heartTimer = setInterval(spawnHeart, 550);
};
new IntersectionObserver(entries => {
  if (!entries[0].isIntersecting && heartTimer) {
    stopHearts();
    $("start-hearts").hidden = false;
    $("start-hearts").textContent = "Resume collecting";
  }
}).observe($("heart-field"));
