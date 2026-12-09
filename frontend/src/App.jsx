import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { ROLES, SesionProvider, useSesion } from './context/Sesion.jsx';
import Login from './pages/Login.jsx';
import Membresia from './pages/socio/Membresia.jsx';
import RegistrarEntrenamiento from './pages/socio/RegistrarEntrenamiento.jsx';
import Evolucion from './pages/socio/Evolucion.jsx';
import Rutina from './pages/socio/Rutina.jsx';
import Socios from './pages/recepcion/Socios.jsx';
import Accesos from './pages/recepcion/Accesos.jsx';
import Rutinas from './pages/entrenador/Rutinas.jsx';

// Sin sesión se manda al login; cada rol solo entra a sus pantallas.
function Protegida({ de, children }) {
  const { rol } = useSesion();
  if (!rol) return <Navigate to="/login" replace />;
  if (de && de !== rol) return <Navigate to="/" replace />;
  return children;
}

function Inicio() {
  const { rol } = useSesion();
  return <Navigate to={ROLES[rol].inicio} replace />;
}

// HashRouter: funciona en S3 + CloudFront sin reglas de reescritura.
export default function App() {
  return (
    <HashRouter>
      <SesionProvider>
        <ToastProvider>
          <Routes>
            <Route path="login" element={<Login />} />
            <Route element={<Protegida><Layout /></Protegida>}>
              <Route index element={<Inicio />} />
              <Route path="membresia" element={<Protegida de="socio"><Membresia /></Protegida>} />
              <Route path="registrar" element={<Protegida de="socio"><RegistrarEntrenamiento /></Protegida>} />
              <Route path="evolucion" element={<Protegida de="socio"><Evolucion /></Protegida>} />
              <Route path="rutina" element={<Protegida de="socio"><Rutina /></Protegida>} />
              <Route path="recepcion/socios" element={<Protegida de="recepcion"><Socios /></Protegida>} />
              <Route path="recepcion/accesos" element={<Protegida de="recepcion"><Accesos /></Protegida>} />
              <Route path="entrenador/rutinas" element={<Protegida de="entrenador"><Rutinas /></Protegida>} />
              <Route path="*" element={<Inicio />} />
            </Route>
          </Routes>
        </ToastProvider>
      </SesionProvider>
    </HashRouter>
  );
}
