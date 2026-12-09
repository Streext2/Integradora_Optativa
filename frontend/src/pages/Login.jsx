import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { Button, Field } from '../components/ui.jsx';
import { useSesion } from '../context/Sesion.jsx';
import { CLAVE_DEMO, CUENTAS_DEMO, iniciarSesion, usaCognito } from '../api/auth.js';

export default function Login() {
  const { rol, entrar } = useSesion();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (rol) return <Navigate to="/" replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      entrar(await iniciarSesion(correo.trim().toLowerCase(), clave));
    } catch (err) {
      setError(err.message);
      setCargando(false);
    }
  };

  return (
    <main className="login">
      <form className="card card-hero login-card" onSubmit={enviar}>
        <div className="wordmark">
          <span className="wordmark-mark" aria-hidden="true"><Icon name="pesas" size={18} /></span>
          GYM<span>TRACK</span>
        </div>
        <h1 className="title">Iniciar sesión</h1>
        <Field label="Correo">
          <input className="input" type="email" autoComplete="username" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </Field>
        <Field label="Contraseña">
          <input className="input" type="password" autoComplete="current-password" required value={clave} onChange={(e) => setClave(e.target.value)} />
        </Field>
        {error && <p className="login-error" role="alert">{error}</p>}
        <Button type="submit" size="lg" glow loading={cargando}>Entrar</Button>
        {!usaCognito && (
          <p className="login-demo">
            Demo (contraseña {CLAVE_DEMO}):<br />
            {CUENTAS_DEMO.map((c) => <span key={c.correo}>{c.correo}<br /></span>)}
          </p>
        )}
      </form>
    </main>
  );
}
