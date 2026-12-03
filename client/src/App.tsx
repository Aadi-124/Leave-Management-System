
import { Route, Routes } from "react-router-dom";

import AppLayout from "./layouts/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Leaves from "./pages/Leaves";
import ApplyLeave from "./pages/ApplyLeave";
import Profile from "./pages/Profile";
import Calendar from "./pages/Calendar";
import ForgotPassword from "./pages/ForgotPassword";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgotpassword" element={<ForgotPassword />} />

      <Route path="/" element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="my-leaves" element={<Leaves />} />
        <Route path="apply" element={<ApplyLeave />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}
