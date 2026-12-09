# Elkoll

## Project description
Elkoll is a mobile-first web app that shows Swedish hourly electricity prices and helps households run appliances at the cheapest hours. It was built for the course DH2642 (Interaction Programming and the Dynamic Web) at KTH.

- Live app: https://elkoll-73ca6.web.app

**Data sources (web APIs)**
- Day-ahead electricity prices from [elprisetjustnu.se](https://www.elprisetjustnu.se) (Nord Pool data, 15-minute prices averaged per hour)
- Current weather from [Open-Meteo](https://open-meteo.com)

**Tech stack:** 
React, Redux Toolkit, React Router, Recharts, Vite, Firebase Hosting (Firebase Auth and Firestore are planned).

**Architecture:** 
Model / Presenter / View.
The model holds the state (Redux slices) and talks to the APIs, presenters connect the model to the views, and views are pure components that only render the props they get.

## What we have done
- Project skeleton: Vite + React, Redux store, routing and a bottom navigation
- Model/Presenter/View separation
- Day-ahead prices fetched from a web API through a Redux async thunk
- Prices include energy tax (36 öre/kWh, 2026) and 25 % VAT
- Price chart with the cheapest and the most expensive hour marked (colour plus text labels)
- Key figures (current price, daily average, most expensive hour)
- Price suggestion (cheapest 2-hour window and estimated saving per appliance run)
- Rankings of the five cheapest and the five most expensive hours
- Municipality search: the price area (SE1-SE4) is set automatically from the chosen municipality (the user picks the area for the 17 municipalities split by an area border)
- Current weather fetched from Open-Meteo for the chosen municipality
- Loading and error states with a retry button
- Responsive layout (two columns on wide screens, one column on mobile) and a logo
- Deployed on Firebase Hosting
- Hi-fi Figma prototype and design system for the whole app

## What we still plan to do
- Firebase authentication and per-user persistence (Firestore)
- Personal settings when creating an account: housing type, grid company and electricity contract, so the app can show the full price the user pays (grid fee and supplier markup are not included yet)
- Appliances page: add, edit and book the cheapest window
- Price threshold and cheapest-window notifications
- Households shared between users (invite code)
- Monthly savings report
- Theme (light/dark) and language settings
- Tomorrow's prices
- Usability testing with real users (prototype and evaluation)

## Project file structure
- `index.html` - entry HTML
- `vite.config.js` - build configuration
- `firebase.json`, `.firebaserc` - Firebase Hosting configuration (single-page app rewrite)
- `.env.example` - environment variables (optional price API URL, Firebase keys)
- `src/index.jsx` - mounts the app with the Redux Provider and the Router
- `src/App.jsx` - top bar with logo, routes and bottom navigation
- `src/styles.css` - global styles and responsive layout
- `src/model/store.js` - Redux store
- `src/model/municipalities.js` - the 290 Swedish municipalities and their price area
- `src/model/locationSlice.js` - chosen municipality and area (saved in localStorage)
- `src/model/pricesSource.js` - price API call and normalisation to hourly prices
- `src/model/pricesSlice.js` - price state (data, status, error)
- `src/model/priceUtils.js` - pure functions: cheapest window, extremes, average, rankings, saving
- `src/model/weatherSource.js` - Open-Meteo API call
- `src/model/weatherSlice.js` - weather state
- `src/model/firebase.js` - Firebase setup (not wired in yet)
- `src/presenters/StartPresenter.jsx` - connects the store to the Start view and derives view data
- `src/presenters/AppliancesPresenter.jsx`, `SavingsPresenter.jsx`, `SettingsPresenter.jsx` - stubs for planned pages
- `src/views/StartView.jsx` - Start page layout
- `src/views/LocationView.jsx` - municipality search
- `src/views/PriceChartView.jsx` - price chart and legend
- `src/views/StatusView.jsx` - loading and error feedback
- `src/views/PlaceholderView.jsx` - "coming soon" page for planned features
- `src/views/BottomNav.jsx` - bottom navigation
- `src/views/Logo.jsx` - app logo
