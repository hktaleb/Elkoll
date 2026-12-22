import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearEditError, deleteAppliance, editAppliance } from "../model/appliancesModel.js";
import { showToast } from "../model/authModel.js";
import { planForAppliance } from "../model/priceLogicModel.js";
import EditApplianceDialogView from "../views/EditApplianceDialogView.jsx";
import { useT } from "../i18n/language.js";

const pad = (h) => String(h % 24).padStart(2, "0");
const toNumber = (text) => Number(String(text).replace(",", "."));
const shown = (n) => String(n); // 2 -> "2", 1.5 -> "1.5"

// PRESENTER: "Ändra apparat" for one appliance. `upcoming` are the hours used for the best time.
export default function EditAppliancePresenter({ appliance, upcoming, onClose }) {
  const dispatch = useDispatch();
  const t = useT();
  const { editSaving, editError } = useSelector((state) => state.appliances);
  const [name, setName] = useState(appliance.name);
  const [kw, setKw] = useState(appliance.kw.toFixed(1)); // "2.0" as in the prototype
  const [hours, setHours] = useState(shown(appliance.hours));

  useEffect(() => {
    dispatch(clearEditError());
  }, [dispatch]);

  // Live preview with the values in the form.
  const values = { name: name.trim(), kw: toNumber(kw), hours: toNumber(hours) };
  const valid = values.name && values.kw > 0 && values.hours > 0;
  const plan = valid ? planForAppliance(values, upcoming) : null;
  const preview = plan
    ? t("Bästa tid idag: {range} · spara {amount} kr", { range: `${pad(plan.best.startHour)}–${pad(plan.best.endHour)}`, amount: plan.saving.toFixed(2) })
    : null;

  async function save() {
    if (!valid) return;
    const result = await dispatch(editAppliance({ id: appliance.id, ...values }));
    if (editAppliance.fulfilled.match(result)) onClose();
  }

  async function remove() {
    const result = await dispatch(deleteAppliance(appliance.id));
    if (deleteAppliance.fulfilled.match(result)) {
      onClose();
      dispatch(showToast({ text: "{name} borttagen", params: { name: appliance.name }, action: "Ångra", undo: { type: "removedAppliance", appliance: result.payload } }));
    }
  }

  return (
    <EditApplianceDialogView
      name={name}
      kw={kw}
      hours={hours}
      preview={preview}
      busy={editSaving}
      error={editError ?? (!valid ? t("Fyll i namn, effekt och körtid.") : null)}
      onName={setName}
      onKw={setKw}
      onHours={setHours}
      onSave={save}
      onRemove={remove}
      onClose={onClose}
    />
  );
}
