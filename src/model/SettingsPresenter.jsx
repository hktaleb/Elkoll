import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { closeDialog, deleteUserAccount, logoutUser, openDialog, showToast } from "../model/authModel.js";
import { updateSettings } from "../model/settingsModel.js";
import { applyPostcode, clearPostcode, lookupPostcode, saveLocation } from "../model/locationModel.js";
import SettingsView from "../views/SettingsView.jsx";
import { useT } from "../i18n/language.js";
import PageHeaderView from "../views/PageHeaderView.jsx";
import SaveStatusView from "../views/SaveStatusView.jsx";
import AccountCardView from "../views/AccountCardView.jsx";
import LocationSettingView from "../views/LocationSettingView.jsx";
import ThresholdView from "../views/ThresholdView.jsx";
import AppearanceView from "../views/AppearanceView.jsx";
import HouseholdView from "../views/HouseholdView.jsx";
import DeleteAccountDialogView from "../views/DeleteAccountDialogView.jsx";
import JoinHouseholdDialogView from "../views/JoinHouseholdDialogView.jsx";
import {
  approveRequest,
  cancelJoinRequest,
  clearJoinError,
  declineRequest,
  joinHousehold,
  leaveCurrentHousehold,
} from "../model/householdModel.js";
import { memberColor } from "../model/householdModel.js";

// "11428" -> "114 28"
const formatPostcode = (code) => (code && code.length === 5 ? `${code.slice(0, 3)} ${code.slice(3)}` : code);

const COPIED_MS = 2500; // as in the prototype
const NEW_MEMBER_MS = 24 * 60 * 60 * 1000; // "Ny medlem" the first day

// "för 5 minuter sedan" for a time in milliseconds.
function timeAgo(ms, t) {
  const minutes = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (minutes < 1) return t("nyss");
  if (minutes < 60) return t(minutes === 1 ? "för {n} minut sedan" : "för {n} minuter sedan", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t(hours === 1 ? "för {n} timme sedan" : "för {n} timmar sedan", { n: hours });
  const days = Math.round(hours / 24);
  return t(days === 1 ? "för {n} dag sedan" : "för {n} dagar sedan", { n: days });
}

// PRESENTER: the settings page. Logged out, the account-only settings are locked.
export default function SettingsPresenter() {
  const dispatch = useDispatch();
  const t = useT();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const settings = useSelector((state) => state.settings);
  const location = useSelector((state) => state.location);
  const household = useSelector((state) => state.household);
  const [confirmDelete, setConfirmDelete] = useState(false); // "Radera ditt konto?" is open
  const [joinOpen, setJoinOpen] = useState(false); // "Gå med i ett hushåll" is open
  const { deleting, error: authError } = useSelector((state) => state.auth);
  const [copied, setCopied] = useState(false); // "✓ Kopierad" for a moment after copying the code

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function deleteAccount(password) {
    const result = await dispatch(deleteUserAccount(password));
    if (deleteUserAccount.fulfilled.match(result)) {
      setConfirmDelete(false);
      navigate("/");
    }
  }

  async function sendJoin(code) {
    const result = await dispatch(joinHousehold(code));
    if (joinHousehold.fulfilled.match(result)) setJoinOpen(false);
  }

  // Requests to join and the members, as the card shows them.
  const requests = household.requests.map((r, i) => ({
    uid: r.uid,
    initial: r.name.charAt(0).toUpperCase(),
    color: memberColor(household.members.length + i),
    title: t("{name} vill gå med i ditt hushåll", { name: r.name.split(" ")[0] }),
    sub: `${r.email} · ${timeAgo(r.createdAt, t)}`,
  }));
  const members = household.members.map((m) => {
    const isNew = m.role !== "owner" && Date.now() - m.joined < NEW_MEMBER_MS;
    return { ...m, name: m.name.split(" ")[0], isNew, roleText: t(m.role === "owner" ? "Ägare" : isNew ? "Ny medlem" : "Medlem") };
  });

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(household.code);
    } catch {
      // The browser did not allow copying; the code is still visible to read out.
    }
    setCopied(true);
    dispatch(showToast({ text: "✓ Hushållskoden {code} är kopierad – skicka den till de du bor med", params: { code: household.code } }));
  }
  const login = () => dispatch(openDialog("login"));
  const lookup = location.lookup;

  const placeValue = user && location.postcode
    ? `${formatPostcode(location.postcode)} · ${location.zone}`
    : `${location.municipality} · ${location.zone}`;

  return (
    <>
    {joinOpen && user && (
      <JoinHouseholdDialogView
        currentCode={household.code}
        busy={household.joining}
        error={household.joinError}
        onSend={sendJoin}
        onClose={() => setJoinOpen(false)}
      />
    )}
    {confirmDelete && user && (
      <DeleteAccountDialogView
        householdCode={household.code}
        busy={deleting}
        error={authError}
        onConfirm={deleteAccount}
        onClose={() => setConfirmDelete(false)}
      />
    )}
    <SettingsView
      header={<PageHeaderView crumb={t("ELKOLL / INSTÄLLNINGAR")} title={t("Inställningar")} />}
      status={
        user
          ? <SaveStatusView saved text={settings.saveFailed ? t("Kunde inte spara – försök igen") : t("Alla ändringar sparas automatiskt")} />
          : <SaveStatusView text={t("Sparas i den här webbläsaren tills du loggar in")} />
      }
      left={
        <>
          <AccountCardView
            user={user}
            onLogin={login}
            onCreateAccount={() => dispatch(openDialog("signup"))}
            onDeleteAccount={() => {
              dispatch(closeDialog()); // clears any old error message
              setConfirmDelete(true);
            }}
            onLogout={async () => {
              await dispatch(logoutUser());
              navigate("/");
            }}
          />
          <LocationSettingView
            label={user ? t("Postnummer") : t("Plats")}
            value={placeValue}
            caption={
              user
                ? t("Elområdet räknas ut automatiskt från postnumret.")
                : t("Elområdet räknas ut automatiskt från platsen du valt på Start.")
            }
            editable={!!user}
            lookupOk={lookup.status === "found"}
            lookupText={
              { found: t("Elområde: {zone}", { zone: lookup.result?.zones[0] }), loading: t("Söker…"), notFound: t("Hittar inte postnumret"), failed: t("Kunde inte söka") }[
                lookup.status
              ] ?? t("Fem siffror")
            }
            onOpen={() => navigate("/")}
            onPostcodeChange={(text) => {
              const digits = text.replace(/\s/g, "");
              if (/^\d{5}$/.test(digits)) dispatch(lookupPostcode(digits));
              else dispatch(clearPostcode());
            }}
            onSave={() => {
              dispatch(applyPostcode());
              dispatch(saveLocation());
              dispatch(clearPostcode());
            }}
          />
          <ThresholdView
            locked={!user}
            threshold={settings.threshold}
            warn={settings.warnExpensive}
            onThresholdChange={(value) => dispatch(updateSettings({ threshold: value }))}
            onWarnChange={(value) => dispatch(updateSettings({ warnExpensive: value }))}
          />
        </>
      }
      right={
        <>
          <AppearanceView
            theme={settings.theme}
            language={settings.language}
            onThemeChange={(value) => dispatch(updateSettings({ theme: value }))}
            onLanguageChange={(value) => dispatch(updateSettings({ language: value }))}
          />
          <HouseholdView
            user={user}
            household={{ ...household, members }}
            requests={requests}
            outgoing={household.outgoing}
            onLogin={login}
            copied={copied}
            onCopyCode={copyCode}
            onJoin={() => {
              dispatch(clearJoinError());
              setJoinOpen(true);
            }}
            onLeave={() => dispatch(leaveCurrentHousehold())}
            onCancelRequest={() => dispatch(cancelJoinRequest())}
            onApprove={(uid) => dispatch(approveRequest(household.requests.find((r) => r.uid === uid)))}
            onDecline={(uid) => dispatch(declineRequest(uid))}
          />
        </>
      }
    />
    </>
  );
}
