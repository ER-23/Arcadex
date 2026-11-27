import { BrowserRouter, Routes, Route } from "react-router-dom";

//direcciones url
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Inicio from './pages/Inicio';
import Productos from "./pages/Productos";
import Login from "./pages/Login";
import CerrarSesion from "./components/CerrarSesion";

//estilos globales
import './App.css';
import "./styles/tarjetas.css"
import "./styles/formularios.css";
import "./styles/botones.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cerrar-sesion" element={<CerrarSesion />} />
      </Routes>

      <Footer />
    </BrowserRouter >
  )
}

export default App