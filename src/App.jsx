import { Routes, Route, Navigate } from "react-router-dom";
import StartPresenter from "./presenters/StartPresenter.jsx";
import AppliancesPresenter from "./presenters/AppliancesPresenter.jsx";
import SavingsPresenter from "./presenters/SavingsPresenter.jsx";
import SettingsPresenter from "./presenters/SettingsPresenter.jsx";
import BottomNav from "./views/BottomNav.jsx";
import Logo from "./views/Logo.jsx";

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <Logo />
      </header>
      <main className="content">
        <Routes>
          <Route path="/" element={<StartPresenter />} />
          <Route path="/apparater" element={<AppliancesPresenter />} />
          <Route path="/besparing" element={<SavingsPresenter />} />
          <Route path="/installningar" element={<SettingsPresenter />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  );
}
