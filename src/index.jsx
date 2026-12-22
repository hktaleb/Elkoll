import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { store } from "./model/storeModel.js";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    {/* The two v7 flags opt in to React Router v7 behaviour now (and remove its console warnings). */}
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </BrowserRouter>
  </Provider>
);
