// === Configuración MQTT
const broker = "ws://broker.hivemq.com:8000/mqtt";
const clientId = "webClient_" + Math.random().toString(16).substr(2, 8);

const client = mqtt.connect(broker, {
  clientId: clientId,
  clean: true,
  connectTimeout: 10000,
  reconnectPeriod: 3000,
});

// === Temas MQTT
const topics = {
  temp: "horus/vvb/temperatura",
  hum: "horus/vvb/humedad",
  press: "horus/vvb/presion",
  alt: "horus/vvb/altitud",
  pm25: "horus/vvb/pm25",
  pm10: "horus/vvb/pm10",
  windSpeed: "horus/vvb/wind_speed",
  windDir: "horus/vvb/wind_direction",
  gas: "horus/vvb/gas",
  lluvia: "horus/vvb/lluvia"
};

// === Elementos del DOM
const elements = {};
Object.keys(topics).forEach(key => {
  const id = key === 'windSpeed' ? 'wind' : key;
  const el = document.getElementById(id);
  if (el) elements[key] = el;
});

// === Conexión MQTT
client.on("connect", () => {
  console.log("✅ Conectado a broker.hivemq.com:8000");
  Object.values(topics).forEach(topic => {
    client.subscribe(topic, (err) => {
      if (err) console.error("❌ Error al suscribirse:", topic);
      else console.log("📌 Suscrito a:", topic);
    });
  });
});

client.on("message", (topic, payload) => {
  const value = payload.toString().trim();
  if (!value) return;

  const key = Object.keys(topics).find(k => topics[k] === topic);
  const el = elements[key];
  if (!el) return;

  if (key === "temp") el.textContent = `${value} °C`;
  else if (key === "press") el.textContent = `${value} hPa`;
  else if (key === "windSpeed") el.textContent = `${value} km/h`;
  else if (key === "windDir") el.textContent = `${value} °`;
  else if (key === "gas") el.textContent = `${value} kΩ`;
  else if (key === "lluvia") el.textContent = `${value} mm`;
  else el.textContent = value;
});

client.on("error", (err) => {
  console.error("❌ Error MQTT:", err.message || err);
});

// === Modo claro/oscuro
const checkbox = document.querySelector(".theme-switch__checkbox");
if (checkbox) {
  const body = document.body;
  const isDark = localStorage.getItem("darkMode") === "true";

  if (isDark) {
    body.classList.replace("light-mode", "dark-mode");
    checkbox.checked = true;
  }

  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      body.classList.replace("light-mode", "dark-mode");
      localStorage.setItem("darkMode", "true");
    } else {
      body.classList.replace("dark-mode", "light-mode");
      localStorage.setItem("darkMode", "false");
    }
    updateBackgroundEffects();
  });
}

// === Efectos de fondo (partículas o lluvia)
function updateBackgroundEffects() {
  document.querySelector('.particles')?.remove();
  document.querySelector('.rain')?.remove();

  const body = document.body;
  if (body.classList.contains('light-mode')) {
    createParticles();
  } else {
    createRain();
  }
}

function createParticles() {
  const particles = document.createElement('div');
  particles.classList.add('particles');

  for (let i = 0; i < 50; i++) {
    const dot = document.createElement('div');
    dot.classList.add('particle');
    dot.style.left = Math.random() * 100 + 'vw';
    dot.style.top = Math.random() * 100 + 'vh';
    dot.style.setProperty('--delay', Math.random());
    particles.appendChild(dot);
  }
  document.body.appendChild(particles);
}

function createRain() {
  const rain = document.createElement('div');
  rain.classList.add('rain');

  for (let i = 0; i < 40; i++) {
    const drop = document.createElement('div');
    drop.classList.add('raindrop');
    drop.style.left = Math.random() * 100 + 'vw';
    drop.style.animationDuration = (Math.random() * 2 + 1) + 's';
    drop.style.opacity = Math.random() * 0.6 + 0.4;
    rain.appendChild(drop);
  }
  document.body.appendChild(rain);
}

// Inicializar efectos al cargar
document.addEventListener('DOMContentLoaded', updateBackgroundEffects);