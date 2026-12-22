import { useDispatch, useSelector } from "react-redux";
import { openDialog } from "../model/authModel.js";
import SidebarView from "../views/SidebarView.jsx";

// PRESENTER: gives the sidebar the signed-in user and opens the account dialogs.
export default function SidebarPresenter() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const requestCount = useSelector((state) => (state.auth.user ? state.household.requests.length : 0));
  return (
    <SidebarView
      user={user}
      badges={{ "/installningar": requestCount }}
      onLogin={() => dispatch(openDialog("login"))}
      onCreateAccount={() => dispatch(openDialog("signup"))}
      onNeedLogin={(page) => dispatch(openDialog({ type: "login", redirect: page }))}
    />
  );
}
