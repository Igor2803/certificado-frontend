import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import CadastroUsuario from "./pages/usuarios/CadastroUsuario";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/usuarios" element={<CadastroUsuario />} />

      </Routes>
    </BrowserRouter>
  );
}
