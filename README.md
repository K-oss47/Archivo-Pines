# Archivo Pines

Muro de teorías de Gravity Falls. Proyecto final de Programación Web del ITLA, desarrollado por Kelvin Mercedes.

[Visitar el sitio](https://archivo-pines.web.app/)

El recorrido comienza en la Cabaña del Misterio. Los visitantes pueden leer los expedientes, filtrarlos por categoría y consultar comentarios. Una cuenta permite publicar teorías, comentar y eliminar publicaciones propias.

## Ejecutar en tu computadora

Con Node.js 22 o superior y npm instalados, abre una terminal en la carpeta que contiene este archivo y ejecuta lo siguiente.

```sh
npm ci
npm start
```

Abre http://127.0.0.1:8080 y pulsa Ctrl+C en la terminal para detener el servidor. Los cambios de React y CSS se recompilan automáticamente. Recarga el navegador para verlos.

## Componentes

- **src/Entrance.jsx** controla la entrada, los diálogos y el paso al muro.
- **src/main.jsx** contiene el muro, los filtros y los formularios.
- **src/data.js** gestiona las sesiones, perfiles, publicaciones y comentarios.
- **public/** incluye las imágenes, tipografías y la configuración web de Firebase.
- **firestore.rules** define los permisos de lectura, creación y eliminación.

## Datos y pruebas

La configuración web incluida apunta al proyecto Firebase de Archivo Pines. Las publicaciones que crees con esta configuración se ven en el muro compartido. Para ensayar en tu navegador, coloca `window.firebaseConfig = null;` en `public/firebase-config.js` y reinicia el servidor. Restaura el archivo antes de compilar para producción.

Para usar un proyecto propio, activa la autenticación por correo y contraseña, crea Firestore, publica las reglas incluidas y coloca el objeto de configuración de tu aplicación web en `public/firebase-config.js`. El formulario convierte el nombre de usuario en un identificador interno para Firebase Authentication.

## Compilación y alojamiento

`npm run build` genera la carpeta dist. Desde una cuenta con permisos de Firebase Hosting, puedes publicar esa compilación con los siguientes comandos.

```sh
npx firebase-tools login
npx firebase-tools deploy --only hosting --project archivo-pines
```

Proyecto académico de fans. Los personajes y las ilustraciones de Gravity Falls pertenecen a sus respectivos titulares.
