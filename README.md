# Orden de Graduados — Lexium

App para gestionar sesiones fotográficas de graduación en vivo (celular/iPad, durante la ceremonia). React + Vite + Firebase (Firestore + Storage + Auth anónimo).

## Lógica de negocio

- Cada alumno tiene un asiento **Fila-Número** (ej. `Q-06`).
- Orden de llamada: filas Z→A (AA/BB cuentan como "más atrás" que Z); dentro de una fila, número ascendente.
- El modo "Siguiente" navega de forma independiente por dispositivo (no se sincroniza).
- Cada alumno es su propio documento en Firestore — nunca un blob único — y las fotos viven en Storage, no en base64.

## 1. Crear el proyecto de Firebase

1. Ve a [Firebase console](https://console.firebase.google.com/) → **Agregar proyecto**.
2. Dentro del proyecto, agrega una **app web** (ícono `</>`) y copia la config (`apiKey`, `authDomain`, etc.).
3. **Build → Firestore Database → Crear base de datos** (modo producción, cualquier región).
4. **Build → Storage → Comenzar** (modo producción).
5. **Build → Authentication → Comenzar** → pestaña *Sign-in method* → habilita **Anónimo**.
   - No hay pantalla de login en la app: el inicio de sesión anónimo es automático y solo sirve para que las reglas de seguridad exijan una sesión (evita dejar la base abierta a cualquiera en internet).

## 2. Configurar variables de entorno

Copia `.env.example` a `.env` y llena los valores con la config del paso 1:

```bash
cp .env.example .env
```

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## 3. Instalar y correr en desarrollo

```bash
npm install
npm run dev
```

## 4. Desplegar reglas de seguridad

Requiere la [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`).

```bash
firebase login
firebase use --add        # selecciona tu proyecto
firebase deploy --only firestore:rules,storage:rules
```

Las reglas (`firestore.rules`, `storage.rules`) exigen `request.auth != null` para leer/escribir — cualquier sesión anónima autenticada por la app cumple esto.

## 5. Build y despliegue de hosting (opcional)

```bash
npm run build
firebase deploy --only hosting
```

## Estructura

- `src/firebase.js` — inicialización de Firebase + login anónimo.
- `src/hooks/useStudents.js` — listener en tiempo real (`onSnapshot`) de la colección `students`.
- `src/hooks/usePointer.js` — posición del modo "Siguiente", guardada en `localStorage` (por dispositivo, no sincronizada).
- `src/lib/seatOrder.js` — lógica de orden de llamada (Z→A, luego número ascendente).
- `src/lib/studentsApi.js` — guardar/eliminar alumno (Firestore) y subir/borrar foto (Storage).
- `src/lib/compressImage.js` — redimensiona/comprime la foto antes de subir.
- `src/views/` — las 3 vistas: Siguiente, Lista, Agregar/Editar.
