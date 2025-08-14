import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import Booking from "@/pages/Booking";
import Profile from "@/pages/Profile";
import Admin from "@/pages/Admin";
import Payment from "@/pages/Payment";
import Staff from "@/pages/Staff";
import Login from "@/pages/Login";
import AdminLogin from "@/pages/AdminLogin";
import StaffLogin from "@/pages/StaffLogin";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/staff-login" element={<StaffLogin />} />
      </Routes>
      <Toaster position="top-right" richColors />
    </Router>
  );
}
