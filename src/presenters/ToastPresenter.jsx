import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { hideToast } from "../model/authModel.js";
import { undoRun } from "../model/runsModel.js";
import { deleteAppliance, undoDeleteAppliance } from "../model/appliancesModel.js";
import { undoApproval } from "../model/householdModel.js";
import ToastView from "../views/ToastView.jsx";
import { useT } from "../i18n/language.js";

const SHOW_MS = 3000; // as in the prototype: visible 3 s, then fades out in 0.3 s
const SHOW_WITH_UNDO_MS = 6000; // a toast with "Ångra" stays longer so there is time to press it
const FADE_MS = 300;

// PRESENTER: shows the model's toast and removes it after a while.
// The toast is a text, or { text, params, action: "Ångra", undo: { type, ... } }.
// The text is Swedish with {placeholders}; it is translated here into the chosen language.
const UNDO = {
  run: (undo) => undoRun(undo.id), // a logged run
  addedAppliance: (undo) => deleteAppliance(undo.id), // an appliance that was just added
  removedAppliance: (undo) => undoDeleteAppliance(undo.appliance), // an appliance that was removed
  approvedMember: (undo) => undoApproval(undo.uid), // someone who was let into the household
};
export default function ToastPresenter() {
  const dispatch = useDispatch();
  const t = useT();
  const toast = useSelector((state) => state.auth.toast);
  const loggedIn = useSelector((state) => Boolean(state.auth.user));
  const [leaving, setLeaving] = useState(false);
  const text = typeof toast === "string" ? toast : toast?.text;
  const showMs = toast?.action ? SHOW_WITH_UNDO_MS : SHOW_MS;

  useEffect(() => {
    if (!toast) return undefined;
    setLeaving(false);
    const fade = setTimeout(() => setLeaving(true), showMs);
    const hide = setTimeout(() => dispatch(hideToast()), showMs + FADE_MS);
    return () => {
      clearTimeout(fade);
      clearTimeout(hide);
    };
  }, [toast, showMs, dispatch]);

  if (!toast) return null;
  return (
    <ToastView
      message={t(text, toast?.params)}
      actionText={t(toast.action)}
      leaving={leaving}
      raised={loggedIn}
      onAction={() => {
        if (toast.undo) dispatch(UNDO[toast.undo.type](toast.undo));
        dispatch(hideToast());
      }}
    />
  );
}
