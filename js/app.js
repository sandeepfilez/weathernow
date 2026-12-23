const API = "https://api.open-meteo.com/v1/forecast";
const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const $ = (id) => document.getElementById(id);

const state = { unit: "celsius", weather: null, place: null };
const weatherCodes = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Dense drizzle", "🌧️"],
  56: ["Freezing drizzle", "🌧️"], 57: ["Heavy freezing drizzle", "🌧️"],
  61: ["Slight rain", "🌦️"], 63: ["Moderate rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"], 67: ["Heavy freezing rain", "🌧️"],
  71: ["Slight snow", "🌨️"], 73: ["Moderate snow", "🌨️"], 75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "❄️"], 80: ["Rain showers", "🌦️"], 81: ["Rain showers", "🌧️"],
  82: ["Violent rain showers", "⛈️"], 85: ["Snow showers", "🌨️"], 86: ["Heavy snow showers", "❄️"],
   чест: ["Thunderstorm", "⛈️"], 95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with hail", "⛈️"],
  99: ["Thunderstorm with hail", "⛈️"]
};
// Correctly handle WMO thunderstorm code 90+ and unknown future codes.
function describeWeather(code) {
  if (weatherCodes[code]) return weatherCodes[code];
  if (code >= 95) return ["Thunderstorm", "⛈️"];
  return ["Variable conditions", "🌡️"];
}
function toDisplay(value) {
  return Math.round(state.unit === "celsius" ? value : value * 9 / 5 + 32);
}
function temperature(value) { return `${toDisplay(value)}°`; }
function setStatus(message, isError = false) {
  $("status").textContent = message;
  $("status").classList.toggle("error", isError);
}
function formatDay(dateString, options = { weekday: "short" }) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined, options);
}
function safeNumber(value, suffix = "") {
  return Number.isFinite(value) ? `${Math.round(value)}${suffix}` : `—${suffix}`;
}

async function searchCity(query) {
  const url = `${GEO_API}?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("City search is temporarily unavailable.");
  const data = await response.json();
  if (!data.results?.length) throw new Error("City not found. Try another city name.");
  const p = data.results[0];
  return { name: p.name, admin: p.admin1, country: p.country, latitude: p.latitude, longitude: p.longitude, timezone: p.timezone };
}
async function fetchWeather(place) {
  const params = new URLSearchParams({
    latitude: place.latitude, longitude: place.longitude, timezone: "auto",
    forecast_days: "7",
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m",
    hourly: "temperature_2m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset",
    wind_speed_unit: "kmh"
  });
  const response = await fetch(`${API}?${params}`);
  if (!response.ok) throw new Error("Could not retrieve weather data. Please try again.");
  return response.json();
}
async function loadPlace(place) {
  setStatus("Fetching the latest forecast…");
  $("weather-content").hidden = true;
  try {
    const data = await fetchWeather(place);
    state.place = place;
    state.weather = data;
    render();
    $("weather-content").hidden = false;
    setStatus(`Weather updated for ${place.name}.`);
  } catch (error) {
    setStatus(error.message || "Something went wrong. Please try again.", true);
  }
}
function render() {
  const data = state.weather;
  const current = data.current;
  const [condition, icon] = describeWeather(current.weather_code);
  const area = [state.place.admin, state.place.country].filter(Boolean).join(", ");
  $("location-name").textContent = [state.place.name, area].filter(Boolean).join(", ");
  $("local-date").textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeZone: data.timezone }).format(new Date());
  $("temperature").textContent = toDisplay(current.temperature_2m);
  $("degree-symbol").textContent = state.unit === "celsius" ? "°C" : "°F";
  $("condition").textContent = condition;
  $("weather-art").textContent = icon;
  $("feels-like").textContent = temperature(current.apparent_temperature);
  $("humidity").textContent = safeNumber(current.relative_humidity_2m, "%");
  $("wind").textContent = safeNumber(current.wind_speed_10m, " km/h");
  $("pressure").textContent = safeNumber(current.pressure_msl, " hPa");
  $("uv").textContent = safeNumber(data.daily.uv_index_max[0]);
  renderHourly(data);
  renderDaily(data);
  $("celsius-button").classList.toggle("active", state.unit === "celsius");
  $("fahrenheit-button").classList.toggle("active", state.unit === "fahrenheit");
  $("celsius-button").setAttribute("aria-pressed", String(state.unit === "celsius"));
  $("fahrenheit-button").setAttribute("aria-pressed", String(state.unit === "fahrenheit"));
}
function renderHourly(data) {
  const now = new Date(data.current.time).getTime();
  const start = data.hourly.time.findIndex(t => new Date(t).getTime() >= now);
  const times = data.hourly.time.slice(Math.max(0, start), Math.max(0, start) + 12);
  const html = times.map((time, offset) => {
    const i = Math.max(0, start) + offset;
    const [label, icon] = describeWeather(data.hourly.weather_code[i]);
    const hour = new Date(time).toLocaleTimeString([], { hour: "numeric", timeZone: data.timezone });
    return `<div class="hour-card"><span class="hour-time">${i === start ? "Now" : hour}</span><span class="hour-icon" title="${label}">${icon}</span><span class="hour-temp">${temperature(data.hourly.temperature_2m[i])}</span></div>`;
  }).join("");
  $("hourly-forecast").innerHTML = html || "<p class='muted'>Hourly forecast unavailable.</p>";
}
function renderDaily(data) {
  const days = data.daily.time.map((date, i) => {
    const [label, icon] = describeWeather(data.daily.weather_code[i]);
    const day = i === 0 ? "Today" : formatDay(date);
    return `<div class="day-row"><span class="day-name">${day}</span><span class="day-icon" title="${label}">${icon}</span><span class="day-weather">${label}</span><span class="day-range">${temperature(data.daily.temperature_2m_max[i])} <span class="muted">/</span> ${temperature(data.daily.temperature_2m_min[i])}</span></div>`;
  }).join("");
  $("daily-forecast").innerHTML = days;
}

$("search-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = $("city-input").value.trim();
  if (!query) return;
  setStatus("Searching for your city…");
  try { await loadPlace(await searchCity(query)); }
  catch (error) { setStatus(error.message || "Unable to find that city.", true); }
});
$("location-button").addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("Geolocation is not supported by this browser. Search for a city instead.", true);
    return;
  }
  setStatus("Requesting your location…");
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    await loadPlace({ name: "Your location", latitude: coords.latitude, longitude: coords.longitude });
  }, (error) => {
    const message = error.code === 1 ? "Location permission was denied. You can search for a city instead." : "Could not determine your location. Please search for a city.";
    setStatus(message, true);
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
});
$("celsius-button").addEventListener("click", () => { state.unit = "celsius"; if (state.weather) render(); });
$("fahrenheit-button").addEventListener("click", () => { state.unit = "fahrenheit"; if (state.weather) render(); });

// Load a useful default city on first visit.
loadPlace({ name: "New Delhi", admin: "Delhi", country: "India", latitude: 28.6139, longitude: 77.2090 });
