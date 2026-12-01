# Weatherly

Weatherly is a responsive React weather dashboard with live conditions and an hourly outlook. Search for locations worldwide using Open-Meteo Geocoding. It includes Home, About, and Contact pages, Celsius/Fahrenheit conversion, and a saved light/dark theme preference.

## Technologies

- React and JavaScript
- Vite
- React Router DOM
- Open-Meteo weather API
- CSS
- Browser local storage

## Weather API configuration

Weather data and city search use Open-Meteo. Its public endpoints do not require an API key. The forecast endpoint can optionally be configured with `VITE_OPEN_METEO_API_URL`. Open-Meteo returns WMO weather codes rather than text descriptions; the API module translates those codes for display.

To use the default public endpoint, no environment setup is needed. To configure a custom endpoint, copy `.env.example` to `.env` and set `VITE_OPEN_METEO_API_URL`.

## Install and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and check a production build:

```bash
npm run build
npm run lint
```

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_OPEN_METEO_API_URL` | No | Open-Meteo forecast endpoint; defaults to `https://api.open-meteo.com/v1/forecast`. |
