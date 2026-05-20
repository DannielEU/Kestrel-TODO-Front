# Arquitectura — Frontend (Todofront)

Última actualización: 2026-05-20

## Resumen ejecutivo

El frontend es una SPA/SSR en Angular que consume la API GraphQL del backend mediante Apollo. Está diseñado para rendimiento, renderizado del lado servidor (SSR) para SEO y mejores tiempos de carga, y para una experiencia colaborativa en tiempo real.

## Diagrama de alto nivel

```mermaid
flowchart LR
    User[Usuario] --> Browser[Browser / App]
    Browser -->|HTTP GraphQL| Frontend[Angular (Client / SSR)]
    Frontend -->|GraphQL| API[Backend GraphQL]
    Frontend -->|REST/Static| CDN[CDN / Assets]
```

## Estructura principal

- `src/app/` — módulos y rutas principales.
- `app.config.ts` — configuración de arranque del `bootstrapApplication`.
- Servicios:
  - `Apollo` — caché y gestión de solicitudes GraphQL.
  - `Auth` — guarda token PASETO en `localStorage` y lo añade en headers.

## Estado y sincronización

- Uso de `Apollo Client` para caching y actualización optimista de mutaciones.
- Para colaboración en tiempo real, se puede añadir suscripciones (WebSocket) o revalidación por polling.

## SSR y SEO

- Configuración SSR en `src/main.server.ts` y `server.ts`.
- Asegurar que las rutas críticas pre-rendericen datos mediante llamadas Apollo en el servidor.

## Flujo — crear una tarea (work)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant C as Cliente (Angular)
    participant API as Backend GraphQL
    U->>C: Clic crear work
    C->>API: Mutation createWork
    API->>DB: Inserta work
    API->>C: Confirma creación
    C->>UI: Muestra nueva tarea
```

## Despliegue

- Construcción: `npm run build` produce `dist/` para servir por CDN/servidor.
- SSR: construir y ejecutar `serve:ssr:todofront` en un entorno Node.js o contenedor.

## Recomendaciones

- Habilitar `HTTP caching` y CDN para assets estáticos.
- Mantener esquema GraphQL pequeño y paginar queries pesadas.
