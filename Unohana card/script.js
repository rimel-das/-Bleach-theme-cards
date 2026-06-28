const card = document.querySelector(".tybw-card");
const title = document.querySelector(".tybw-card .tybw-h2");
const subtitle = document.querySelector(".tybw-card .tybw-section-label");
const image = document.querySelector(".tybw-card-image");
const buttons = document.querySelectorAll(".tybw-btn");
const buttonsContainer = document.querySelector(".tybw-button-row");
const reiatsu = document.querySelector(".tybw-reiatsu");

// Create spiritual aura behind image
const cardMedia = document.querySelector(".tybw-card-media");
const imageAura = document.createElement("span");
imageAura.className = "tybw-image-aura";
if (cardMedia) cardMedia.insertBefore(imageAura, image);

// Create glass reflection
const glassReflection = document.createElement("span");
glassReflection.className = "tybw-glass-reflection";
card.appendChild(glassReflection);

// Card flip functionality
const flipBtn = document.querySelector(".tybw-flip-btn");

if (flipBtn) {
  const toggle = (e) => {
    e.stopPropagation();
    card.classList.toggle("--flipped");
  };

  // click
  flipBtn.addEventListener("click", toggle);

  // keyboard — Enter or Space
  flipBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle(e);
    }
  });
}

// Theme Switcher
const themeBtn = document.querySelector(".tybw-theme-btn");
const themes = ["soul-society", "hueco-mundo", "wandenreich", "karakura-town"];
let currentThemeIndex = 0;

function loadTheme() {
  const savedTheme = localStorage.getItem("bleachCardTheme") || "soul-society";
  document.documentElement.setAttribute("data-theme", savedTheme);
  currentThemeIndex = themes.indexOf(savedTheme);
}

function switchTheme() {
  currentThemeIndex = (currentThemeIndex + 1) % themes.length;
  const newTheme = themes[currentThemeIndex];
  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("bleachCardTheme", newTheme);
}

if (themeBtn) {
  themeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    switchTheme();
  });

  // Keyboard support
  themeBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      switchTheme();
    }
  });
}

loadTheme();

// Character Voice Quotes
const quotes = [
  {
    text: "Healing and fighting are two sides of the same coin.",
    author: "Unohana",
  },
  {
    text: "Strength isn't about power, it's about protecting those you care for.",
    author: "Unohana",
  },
  {
    text: "A captain's duty is to guide their division with wisdom and compassion.",
    author: "Unohana",
  },
  {
    text: "The real battle begins when you can no longer rely on your strength.",
    author: "Unohana",
  },
];

function showQuote() {
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  const bubble = document.createElement("div");
  bubble.className = "tybw-quote-bubble";
  bubble.innerHTML = `
    <p class="tybw-quote-text">"${quote.text}"</p>
    <p class="tybw-quote-author">— ${quote.author}</p>
  `;
  document.body.appendChild(bubble);

  setTimeout(() => {
    bubble.classList.add("--removing");
    setTimeout(() => bubble.remove(), 500);
  }, 4000);
}

// Show quote on card hover
card.addEventListener("mouseenter", () => {
  if (Math.random() > 0.7) showQuote();
});

// Prevent button scroll to top
const allButtons = document.querySelectorAll("a.tybw-btn");
allButtons.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
  });
});

let targetShadowX = 0;
let targetShadowY = 0;
let currentShadowX = 0;
let currentShadowY = 0;
let sparkleTimeout = null;
let streakTimeout = null;
let shockwaveActive = false;
let particlePaused = false;
let isPointerInside = false;
let lastPointerX = 0;
let lastPointerY = 0;
let pointerPending = false;
let mainAnimationFrame = null;
let lastMouseTime = 0;
const MOUSE_THROTTLE = 16; // ~60fps

let idleFrame = null;
let cardRect = null;
let buttonRects = [];

function updateRects() {
  cardRect = card.getBoundingClientRect();
  buttonRects = Array.from(buttons).map(button => {
    const rect = button.getBoundingClientRect();
    return {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height
    };
  });
}

const parallaxTarget = {
  imageX: 0,
  imageY: 0,
  titleX: 0,
  titleY: 0,
  subtitleX: 0,
  subtitleY: 0,
  buttonsX: 0,
  buttonsY: 0,
  reiatsuX: 0,
  reiatsuY: 0,
};

const parallaxCurrent = {
  imageX: 0,
  imageY: 0,
  titleX: 0,
  titleY: 0,
  subtitleX: 0,
  subtitleY: 0,
  buttonsX: 0,
  buttonsY: 0,
  reiatsuX: 0,
  reiatsuY: 0,
};

// =====================================================
// UNIFIED ANIMATION LOOP (Performance Optimization)
// =====================================================
function mainAnimationUpdate(timestamp) {
  // Update card shadow
  currentShadowX += (targetShadowX - currentShadowX) * 0.14;
  currentShadowY += (targetShadowY - currentShadowY) * 0.14;

  card.style.boxShadow = `${currentShadowX}px ${currentShadowY}px 20px rgba(0,163,196,0.35), ${-currentShadowX * 1.1}px ${-currentShadowY * 1.1}px 40px rgba(230,0,103,0.15)`;

  // Update parallax
  const ease = 0.14;
  for (const key in parallaxCurrent) {
    const delta = parallaxTarget[key] - parallaxCurrent[key];
    if (Math.abs(delta) > 0.2) {
      parallaxCurrent[key] += delta * ease;
    } else {
      parallaxCurrent[key] = parallaxTarget[key];
    }
  }

  image.style.transform = `translate3d(${parallaxCurrent.imageX}px, ${parallaxCurrent.imageY}px, 0)`;
  title.style.transform = `translate3d(${parallaxCurrent.titleX}px, ${parallaxCurrent.titleY}px, 0)`;
  subtitle.style.transform = `translate3d(${parallaxCurrent.subtitleX}px, ${parallaxCurrent.subtitleY}px, 0)`;

  if (buttonsContainer) {
    buttonsContainer.style.transform = `translate3d(${parallaxCurrent.buttonsX}px, ${parallaxCurrent.buttonsY}px, 0)`;
  }
  if (reiatsu) {
    reiatsu.style.transform = `translate3d(${parallaxCurrent.reiatsuX}px, ${parallaxCurrent.reiatsuY}px, 0)`;
  }

  // Update idle tilt
  if (!isPointerInside) {
    const t = timestamp / 4500;
    const rx = Math.sin(t) * 0.8;
    const ry = Math.cos(t * 1.1) * 0.9;
    applyCardTransform(rx, ry, 1.01);
  }

  // Update particles
  particles.forEach((p) => {
    if (!particlePaused) {
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -32 || p.x < -40 || p.x > 380) {
        p.y = 520 + Math.random() * 80;
        p.x = Math.random() * 340;
      }
      if (p.type === "petal") {
        p.angle += p.rotSpeed;
      }
    }
    const rotation = p.type === "petal" ? ` rotate(${p.angle}deg)` : "";
    p.el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)${rotation}`;
  });

  mainAnimationFrame = requestAnimationFrame(mainAnimationUpdate);
}

// Start main animation loop
mainAnimationFrame = requestAnimationFrame(mainAnimationUpdate);

// Cleanup function
function cleanupAnimations() {
  if (mainAnimationFrame) {
    cancelAnimationFrame(mainAnimationFrame);
  }
  if (sparkleTimeout) clearTimeout(sparkleTimeout);
  if (streakTimeout) clearTimeout(streakTimeout);
}

// Cleanup on page unload
window.addEventListener("beforeunload", cleanupAnimations);

function applyCardTransform(rx, ry, scale = 1.03) {
  card.style.transform = `
        perspective(1200px)
        rotateX(${rx}deg)
        rotateY(${ry}deg)
        scale(${scale})
    `;
}

// =====================================================
// MOUSE EVENT HANDLING (Throttled for performance)
// =====================================================
function handleCardPointer(clientX, clientY) {
  if (!cardRect) {
    updateRects();
  }

  const x = clientX - cardRect.left;
  const y = clientY - cardRect.top;
  const normX = x / cardRect.width - 0.5;
  const normY = y / cardRect.height - 0.5;
  const rx = normY * -14;
  const ry = normX * 14;

  isPointerInside = true;
  if (idleFrame) {
    cancelAnimationFrame(idleFrame);
    idleFrame = null;
  }

  applyCardTransform(rx, ry, 1.03);
  card.style.setProperty("--x", `${x}px`);
  card.style.setProperty("--y", `${y}px`);
  card.style.setProperty(
    "--ref-x",
    `${Math.max(0, Math.min((x / cardRect.width) * 100, 100))}%`,
  );
  card.style.setProperty(
    "--ref-y",
    `${Math.max(0, Math.min((y / cardRect.height) * 100, 100))}%`,
  );

  // Update glass reflection position
  glassReflection.style.setProperty("--gx", `${x}px`);
  glassReflection.style.setProperty("--gy", `${y}px`);

  parallaxTarget.imageX = normX * 14;
  parallaxTarget.imageY = normY * 14;
  parallaxTarget.titleX = normX * 8;
  parallaxTarget.titleY = normY * 8;
  parallaxTarget.subtitleX = normX * 6;
  parallaxTarget.subtitleY = normY * 6;
  parallaxTarget.buttonsX = normX * 10;
  parallaxTarget.buttonsY = normY * 10;
  parallaxTarget.reiatsuX = normX * 18;
  parallaxTarget.reiatsuY = normY * 18;

  buttons.forEach((button, idx) => {
    const bRect = buttonRects[idx];
    if (!bRect) return;
    const bx = clientX - bRect.left - bRect.width / 2;
    const by = clientY - bRect.top - bRect.height / 2;
    const mx = Math.max(Math.min(bx / 20, 4), -4);
    const my = Math.max(Math.min(by / 20, 4), -4);
    button.style.transform = `translate(${mx}px, ${my}px)`;
  });

  targetShadowX = -normX * 18;
  targetShadowY = -normY * 18;
}

card.addEventListener("mousemove", (e) => {
  const now = Date.now();
  if (now - lastMouseTime >= MOUSE_THROTTLE) {
    lastMouseTime = now;
    handleCardPointer(e.clientX, e.clientY);
  }
});

card.addEventListener("mouseenter", () => {
  particlePaused = true;
  isPointerInside = true;
  updateRects();
});

card.addEventListener("mouseleave", () => {
  parallaxTarget.imageX = 0;
  parallaxTarget.imageY = 0;
  parallaxTarget.titleX = 0;
  parallaxTarget.titleY = 0;
  parallaxTarget.subtitleX = 0;
  parallaxTarget.subtitleY = 0;
  parallaxTarget.buttonsX = 0;
  parallaxTarget.buttonsY = 0;
  parallaxTarget.reiatsuX = 0;
  parallaxTarget.reiatsuY = 0;
  particlePaused = false;
  isPointerInside = false;
  card.style.setProperty("--ref-x", "50%");
  card.style.setProperty("--ref-y", "50%");

  targetShadowX = 0;
  targetShadowY = 0;
});

window.addEventListener("resize", updateRects);
window.addEventListener("scroll", updateRects);

// ---------------------
// BUTTON RIPPLE
// ---------------------
buttons.forEach((button) => {
  button.addEventListener("click", function (e) {
    const ripple = document.createElement("span");
    const rect = this.getBoundingClientRect();
    ripple.className = "ripple";
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    this.appendChild(ripple);
    setTimeout(() => {
      ripple.remove();
    }, 600);
  });
});

// ======================================
// FLOATING REIATSU
// ======================================
const container = document.querySelector(".tybw-reiatsu");
const particles = [];
const TOTAL = 24;
const PETAL_COUNT = 8;
for (let i = 0; i < TOTAL; i++) {
  const p = document.createElement("span");
  p.className = "particle";
  const size = Math.random() * 6 + 2;
  p.style.width = size + "px";
  p.style.height = size + "px";
  p.style.background = Math.random() > 0.5 ? "#00A3C4" : "#E60067";
  container.appendChild(p);
  particles.push({
    type: "particle",
    el: p,
    x: Math.random() * 340,
    y: Math.random() * 500,
    speed: 0.3 + Math.random() * 0.7,
    drift: (Math.random() - 0.5) * 0.4,
    angle: 0,
    rotSpeed: 0,
  });
}
for (let i = 0; i < PETAL_COUNT; i++) {
  const p = document.createElement("span");
  p.className = "petal";
  const size = Math.random() * 8 + 8;
  p.style.width = `${size}px`;
  p.style.height = `${size * 1.1}px`;
  p.style.opacity = 0.75;
  container.appendChild(p);
  particles.push({
    type: "petal",
    el: p,
    x: Math.random() * 340,
    y: Math.random() * 500,
    speed: 0.08 + Math.random() * 0.18,
    drift: (Math.random() - 0.5) * 0.24,
    angle: Math.random() * 360,
    rotSpeed: (Math.random() - 0.5) * 0.35,
  });
}

// Particles are now animated in the unified mainAnimationUpdate loop

function createSparkle() {
  const maxSparkles = 10;
  const existing = card.querySelectorAll(".sparkle").length;
  if (existing >= maxSparkles) return;
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  const size = Math.random() * 5 + 3;
  sparkle.style.width = `${size}px`;
  sparkle.style.height = `${size}px`;
  sparkle.style.left = `${Math.random() * 100}%`;
  sparkle.style.top = `${Math.random() * 100}%`;
  card.appendChild(sparkle);
  setTimeout(
    () => {
      sparkle.remove();
    },
    1200 + Math.random() * 600,
  );
}

function scheduleSparkle() {
  sparkleTimeout = setTimeout(
    () => {
      createSparkle();
      scheduleSparkle();
    },
    800 + Math.random() * 1200,
  );
}

function createShockwave() {
  if (shockwaveActive) return;
  shockwaveActive = true;
  const wave = document.createElement("span");
  wave.className = "shockwave";
  const rect = image.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();
  wave.style.left = `${rect.left - cardRect.left + rect.width / 2}px`;
  wave.style.top = `${rect.top - cardRect.top + rect.height / 2}px`;
  card.appendChild(wave);
  wave.addEventListener("animationend", () => {
    wave.remove();
    shockwaveActive = false;
  });
  setTimeout(() => {
    if (wave.parentElement) wave.remove();
    shockwaveActive = false;
  }, 900);
}

function createEnergyStreak() {
  const streak = document.createElement("span");
  streak.className = "energy-streak";
  streak.style.transform = `rotate(${Math.random() * 120 - 60}deg)`;
  card.appendChild(streak);
  streak.addEventListener("animationend", () => streak.remove());
  setTimeout(() => {
    if (streak.parentElement) streak.remove();
  }, 900);
  streakTimeout = setTimeout(createEnergyStreak, 8000 + Math.random() * 7000);
}

image.addEventListener("mouseenter", createShockwave);

scheduleSparkle();
streakTimeout = setTimeout(createEnergyStreak, 8000 + Math.random() * 7000);
