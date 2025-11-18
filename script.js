const API_KEY = "2a4ec7f0a7afe4ea788016b11b1bdc41";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const loader = document.getElementById("loader");
const results = document.getElementById("results");
const errorMessage = document.getElementById("errorMessage");
const unitToggleBtn = document.getElementById("unitToggle");

const cityNameEl = document.getElementById("cityName");
const timeEl = document.getElementById("time");
const weatherEl = document.getElementById("weather");
const weatherIconEl = document.getElementById("weatherIcon");
const temperatureEl = document.getElementById("temperature");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const windGustEl = document.getElementById("windGust");
const airQualityEl = document.getElementById("airQuality");

let currentWeather = null; // store weather data
let currentUnit = "C";      // default Celsius

// Capitalize weather description
function capitalizeWords(str) {
  return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

// Fetch weather on search
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) return;
  fetchWeather(city);
});

// Toggle °C / °F
unitToggleBtn.addEventListener("click", () => {
  if (!currentWeather) return;
  if (currentUnit === "C") {
    currentUnit = "F";
    temperatureEl.textContent = cToF(currentWeather.main.temp) + "°F";
    feelsLikeEl.textContent = cToF(currentWeather.main.feels_like) + "°F";
    unitToggleBtn.textContent = "Switch to °C";
  } else {
    currentUnit = "C";
    temperatureEl.textContent = Math.round(currentWeather.main.temp) + "°C";
    feelsLikeEl.textContent = Math.round(currentWeather.main.feels_like) + "°C";
    unitToggleBtn.textContent = "Switch to °F";
  }
});

function cToF(c) {
  return Math.round((c * 9)/5 + 32);
}

// Fetch weather data
async function fetchWeather(city) {
  loader.classList.remove("hidden");
  results.classList.add("hidden");
  errorMessage.textContent = "";

  try {
    const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    if (!weatherRes.ok) throw new Error("City not found");
    const weatherData = await weatherRes.json();
    currentWeather = weatherData; // store for toggle

    const { coord, main, weather, sys, wind } = weatherData;

    cityNameEl.textContent = `${weatherData.name}, ${sys.country}`;
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"});
    weatherEl.textContent = capitalizeWords(weather[0].description);
    weatherIconEl.src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;
    weatherIconEl.alt = weather[0].description;

    if (currentUnit === "C") {
      temperatureEl.textContent = Math.round(main.temp) + "°C";
      feelsLikeEl.textContent = Math.round(main.feels_like) + "°C";
      unitToggleBtn.textContent = "Switch to °F";
    } else {
      temperatureEl.textContent = cToF(main.temp) + "°F";
      feelsLikeEl.textContent = cToF(main.feels_like) + "°F";
      unitToggleBtn.textContent = "Switch to °C";
    }

    humidityEl.textContent = main.humidity + "%";
    windEl.textContent = wind.speed + " m/s";
    windGustEl.textContent = wind.gust ? wind.gust + " m/s" : "—";

    // Air quality
    airQualityEl.textContent = await fetchAirQuality(coord.lat, coord.lon);

    loader.classList.add("hidden");
    results.classList.remove("hidden");

  } catch (err) {
    loader.classList.add("hidden");
    errorMessage.textContent = err.message;
  }
}

// Fetch Air Quality
async function fetchAirQuality(lat, lon) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
    if (!res.ok) throw new Error("Failed to fetch air quality");
    const data = await res.json();
    const aqi = data.list[0].main.aqi;
    const aqiMap = {1:"Good",2:"Fair",3:"Moderate",4:"Poor",5:"Very Poor"};
    return aqiMap[aqi] || "Unknown";
  } catch(err) {
    console.error("Air Quality error:", err);
    return "Unknown";
  }
}
