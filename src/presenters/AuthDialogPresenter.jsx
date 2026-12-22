import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { closeDialog, loginUser, openDialog, sendPasswordReset, signUpUser } from "../model/authModel.js";
import { applyPostcode, clearPostcode, lookupPostcode, saveLocation } from "../model/locationModel.js";
import LoginDialogView from "../views/LoginDialogView.jsx";
import SignupDialogView from "../views/SignupDialogView.jsx";
import { useT } from "../i18n/language.js";

// Intro text in the login dialog, depending on which page the user tried to open.
const LOGIN_INTRO = {
  "/apparater": "Logga in för att se och lägga till dina apparater.",
  "/besparing": "Logga in för att se hur mycket du och hushållet sparar.",
};

// PRESENTER: shows the account dialog that is open in the model (if any).
export default function AuthDialogPresenter() {
  const dispatch = useDispatch();
  const t = useT();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth);
  const postcode = useSelector((state) => state.location.lookup);
  const close = useCallback(() => {
    dispatch(closeDialog());
    dispatch(clearPostcode());
  }, [dispatch]);

  if (auth.dialog === "login") {
    return (
      <LoginDialogView
        busy={auth.status === "loading"}
        error={auth.error}
        resetSent={auth.resetSent}
        intro={t(LOGIN_INTRO[auth.redirect] ?? "Välkommen tillbaka.")}
        onSubmit={async (email, password) => {
          const redirect = auth.redirect;
          const result = await dispatch(loginUser({ email, password }));
          if (loginUser.fulfilled.match(result) && redirect) navigate(redirect);
        }}
        onClose={close}
        onCreateAccount={() => dispatch(openDialog("signup"))}
        onForgotPassword={(email) => dispatch(sendPasswordReset(email))}
      />
    );
  }

  if (auth.dialog === "signup") {
    return (
      <SignupDialogView
        busy={auth.status === "loading"}
        error={auth.error}
        postcodeStatus={postcode.status}
        postcodeZone={postcode.result?.zones[0]}
        onPostcodeChange={(text) => {
          const digits = text.replace(/\s/g, "");
          if (/^\d{5}$/.test(digits)) dispatch(lookupPostcode(digits));
          else dispatch(clearPostcode());
        }}
        onSubmit={async ({ name, email, password }) => {
          const result = await dispatch(signUpUser({ name, email, password }));
          if (signUpUser.fulfilled.match(result)) {
            dispatch(applyPostcode());
            dispatch(saveLocation());
            dispatch(clearPostcode());
          }
        }}
        onClose={close}
        onLogin={() => dispatch(openDialog("login"))}
      />
    );
  }

  return null;
}
