# Subir GymTrack a AWS (cuenta de estudiante)

Esto publica el **frontend con el login**. Lambdas, RDS y DynamoDB aún no existen en el proyecto.
En AWS Academy: **Start Lab**, espera el punto verde, abre la consola y usa **us-east-1**.

## 1. Compilar
    cd frontend
    npm install
    npm run build

## 2. S3
1. S3 > Crear bucket > nombre único, ej. `gymtrack-equipo8-2026`.
2. Cargar el **contenido** de `frontend/build` (index.html y la carpeta assets), no la carpeta build.

## 3A. Publicar con CloudFront (recomendado, HTTPS)
1. Deja el bucket privado.
2. CloudFront > Create distribution > origen: tu bucket, con acceso privado (OAC).
3. Default root object: `index.html`. Redirigir HTTP a HTTPS.
4. Verifica que el bucket tenga la política que CloudFront propone.
5. Abre `https://xxxx.cloudfront.net`.

## 3B. Si tu laboratorio no deja usar CloudFront (solo HTTP, para demo)
1. Bucket > Permisos > desactiva "Bloquear todo el acceso público".
2. Propiedades > Alojamiento de sitios web estáticos > habilitar, documento `index.html`.
3. Permisos > Política del bucket (cambia TU-BUCKET):

    {"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":"*","Action":"s3:GetObject","Resource":"arn:aws:s3:::TU-BUCKET/*"}]}

4. Abre la URL que aparece en Propiedades.

## 4. Login real con Cognito (si tu cuenta lo permite)
1. Cognito > crear User Pool, inicio de sesión con **correo**.
2. App client de tipo SPA (**sin secreto**) y activa `ALLOW_USER_PASSWORD_AUTH`.
3. Agrega el atributo personalizado `id_socio`.
4. Crea los grupos `socio`, `recepcion`, `entrenador`.
5. En CloudShell, por cada usuario (el id_socio solo para socios):

    aws cognito-idp admin-create-user --user-pool-id POOL_ID --username CORREO --user-attributes Name=email,Value=CORREO Name=custom:id_socio,Value=1 --message-action SUPPRESS
    aws cognito-idp admin-set-user-password --user-pool-id POOL_ID --username CORREO --password 'CONTRASEÑA' --permanent
    aws cognito-idp admin-add-user-to-group --user-pool-id POOL_ID --username CORREO --group-name socio

6. Crea `frontend/.env` con `VITE_COGNITO_CLIENT_ID=...`, compila y vuelve a subir.

## Actualizar el sitio
Sube de nuevo el contenido de `build`. Con CloudFront, crea una invalidación `/*`.

## Importante
- Sin Cognito, el login es **solo de demostración**: la contraseña está en el código y no protege nada.
- Cuando exista el API, agrega un **Cognito Authorizer** en API Gateway y valida en las Lambdas el rol y el id_socio.
- En Learner Lab no puedes crear roles IAM: las Lambdas usan `LabRole`. Avísale al profesor, porque la rúbrica pide mínimo privilegio por Lambda.
