import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";

//direcciones url
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Inicio from './pages/Inicio';
import Productos from "./pages/Productos";
import Login from "./pages/Login";
import Perfil from "./pages/Perfil";
import CerrarSesion from "./components/CerrarSesion";

//estilos globales
import './App.css';
import "./styles/Tarjetas.css"
import "./styles/formularios.css";
import "./styles/botones.css";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />

        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/login" element={<Login />} />
          <Route path="/perfil" element={<Perfil />}></Route>
          <Route path="/cerrar-sesion" element={<CerrarSesion />} />
        </Routes>

        <Footer />
      </AuthProvider>
    </BrowserRouter >
  );
}

export default App