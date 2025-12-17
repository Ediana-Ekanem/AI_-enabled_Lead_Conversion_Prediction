// src/components/LoginWrapper.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import Login from "./Login"; // adjust path if Login is in another folder

export default function LoginWrapper() {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate("/dashboard");
  };

  return <Login onLogin={handleLogin} />;
}
