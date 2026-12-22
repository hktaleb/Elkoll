import { Routes, Route, Navigate } from "react-router-dom";
import StartPresenter from "./presenters/StartPresenter.jsx";
import AppliancesPresenter from "./presenters/AppliancesPresenter.jsx";
import SavingsPresenter from "./presenters/SavingsPresenter.jsx";
import SettingsPresenter from "./presenters/SettingsPresenter.jsx";
import SidebarPresenter from "./presenters/SidebarPresenter.jsx";
import AuthDialogPresenter from "./presenters/AuthDialogPresenter.jsx";
import ToastPresenter from "./presenters/ToastPresenter.jsx";
import BottomNavPresenter from "./presenters/BottomNavPresenter.jsx";
import RequireLoginPresenter from "./presenters/RequireLoginPresenter.jsx";
import LogoView from "./views/LogoView.jsx";
import ThemePresenter from "./presenters/ThemePresenter.jsx";
import LanguagePresenter from "./presenters/LanguagePresenter.jsx";

export default function App() {
  return (
    <LanguagePresenter>
    <div className="app">
      <ThemePresenter />
      <SidebarPresenter />
      <header className="topbar">
        <LogoView />
      </header>
      <main className="content">
        <Routes>
          <Route path="/" element={<StartPresenter />} />
          <Route path="/apparater" element={<RequireLoginPresenter><AppliancesPresenter /></RequireLoginPresenter>} />
          <Route path="/besparing" element={<RequireLoginPresenter><SavingsPresenter /></RequireLoginPresenter>} />
          <Route path="/installningar" element={<SettingsPresenter />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNavPresenter />
      <AuthDialogPresenter />
      <ToastPresenter />
    </div>
    </LanguagePresenter>
  );
}
