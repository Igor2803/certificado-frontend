import React from "react"; 
import { Navigate } from "react-router-dom";

// Trocamos JSX.Element por React.ReactElement
export const ProtectedRoute = ({ children }: { children: React.ReactElement }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    // Se não tem token, redireciona para a raiz (login)
    return <Navigate to="/" replace />;
  }

  // Se tem token, renderiza a página
  return children;
};