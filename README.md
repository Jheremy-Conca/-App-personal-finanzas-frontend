# finanzas-web

Frontend de finanzas personales (un solo usuario, Perú: soles, America/Lima).
Nuxt 4 · TypeScript · Tailwind CSS 4 · cliente HTTP generado desde el OpenAPI · pensado primero para celular.

> Estado: **Fase 4**: login, inicio, registro rápido, **día de pago**, **metas** (con fecha estimada), **préstamo** y **plan mensual** (planeado vs real). Reportes, exportar/restaurar y PWA llegan en la Fase 5.

## Pantallas
| Ruta | Qué hace |
|---|---|
| `/` | Cuánto puedes gastar, próximo paso, metas, deuda, botón "Anotar gasto" |
| `/metas` | Fondos con saldo, metas, % de avance y mes estimado |
| `/prestamo` | Deuda, pagos, fecha de término, registrar un pago, interés |
| `/plan` y `/plan/AAAA-MM` | Meses del plan; detalle con "Plan" frente a "Real" |
| `/dia-de-pago` | Ingresas lo que cobraste, ajustas el reparto propuesto y confirmas (avisa si sobra o falta) |

## Requisitos
Node ≥ 22.22.3 y npm. La API (`finanzas-api`) corriendo en `http://localhost:3000` (ver su README).

## Puesta en marcha
```bash
cp .env.example .env     # NUXT_PUBLIC_API_BASE = URL de la API
npm install
npm run dev              # http://localhost:3001
```
Entra con el usuario que creaste en la API con `npm run user:create`.

> Desarrollo: web (`:3001`) y API (`:3000`) están en el mismo *sitio* (`localhost`), por eso la cookie de sesión `SameSite=Strict` funciona. En producción, sirve web y API bajo el mismo dominio principal (por ejemplo `app.tudominio.com` y `api.tudominio.com`).

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | Tipos (vue-tsc) |
| `npm test` | Pruebas (Vitest + Vue Test Utils) |
| `npm run build` | Compila para producción |
| `npm run api:generate` | Regenera `app/api` desde `../-App-personal-finanzas-backend/openapi.json` |

## Cliente HTTP generado
`app/api/` se genera con `@hey-api/openapi-ts` desde el OpenAPI del backend. **No se edita a mano.** Cuando cambie la API:
```bash
# en el backend
npm run openapi:export
# en este repo
npm run api:generate
```
(Otro origen: `OPENAPI_SOURCE=http://localhost:3000/openapi.json npm run api:generate`.)

## Reglas
- El dinero viaja como **enteros en céntimos**; `app/utils/money.ts` solo convierte para mostrar o leer lo que escribes (máx. 2 decimales).
- La sesión vive en una cookie httpOnly que JavaScript no puede leer; el token CSRF se envía en `X-CSRF-Token` en todo POST/PATCH/DELETE (ver `app/plugins/api.client.ts`).
- Modo claro/oscuro: automático según el sistema, con botón para forzarlo.
- Pinia no hace falta todavía (se usa `useState`).
