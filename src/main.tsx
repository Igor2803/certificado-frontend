import React from "react"; // Importação necessária para usar o tipo React.ReactNode
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UsuariosPage from "./pages/usuarios/UsuariosPage";
import EmpresasPage from "./pages/empresas/EmpresasPage";
import ClientesPage from "./pages/clientes/ClientesPage";
import './index.css'
import ContaBancariaPage from "./pages/ContaBancarias/ContaBancariaPage";
import FuncionariosPage from "./pages/funcionarios/FuncionarioPage";

// 1. Componente de Proteção com tipagem corrigida
// Usamos React.ReactNode porque ele aceita qualquer elemento renderizável pelo React
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("token");
  
  if (!token) {
    return <Navigate to="/" replace />;
  }
  
  // Retornamos dentro de um fragmento para garantir a compatibilidade de tipos
  return <>{children}</>;
};

// 2. Definição das rotas
const router = createBrowserRouter([
  { 
    path: "/", 
    element: <Login /> 
  },
  { 
    path: "/dashboard", 
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ) 
  },
  { 
    path: "/usuarios", 
    element: (
      <ProtectedRoute>
        <UsuariosPage />
      </ProtectedRoute>
    ) 
  },
  { 
    path: "/empresas", 
    element: (
      <ProtectedRoute>
        <EmpresasPage />
      </ProtectedRoute>
    ) 
  },
  { 
    path: "/clientes", 
    element: (
      <ProtectedRoute>
        <ClientesPage />
      </ProtectedRoute>
    ) 
  },
  { 
    path: "/contas", 
    element: (
      <ProtectedRoute>
        <ContaBancariaPage />
      </ProtectedRoute>
    ) 
  },
  { 
    path: "/funcionarios", 
    element: (
      <ProtectedRoute>
        <FuncionariosPage />
      </ProtectedRoute>
    ) 
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);