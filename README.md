# Todofront — Frontend (Angular + Apollo)

Aplicación cliente escrita en Angular 21, con soporte SSR y cliente Apollo para consumir la API GraphQL del backend.

## Estructura clave

- `src/app/` — Componentes, servicios y configuración de la app.
- `src/main.ts` — Punto de entrada del cliente.
- `src/main.server.ts` — Punto de entrada para SSR.

## Inicio rápido

```bash
cd todofront
npm install
npm start
```

La aplicación queda disponible en `http://localhost:4200/`.

## Construcción y SSR

- `npm run build` — genera los artefactos de producción.
- `npm run serve:ssr:todofront` — sirve la app construida con SSR.

## Arquitectura y diagramas

Consulta `ARCHITECTURE.md` en este mismo directorio para descripción de componentes, flujo de datos, decisiones de diseño y diagramas profesionales.

