import { useDispatch, useSelector } from "react-redux";
import { openDialog } from "../model/authModel.js";
import BottomNavView from "../views/BottomNavView.jsx";

// PRESENTER: the mobile menu; pages that need an account open the login dialog.
export default function BottomNavPresenter() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const requestCount = useSelector((state) => (state.auth.user ? state.household.requests.length : 0));
  return <BottomNavView user={user} badges={{ "/installningar": requestCount }} onNeedLogin={(page) => dispatch(openDialog({ type: "login", redirect: page }))} />;
}
