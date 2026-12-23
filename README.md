# WeatherNow 🌤️

A responsive weather dashboard built with **HTML, CSS and vanilla JavaScript**. Search for a city or use your device location to see current conditions, the next 12 hours and a 7-day forecast.

![WeatherNow](https://img.shields.io/badge/status-ready_to_use-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![No API key](https://img.shields.io/badge/API_key-not_required-success)

## ✨ Features

- Search for cities worldwide
- Current location using browser geolocation
- Current temperature and feels-like temperature
- Humidity, wind speed, pressure and UV index
- 12-hour forecast and 7-day forecast
- Celsius / Fahrenheit toggle
- Responsive desktop and mobile layout
- Loading and error states
- No backend and no API key required

## 🧰 Built with

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- [Open-Meteo Forecast API](https://open-meteo.com/)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

## 🚀 Run locally

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Start a local server. The easiest option is the **Live Server** extension in VS Code.
4. Open the local URL shown by Live Server.

You can also run a simple server with Python:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

> Geolocation generally requires HTTPS or localhost. City search works on a local development server.

## 📁 Project structure

```text
weathernow/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── .gitignore
├── LICENSE
└── README.md
```

## 🌐 Publish on GitHub

1. Create a new repository on GitHub, for example `weathernow`.
2. Keep the repository public if you want to showcase it in your portfolio.
3. Upload all project files, preserving the folder structure, or push with Git:

```bash
git init
git add .
git commit -m "Initial commit: build WeatherNow app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/weathernow.git
git push -u origin main
```

### Enable GitHub Pages

1. Open your repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`.
5. Click **Save**. GitHub will provide your public website URL after deployment.

## 🔌 API and attribution

Weather data is retrieved from Open-Meteo. No API key is required for the public non-commercial endpoint. Review the provider's [terms](https://open-meteo.com/en/terms) before commercial use and retain attribution.

## 🧪 Suggested improvements

- Save favourite cities with local storage
- Add weather alerts and severe-weather notices
- Add precipitation probability and sunrise/sunset cards
- Add unit preferences and theme selection
- Add automated tests and a CI workflow

## 📄 License

Released under the MIT License. See [LICENSE](LICENSE).
