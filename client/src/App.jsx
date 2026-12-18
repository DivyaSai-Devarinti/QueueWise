import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Auth from "./pages/Auth.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function Workspace({ page }) {
  return <ProtectedRoute><AppShell/></ProtectedRoute>;
}
function RoutedPage({ page, roles }) {
  return <ProtectedRoute roles={roles}><Dashboard page={page}/></ProtectedRoute>;
}
export default function App() {
  return <Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<Auth/>}/>
    <Route path="/register" element={<Auth register/>}/>
    <Route path="/app" element={<ProtectedRoute><AppShell/></ProtectedRoute>}>
      <Route index element={<Dashboard page="overview"/>}/>
      <Route path="book" element={<Dashboard page="book"/>}/>
      <Route path="appointments" element={<Dashboard page="appointments"/>}/>
      <Route path="track" element={<Dashboard page="track"/>}/>
      <Route path="queue" element={<Dashboard page="queue" roles={["staff", "admin"]}/>}/>
      <Route path="services" element={<Dashboard page="services" roles={["admin"]}/>}/>
      <Route path="users" element={<Dashboard page="users" roles={["admin"]}/>}/>
      <Route path="profile" element={<Dashboard page="profile"/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
