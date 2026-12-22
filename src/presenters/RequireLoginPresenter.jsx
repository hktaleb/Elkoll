import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { openDialog } from "../model/authModel.js";

// PRESENTER helper: a page that needs an account. Opened by URL while logged out,
// the user is sent to Start and the login dialog opens (and brings them back after login).
export default function RequireLoginPresenter({ children }) {
  const dispatch = useDispatch();
  const { user, checked } = useSelector((state) => state.auth);
  const { pathname } = useLocation();
  const blocked = checked && !user;

  useEffect(() => {
    if (blocked) dispatch(openDialog({ type: "login", redirect: pathname }));
  }, [blocked, dispatch, pathname]);

  if (!checked) return null; // wait until Firebase has said if someone is logged in
  return blocked ? <Navigate to="/" replace /> : children;
}
