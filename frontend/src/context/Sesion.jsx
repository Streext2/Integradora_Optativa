import { createContext, useContext, useState } from 'react';

// El rol y el socio salen del inicio de sesión.
const SesionCtx = createContext(null);
const CLAVE = 'gymtrack_sesion';

export const ROLES = {
  socio: { nombre: 'Socio', inicio: '/membresia' },
  recepcion: { nombre: 'Recepción', inicio: '/recepcion/socios' },
  entrenador: { nombre: 'Entrenador', inicio: '/entrenador/rutinas' },
};

function leer() {
  try {
    const s = JSON.parse(sessionStorage.getItem(CLAVE));
    if (s && ROLES[s.rol]) return s;
  } catch { /* nada */ }
  return null;
}

export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(leer);
  const entrar = (nueva) => {
    sessionStorage.setItem(CLAVE, JSON.stringify(nueva));
    setSesion(nueva);
  };
  const salir = () => {
    sessionStorage.removeItem(CLAVE);
    setSesion(null);
  };

  return (
    <SesionCtx.Provider value={{ ...sesion, entrar, salir }}>
      {children}
    </SesionCtx.Provider>
  );
}

export const useSesion = () => useContext(SesionCtx);
