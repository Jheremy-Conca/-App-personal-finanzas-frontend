# finanzas-web

Frontend de finanzas personales (un solo usuario, Perú: soles, America/Lima).
Nuxt 4 · TypeScript · Tailwind CSS 4 · PWA pensada primero para celular.

> Estado: **Fase 1** (estructura). Solo hay una pantalla de prueba. Login, inicio y registro rápido llegan en la Fase 3.

## Requisitos
Node ≥ 22.22.3 y npm. La API (`finanzas-api`) corre en `http://localhost:3000`.

## Puesta en marcha
```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:3001
```

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run lint` | ESLint (reglas de Nuxt) |
| `npm run typecheck` | Verificación de tipos |
| `npm test` | Pruebas (Vitest) |
| `npm run build` | Compila para producción |

## Reglas
- El dinero viaja como **enteros en céntimos**; `app/utils/money.ts` solo convierte para mostrar/leer.
- El cliente HTTP se **generará desde el OpenAPI** de la API (`/openapi.json`) en la Fase 3.
- Pinia solo si hace falta (aún no se usa). PWA instalable en la Fase 5.
