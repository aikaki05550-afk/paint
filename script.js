const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
let painting = false;
let currentColor = "#7dd3fc";

/* ================= AUDIO ================= */
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let bgNodes = [];
let musicOn = true;
let melodyTimer = null;

/* -------- COLOR SOUNDS -------- */
function playColorSound(freq) {
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = "triangle";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.18, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.7);
  o.connect(g);
  g.connect(audioCtx.destination);
  o.start();
  o.stop(audioCtx.currentTime + 0.7);
}

/* -------- BACKGROUND MUSIC -------- */
function stopMusic() {
  bgNodes.forEach(n => n.stop());
  bgNodes = [];
  if (melodyTimer) clearInterval(melodyTimer);
  melodyTimer = null;
}

function startDrone(base) {
  for (let i = 1; i <= 3; i++) {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.value = base * i;
    g.gain.value = 0.02;
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    bgNodes.push(o);
  }
}

function startCosmicMelody() {
  const notes = [220, 247, 262, 294, 330, 392];
  melodyTimer = setInterval(() => {
    const freq = notes[Math.floor(Math.random() * notes.length)];
    playColorSound(freq);
  }, 1200);
}

function startMusic(type) {
  stopMusic();
  if (type === "cosmic") {
    startDrone(110);
    startCosmicMelody();
    return;
  }

  const bases = {
    space: 110,
    dream: 160,
    pulse: 220,
    nebula: 90
  };
  startDrone(bases[type]);
}

/* ================= PALETTE ================= */
const colors = [
  "#FF6B6B","#FF8E72","#FFA07A","#FFB6A3",
  "#FFD700","#FFA500","#FF6347","#FF4500",
  "#FFE4B5","#FFDAB9","#FFE4E1","#FFF0F5",
  "#DDA0DD","#EE82EE","#DA70D6","#BA55D3",
  "#9370DB","#8A2BE2","#7B68EE","#6A5ACD",
  "#87CEEB","#00BFFF","#1E90FF","#0000FF",
  "#00CED1","#20B2AA","#48D1CC","#7FFFD4",
  "#00FA9A","#00FF7F","#32CD32","#FFB6C1"
];

const palette = document.getElementById("palette");
colors.forEach((c, i) => {
  const b = document.createElement("button");
  b.className = "color";
  b.style.background = c;
  b.onclick = () => {
    currentColor = c;
    playColorSound(300 + i * 40);
  };
  palette.appendChild(b);
});

/* ================= PAINT ================= */
canvas.onmousedown = () => painting = true;
canvas.onmouseup = () => painting = false;
canvas.onmouseleave = () => painting = false;

canvas.onmousemove = e => {
  if (!painting) return;
  const r = canvas.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;

  ctx.fillStyle = currentColor;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fill();

  // добавляем тень для глубины
  ctx.fillStyle = currentColor + "40";
  ctx.beginPath();
  ctx.arc(x + 3, y + 3, 14, 0, Math.PI * 2);
  ctx.fill();

  paw(e.clientX, e.clientY);
};

function paw(x, y) {
  const p = document.createElement("div");
  p.className = "paw";
  p.style.left = x - 13 + "px";
  p.style.top = y - 13 + "px";
  document.body.appendChild(p);
  setTimeout(() => p.remove(), 700);
}

/* ================= IMAGES ================= */
const images = [
  null,
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-ZQXn7D1kZ3-2NUrictd9OcqnxFtytHnncw&s",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTM8TMZXUBTSlyJpYc0IPHqqf-0FI8HIeZLuQ&s",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVEbTGOJdYWiiQreuLH1S_h635IEqbTd6ynA&s",
  "https://ck.ot7.ru/uploads/1/0/6/Chernaya-dyra_10664.jpg",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjitNa-EGKOWhP9U8Qt2p8822R2S2OraL5SQ&s"
];

const animalsDiv = document.getElementById("animals");

images.forEach(src => {
  const img = document.createElement("div");
  img.className = "animal";

  if (src) {
    img.style.backgroundImage = `url(${src})`;
    img.style.backgroundSize = "cover";
  } else {
    img.textContent = "➕";
    img.style.fontSize = "32px";
    img.style.display = "flex";
    img.style.alignItems = "center";
    img.style.justifyContent = "center";
  }

  img.onclick = () => {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!src) return;
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.src = src;
    i.onload = () => ctx.drawImage(i, 150, 40, 300, 320);
  };

  animalsDiv.appendChild(img);
});

/* ================= MUSIC CONTROLS ================= */
const musicToggle = document.getElementById("musicToggle");
const musicSelect = document.getElementById("musicSelect");
const clearBtn = document.getElementById("clearBtn");

clearBtn.onclick = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  playColorSound(400);
};

musicToggle.onclick = () => {
  musicOn = !musicOn;
  if (musicOn) {
    startMusic(musicSelect.value);
    musicToggle.textContent = "🎵 Music ON";
  } else {
    stopMusic();
    musicToggle.textContent = "🔇 Music OFF";
  }
};

musicSelect.onchange = e => {
  if (musicOn) startMusic(e.target.value);
};

/* ================= PIANO ================= */
document.querySelectorAll(".key").forEach(k => {
  k.onclick = () => playColorSound(k.dataset.note);
});
