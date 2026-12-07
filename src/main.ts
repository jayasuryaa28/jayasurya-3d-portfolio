import "./styles.css";
import { retroAudio } from "./audio";
import { CERTIFICATIONS, LEVELS, OWNER, PROJECTS, SERVICES, SKILLS } from "./data";
import type { LevelConfig, ProjectItem } from "./types";
import { World3D } from "./world3d";

const coinsCounter = document.getElementById("coins-counter") as HTMLElement;
let coins = 0;

const worldContainer = document.getElementById("three-root") as HTMLElement;
const world = new World3D(worldContainer, (hitType) => {
  if (hitType === "brick") {
    retroAudio.smashBlock();
  } else {
    coins += 1;
    coinsCounter.textContent = `COINS ${coins}`;
    retroAudio.coinPop();
  }
});

const bootScreen = document.getElementById("boot-screen") as HTMLElement;
const bootBarFill = document.getElementById("boot-bar-fill") as HTMLElement;
const vhsOverlay = document.getElementById("vhs-overlay") as HTMLElement;

const hudLevelLabel = document.getElementById("hud-level-label") as HTMLElement;
const hudLevelTitle = document.getElementById("hud-level-title") as HTMLElement;
const hudMood = document.getElementById("hud-mood") as HTMLElement;
const hudDialogue = document.getElementById("hud-dialogue") as HTMLElement;
const heartsBox = document.getElementById("hearts-box") as HTMLElement;
const skillsCounter = document.getElementById("skills-counter") as HTMLElement;
const inventoryBar = document.getElementById("inventory-bar") as HTMLElement;
const scrollPctEl = document.getElementById("scroll-pct") as HTMLElement;
const progressSegments = document.getElementById("progress-segments") as HTMLElement;

const panelHero = document.getElementById("panel-hero") as HTMLElement;
const panelProjects = document.getElementById("panel-projects") as HTMLElement;
const panelQsil = document.getElementById("panel-qsil") as HTMLElement;
const panelCerts = document.getElementById("panel-certs") as HTMLElement;
const panelContact = document.getElementById("panel-contact") as HTMLElement;

const projectsGrid = document.getElementById("projects-grid") as HTMLElement;
const filterButtons = document.querySelectorAll<HTMLButtonElement>(".filter-btn");
const certsList = document.getElementById("certs-list") as HTMLElement;
const servicesList = document.getElementById("services-list") as HTMLElement;

const modal = document.getElementById("project-modal") as HTMLElement;
const modalClose = document.getElementById("modal-close") as HTMLElement;
const modalCat = document.getElementById("modal-cat") as HTMLElement;
const modalTitle = document.getElementById("modal-title") as HTMLElement;
const modalDesc = document.getElementById("modal-desc") as HTMLElement;
const modalFeaturesWrap = document.getElementById("modal-features-wrap") as HTMLElement;
const modalFeatures = document.getElementById("modal-features") as HTMLElement;
const modalTech = document.getElementById("modal-tech") as HTMLElement;
const modalVision = document.getElementById("modal-vision") as HTMLElement;
const modalLink = document.getElementById("modal-link") as HTMLAnchorElement;

const sndToggle = document.getElementById("snd-toggle") as HTMLButtonElement;
const crtToggle = document.getElementById("crt-toggle") as HTMLButtonElement;
const lvlButtons = document.querySelectorAll<HTMLButtonElement>(".lvl-btn");
const questButtons = document.querySelectorAll<HTMLButtonElement>(".quest-btn");
const emailCta = document.getElementById("email-cta") as HTMLAnchorElement;

const SEG_COUNT = 12;
for (let i = 0; i < SEG_COUNT; i++) {
  const seg = document.createElement("div");
  seg.className = "prog-seg";
  progressSegments.appendChild(seg);
}
const segEls = progressSegments.querySelectorAll<HTMLElement>(".prog-seg");

let targetScroll = 0;
let smoothScroll = 0;
let lastLevelId = -1;
const unlockedSkills = new Set<string>();

// Boot Sequence
let bootPct = 0;
const bootTimer = window.setInterval(() => {
  bootPct += 25;
  bootBarFill.style.width = `${Math.min(bootPct, 100)}%`;
  if (bootPct >= 100) {
    window.clearInterval(bootTimer);
    window.setTimeout(() => bootScreen.classList.add("done"), 200);
  }
}, 140);

// Local Time (Puducherry IST)
function updateLocalTime(): void {
  const el = document.getElementById("local-time");
  if (!el) return;
  try {
    const ist = new Date().toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit"
    });
    el.textContent = `INDIA · ${ist} IST`;
  } catch {
    el.textContent = "INDIA · IST";
  }
}
updateLocalTime();
window.setInterval(updateLocalTime, 30000);

// Projects Grid & Modal
function renderProjects(filter = "ALL"): void {
  projectsGrid.innerHTML = "";
  const filtered = PROJECTS.filter((p) => {
    if (filter === "ALL") return true;
    if (filter === "AI") return p.group === "AI";
    if (filter === "WEB") return p.group === "WEB" || p.group === "3D";
    return p.group === "MOBILE" || p.group === "EXP";
  });

  filtered.forEach((p) => {
    const btn = document.createElement("button");
    btn.className = "proj-card";
    btn.innerHTML = `
      <div class="proj-num">CARTRIDGE #${p.num}</div>
      <div class="proj-name">${p.name}</div>
      <div class="proj-cat">${p.category.split("|")[0].trim()}</div>
    `;
    btn.addEventListener("click", () => openProjectModal(p));
    projectsGrid.appendChild(btn);
  });
}
renderProjects("ALL");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderProjects(btn.dataset.filter || "ALL");
    retroAudio.click();
  });
});

function openProjectModal(p: ProjectItem): void {
  modalCat.textContent = p.category;
  modalTitle.textContent = `${p.num}. ${p.name}`;
  modalDesc.textContent = p.desc;

  modalFeatures.innerHTML = "";
  if (p.features.length > 0) {
    modalFeaturesWrap.classList.remove("hidden");
    p.features.forEach((f) => {
      const li = document.createElement("li");
      li.textContent = f;
      modalFeatures.appendChild(li);
    });
  } else {
    modalFeaturesWrap.classList.add("hidden");
  }

  modalTech.innerHTML = "";
  p.tech.forEach((t) => {
    const sp = document.createElement("span");
    sp.className = "chip";
    sp.textContent = t;
    modalTech.appendChild(sp);
  });

  modalVision.textContent = p.vision ? `Vision: ${p.vision}` : "";
  if (p.link) {
    modalLink.href = p.link;
    modalLink.classList.remove("hidden");
  } else {
    modalLink.classList.add("hidden");
  }

  modal.classList.remove("hidden");
  retroAudio.skillPickup();
}

modalClose.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

// Certifications & Services
CERTIFICATIONS.forEach((c) => {
  const div = document.createElement("div");
  div.className = "cert-item";
  div.innerHTML = `<strong>${c.num}. ${c.title}</strong><span>${c.desc}</span>`;
  certsList.appendChild(div);
});

SERVICES.forEach((s) => {
  const div = document.createElement("div");
  div.className = "svc-item";
  div.textContent = `★ ${s.toUpperCase()}`;
  servicesList.appendChild(div);
});

// Controls
sndToggle.addEventListener("click", () => {
  const on = retroAudio.toggle();
  sndToggle.textContent = on ? "SND: ON" : "SND: OFF";
  sndToggle.classList.toggle("active", on);
  sndToggle.setAttribute("aria-pressed", String(on));
});

crtToggle.addEventListener("click", () => {
  const isOn = document.body.classList.toggle("crt-active");
  crtToggle.textContent = isOn ? "CRT: ON" : "CRT: OFF";
  crtToggle.classList.toggle("active", isOn);
  crtToggle.setAttribute("aria-pressed", String(isOn));
  retroAudio.click();
});

lvlButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = parseFloat(btn.dataset.target || "0");
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: target * maxScroll, behavior: "smooth" });
    retroAudio.click();
  });
});

questButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    questButtons.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    const quest = btn.dataset.quest || "Project";
    emailCta.href = `mailto:${OWNER.email}?subject=${encodeURIComponent("Quest: " + quest)}`;
    retroAudio.skillPickup();
  });
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Escape") modal.classList.add("hidden");
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
    e.preventDefault();
    world.triggerJump();
    retroAudio.playTone(392, 0.07, "square", 0.04);
  } else if (e.code === "ArrowRight" || e.code === "KeyD") {
    window.scrollBy({ top: 180, behavior: "smooth" });
  } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
    window.scrollBy({ top: -180, behavior: "smooth" });
  }
}, { capture: true });

window.addEventListener("keyup", (e) => {
  if (e.code === "Space") e.preventDefault();
}, { capture: true });

worldContainer.addEventListener("click", () => {
  retroAudio.playTone(392, 0.07, "square", 0.04);
});

function getCurrentLevel(p: number): LevelConfig {
  return LEVELS.find((l) => p >= l.start && p < l.end) || LEVELS[LEVELS.length - 1];
}

function renderInventory(): void {
  inventoryBar.innerHTML = "";
  if (unlockedSkills.size === 0) {
    inventoryBar.innerHTML = '<span class="inv-empty">Scroll to collect 3D skill orbs...</span>';
    return;
  }
  unlockedSkills.forEach((name) => {
    const chip = document.createElement("span");
    chip.className = "inv-item";
    chip.textContent = name;
    inventoryBar.appendChild(chip);
  });
  inventoryBar.scrollLeft = 0;
}

function updateHUD(p: number): LevelConfig {
  const lvl = getCurrentLevel(p);
  scrollPctEl.textContent = `SCROLL ${Math.round(p * 100)}%`;

  const filledCount = Math.round(p * SEG_COUNT);
  segEls.forEach((s, idx) => s.classList.toggle("filled", idx < filledCount));

  if (lvl.id !== lastLevelId) {
    lastLevelId = lvl.id;
    hudLevelLabel.textContent = lvl.label;
    hudLevelTitle.textContent = lvl.title;
    hudMood.textContent = lvl.mood;
    hudDialogue.textContent = lvl.dialogue;

    lvlButtons.forEach((b) => {
      b.classList.toggle(
        "active",
        (lvl.id === 0 && b.textContent === "0") || (Math.floor(lvl.id) === Number(b.textContent) && lvl.id !== 0.5)
      );
    });
    if (lvl.id > 0) retroAudio.levelUp();
  }

  vhsOverlay.classList.toggle("hidden", lvl.theme !== "rewind");

  const isDead = p >= 0.43 && p < 0.51;
  heartsBox.querySelectorAll(".heart").forEach((h) => {
    h.className = isDead ? "heart empty" : "heart full";
  });

  panelHero.classList.toggle("hidden", p > 0.075);
  panelProjects.classList.toggle("hidden", !(p >= 0.53 && p < 0.68));
  panelQsil.classList.toggle("hidden", !(p >= 0.68 && p < 0.80));
  panelCerts.classList.toggle("hidden", !(p >= 0.80 && p < 0.90));
  panelContact.classList.toggle("hidden", p < 0.90);

  let added = false;
  SKILLS.forEach((sk) => {
    if (p >= sk.at && !unlockedSkills.has(sk.name)) {
      unlockedSkills.add(sk.name);
      world.collectSkill(sk.name);
      added = true;
    }
  });
  if (added) {
    retroAudio.skillPickup();
    renderInventory();
  }
  skillsCounter.textContent = `SKILLS ${unlockedSkills.size}/${SKILLS.length}`;
  return lvl;
}

window.addEventListener(
  "scroll",
  () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  },
  { passive: true }
);

function animate(now: number): void {
  smoothScroll += (targetScroll - smoothScroll) * 0.12;
  const lvl = updateHUD(smoothScroll);
  world.update(smoothScroll, lvl, now, smoothScroll * 24);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
