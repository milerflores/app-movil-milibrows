# MiliBrows Studio — App Móvil de Clientes

Aplicación móvil para clientes de **MiliBrows Studio**, desarrollada con **Expo SDK 58**, **React Native**, **Expo Router**, **TypeScript** y **NativeWind**. Usa la misma API que el portal web, así que comparte cuentas, reservas, historial, pagos y puntos.

> Proyecto académico (IDAT – EFSRT) basado en el negocio MiliBrows Studio.

## Ver la demo

La versión web del sistema está publicada y se puede usar sin instalar nada:

- **Portal de clientes:** https://reservas.milibrows.workers.dev
- **Panel interno del estudio:** https://panel.milibrows.workers.dev

Las cuentas para entrar a la demo se entregan por separado.

## Proyectos relacionados

| Proyecto | Repositorio | Qué es |
| --- | --- | --- |
| Backend API | [backend-api-milibrows](https://github.com/milerflores/backend-api-milibrows) | API Laravel + MySQL (**necesario** para la app) |
| Frontend web | [fronted-web-milibrows](https://github.com/milerflores/fronted-web-milibrows) | Portal de clientes y panel interno |
| **App móvil** (este) | [app-movil-milibrows](https://github.com/milerflores/app-movil-milibrows) | App de clientes |

## Funcionalidades

- **Inicio:** portada, accesos rápidos, próxima cita y servicios destacados.
- **Servicios:** búsqueda, filtros, duración, precio y detalle de cada servicio.
- **Cuenta:** registro con documento (`DNI`, `CE`, `PAS`) y verificación de correo, inicio de sesión con token seguro, edición de datos, cambio y recuperación de contraseña, tema claro u oscuro y cierre de sesión.
- **Citas:** reserva de uno o varios servicios con calendario y estilista disponible, listado de citas próximas y anteriores, detalle, reprogramación y cancelación.
- **MiliBrows Club:** puntos, nivel (`Glow`, `Golden`, `VIP`), descuento vigente, progreso al siguiente nivel y movimientos.
- **Historial y pagos:** servicios realizados y pagos registrados.

## Requisitos

- **Node.js** 22.18 o superior y **npm**
- El **backend** funcionando en `http://localhost:8000`, con la base de datos migrada y, de preferencia, los datos de prueba cargados. Sigue las instrucciones de su README.
- Para probar la app, una de estas opciones:
  - **Emulador de Android** (recomendado): [Android Studio](https://developer.android.com/studio) con un dispositivo virtual creado desde *Device Manager*.
  - **Celular físico:** la app **Expo Go** compatible con SDK 58, conectado a la misma red Wi-Fi que la computadora.

## Instalación

```bash
git clone https://github.com/milerflores/app-movil-milibrows.git
cd app-movil-milibrows
npm install
```

## Levantar la app

### En el emulador de Android

1. Levanta el backend: `php artisan serve` (desde su carpeta).
2. Abre Android Studio e inicia el emulador desde *Device Manager*.
3. En la carpeta de la app:

   ```bash
   npm run start:clear
   ```

4. Cuando Expo termine de cargar, presiona la tecla **`a`** en la terminal para abrir la app en el emulador.

No hace falta configurar nada: en el emulador, la app se conecta sola al backend local a través de `http://10.0.2.2:8000/api/v1`, que es la dirección con la que el emulador llega a tu computadora.

### En un celular físico

1. Levanta el backend para toda la red local:

   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

2. En la carpeta de la app ejecuta `npm run start:clear`.
3. Escanea el código QR de la terminal con **Expo Go** (Android) o con la cámara (iOS).

La app usa automáticamente la IP de tu computadora en la red local. Si no logra conectarse, revisa que el celular y la computadora estén en la misma Wi-Fi y que el firewall de Windows permita conexiones al puerto 8000.

### Usar otra dirección de la API (opcional)

Para conectar la app a otra API, crea un archivo `.env` a partir de `.env.example` y define:

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.1.100:8000/api/v1
```

Después de crear o cambiar este archivo, reinicia Expo con `npm run start:clear`. Si existe un `.env` con esta variable, la app usa esa dirección en lugar de la detección automática.

## Cómo probarla

- Inicia sesión con una cuenta de **cliente** creada por el seeder del backend. Sus correos y contraseñas están en `storage/app/private/datos-prueba.json` del backend. La app es solo para clientes: las cuentas del personal no pueden entrar.
- También puedes **registrarte** con una cuenta nueva. Antes de reservar debe verificar su correo: en local el correo no se envía, y el enlace de verificación queda en `storage/logs/laravel.log` del backend. Ábrelo en el navegador de la **computadora**, vuelve a la app y desliza hacia abajo en *Inicio* para actualizar.
- Los enlaces del log empiezan con `http://localhost:8000`. Dentro del emulador, `localhost` es el propio emulador y no tu computadora; por eso hay que abrirlos en el navegador de la computadora.

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run start` | Inicia el servidor de desarrollo de Expo |
| `npm run start:clear` | Inicia Expo limpiando la caché (úsalo después de cambiar `.env`) |
| `npm run android` | Inicia Expo y abre la app en el emulador de Android |
| `npm run web` | Vista previa en el navegador, con acceso al backend local |
| `npm run typecheck` | Verifica los tipos de TypeScript |
| `npm run lint` | Revisión con ESLint |
| `npm test` | Pruebas unitarias |

## Problemas frecuentes

| Problema | Solución |
| --- | --- |
| *"No pudimos conectar con el estudio"* o *"La conexión tardó demasiado"* | Revisa que el backend esté corriendo en el puerto 8000. En celular físico, usa `php artisan serve --host=0.0.0.0 --port=8000` y la misma Wi-Fi |
| Presionas `a` y no se abre nada | Inicia primero el emulador desde Android Studio |
| Cambiaste el `.env` y la app sigue usando la dirección anterior | Detén Expo y vuelve a iniciarlo con `npm run start:clear` |
| No puedes confirmar una reserva | La cuenta no verificó su correo: abre el enlace del log del backend en la computadora |

## Estructura del proyecto

```text
├── assets/brand/        # Logotipo, portada e íconos
├── scripts/             # Utilidades de desarrollo
├── src/
│   ├── app/             # Pantallas (Expo Router)
│   │   ├── (tabs)/      # Pestañas: Inicio, Servicios, Mis citas, Mi club y Perfil
│   │   ├── cita/[id].tsx, reprogramar/[id].tsx, servicio/[id].tsx, perfil/editar.tsx
│   │   └── acceso.tsx, registro.tsx, reservar.tsx, recuperar.tsx, historial.tsx, pagos.tsx
│   ├── features/        # Reserva, reprogramación y verificación de correo
│   ├── lib/             # Cliente HTTP, sesión, tema, fechas, tipos y validaciones
│   └── ui/              # Componentes reutilizables, tarjetas y calendario
└── tests/               # Pruebas unitarias
```
