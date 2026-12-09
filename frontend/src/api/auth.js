// Con VITE_COGNITO_CLIENT_ID se usa Amazon Cognito; sin ella, cuentas de demostración.
const CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID;
const REGION = import.meta.env.VITE_AWS_REGION || 'us-east-1';

export const usaCognito = Boolean(CLIENT_ID);

export const CUENTAS_DEMO = [
  { correo: 'mariana.lopez@correo.mx', rol: 'socio', idSocio: 1 },
  { correo: 'recepcion@gymtrack.mx', rol: 'recepcion' },
  { correo: 'entrenador@gymtrack.mx', rol: 'entrenador' },
];
export const CLAVE_DEMO = 'Demo1234';
const MAL = 'Correo o contraseña incorrectos.';

export async function iniciarSesion(correo, clave) {
  if (!usaCognito) {
    const c = CUENTAS_DEMO.find((x) => x.correo === correo);
    if (!c || clave !== CLAVE_DEMO) throw new Error(MAL);
    return { correo, rol: c.rol, idSocio: c.idSocio ?? 1 };
  }
  const r = await fetch(`https://cognito-idp.${REGION}.amazonaws.com/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': 'AWSCognitoIdentityProviderService.InitiateAuth',
    },
    body: JSON.stringify({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: CLIENT_ID,
      AuthParameters: { USERNAME: correo, PASSWORD: clave },
    }),
  });
  const data = await r.json();
  const token = data.AuthenticationResult?.IdToken;
  if (!token) throw new Error(data.__type?.includes('NotAuthorized') ? MAL : 'No se pudo iniciar sesión.');

  const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const info = JSON.parse(atob(b64));
  const rol = ['recepcion', 'entrenador', 'socio'].find((g) => info['cognito:groups']?.includes(g));
  if (!rol) throw new Error('Tu cuenta no tiene un rol asignado.');
  const idSocio = Number(info['custom:id_socio'] ?? 0);
  if (rol === 'socio' && !idSocio) throw new Error('Tu cuenta no está ligada a un socio.');
  return { correo, rol, idSocio, token };
}
