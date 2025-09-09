import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../src/components/auth/Login";
import Register from "../src/components/auth/Register";
import Dashboard from "../src/components/Dashboard";
import Editor from "../src/components/Editor";
import { useAuth } from "./context/AuthContext";

const App: React.FC = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/editor/:id" element={user ? <Editor /> : <Navigate to="/login" />} />
      <Route path="/editor/new" element={user ? <Editor /> : <Navigate to="/login" />} />
    </Routes>
  );
};

export default App;
