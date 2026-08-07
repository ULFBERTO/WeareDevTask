# WeareDevTask

Aplicación de tareas con backend Django/DRF, PostgreSQL y cliente móvil Ionic + Angular + Capacitor para Android.

## Requisitos sugeridos

- Node.js 22 LTS o superior. Capacitor 8 requiere Node >=22 para `cap sync` y `cap add`.
- npm 10 o superior.
- Python 3.12 o superior.
- PostgreSQL 15 o superior.
- JDK 17 o superior, Android SDK con API 36, Build Tools y `platform-tools`.
- Docker Desktop es opcional para levantar PostgreSQL local.

## PostgreSQL local y variables

### Opción con Docker

Desde la raíz del repositorio:

```powershell
docker run --name weredev-postgres `
  -e POSTGRES_DB=weredev `
  -e POSTGRES_USER=weredev `
  -e POSTGRES_PASSWORD=weredev `
  -p 5432:5432 `
  -d postgres:16
```

Para iniciar nuevamente el contenedor:

```powershell
docker start weredev-postgres
```

En `backendWeareDev/.env` usa valores locales, sin subir este archivo al repositorio:

```dotenv
DEBUG=True
SECRET_KEY=replace-with-a-local-secret
DATABASE_URL=postgresql://weredev:weredev@127.0.0.1:5432/weredev
```

También se admite configurar PostgreSQL por credenciales separadas si el entorno usa otro mecanismo de conexión; Django consume la variable `DATABASE_URL` mediante `dj-database-url`.

## Backend: instalación, migraciones y ejecución

```powershell
cd backendWeareDev
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python manage.py check
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

Si se modifican modelos, generar primero la migración y luego aplicarla:

```powershell
python manage.py makemigrations
python manage.py migrate
```

La API queda disponible en `http://127.0.0.1:8000`. Para un teléfono físico, el móvil debe usar la IP LAN del equipo que ejecuta Django; para el emulador Android se usa normalmente `10.0.2.2` en lugar de `127.0.0.1`.

## Móvil: instalación y servidor de desarrollo

```powershell
cd mobileWeareDev
npm ci
npm start -- --host 0.0.0.0 --port 8100
```

Antes de compilar, configura la URL del backend en `src/environments/environment.ts` y `src/environments/environment.prod.ts`. En el código actual la variable se llama `apiUrl`; conceptualmente corresponde a `API_BASE_URL`:

```ts
apiUrl: 'http://10.0.2.2:8000'
```

Usa `http://<IP-LAN>:8000` para un dispositivo físico y una URL HTTPS pública para producción. Para una ejecución nativa con live reload, con Node 22 instalado:

```powershell
npx cap sync android
npx cap run android -l --external
```

## Generar Android y ubicación del APK

Desde `mobileWeareDev`:

```powershell
npm run build
npx cap sync android
.\android\gradlew.bat -p android clean assembleRelease
```

Si la carpeta `android` no existe en una instalación nueva, ejecutar una sola vez `npx cap add android` antes de `npx cap sync android`.

El APK release se genera en:

```text
mobileWeareDev/android/app/build/outputs/apk/release/app-release.apk
```

El proyecto está configurado para firmar release con `abb/weredev-release.keystore`. El artefacto entregable de este rebuild está en:

```text
abb/WeareDevTask-release.apk
```

Para Google Play se debe generar el Android App Bundle:

```powershell
.\android\gradlew.bat -p android bundleRelease
```

El bundle se genera en `mobileWeareDev/android/app/build/outputs/bundle/release/app-release.aab` y el artefacto entregable queda en:

```text
abb/WeareDevTask-release.aab
```

Para instalarlo en un dispositivo autorizado:

```powershell
.\abb\adb.exe devices
.\abb\adb.exe install -r .\abb\WeareDevTask-release.apk
```

## Variables mínimas

- `DATABASE_URL`: URL completa de PostgreSQL, por ejemplo `postgresql://usuario:password@host:5432/base`, o las credenciales equivalentes de la instalación local.
- `API_BASE_URL`: URL base que consumirá la aplicación móvil. En esta versión se materializa como `apiUrl` en los archivos de environment de Angular.
- `SECRET_KEY`: secreto local del backend; usar uno distinto en cada entorno.
- `DEBUG`: `True` únicamente para desarrollo local.

No copiar credenciales reales al README ni versionar `backendWeareDev/.env`.

## Criterio de “próximas a vencer” y validación

El criterio es una ventana inclusiva de 48 horas a partir de la hora actual del servidor:

```text
now <= due_date <= now + 48 horas
```

La consulta `GetUpcomingTasksQuery` excluye tareas borradas lógicamente y tareas con estado `completada`. El serializador calcula `is_upcoming` con la misma regla. El endpoint es `GET /api/tasks/upcoming/` y requiere autenticación JWT.

Para validar el criterio, con una tarea pendiente y no eliminada se deben probar fechas relativas a `now`: `+47h` debe aparecer, `+48h` debe aparecer por ser el límite inclusivo, `+49h` no debe aparecer y una fecha pasada tampoco. Una tarea completada dentro de las 48 horas tampoco debe aparecer. Las fechas se guardan como `DateTimeField` y se comparan usando la zona horaria de Django.

## Decisiones técnicas

- **Arquitectura:** Django REST Framework expone la API; PostgreSQL persiste usuarios y tareas; Ionic/Angular proporciona la UI; Capacitor empaqueta la UI web dentro de Android.
- **Backend:** separación por aplicaciones (`apps/tasks`, `apps/users`, `apps/common`), consultas y comandos para operaciones de tareas, JWT para autenticación y soft delete para conservar trazabilidad.
- **Móvil:** rutas lazy-loaded para autenticación, tareas, próximas a vencer y perfil; servicios en `src/app/core` para API, autenticación, almacenamiento, guard e interceptor; páginas en `src/app/pages`.
- **Manejo de estado:** no se usa un store global. El estado de cada pantalla es local y se carga desde `ApiService`; `AuthService` coordina la sesión, `Preferences` persiste tokens/perfil y el interceptor agrega JWT y coordina refresh evitando solicitudes simultáneas de renovación.
- **API:** `ApiService` centraliza URL base, parámetros, verbos HTTP y normalización de errores. `API_BASE_URL` se configura en los environments para que el mismo código funcione en desarrollo, emulador, dispositivo físico y producción.
- **Android:** el bundle de Angular se copia a los assets de Capacitor y Gradle genera el APK firmado. `abb` concentra el APK entregable y las herramientas/registro de ADB usados en la verificación.

## Rebuild verificado

En este workspace se ejecutó correctamente:

```text
npm run build
adb devices
.\android\gradlew.bat -p android assembleRelease
```

El dispositivo detectado fue `ZY22LW2NSN`. El APK generado y el APK copiado en `abb` coinciden; SHA-256 del artefacto: `3B0EA5E30FBA7B630691387F855833AF6B493BB8436611156624A13287075125`.

Nota: el Node activo durante la verificación web fue 20.20.0, suficiente para `npm run build`, pero para reproducir `npx cap sync android` se debe usar Node 22 LTS porque así lo exige Capacitor 8.
