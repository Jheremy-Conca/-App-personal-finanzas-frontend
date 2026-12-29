<div align="center">

# Finanzas · Web

**App de finanzas personales para el celular.**
Anota un gasto en segundos, mira cuánto puedes gastar este mes y sigue el avance de tus metas y de tu préstamo. Una PWA instalable, pensada primero para usarse con una mano.

![Nuxt](https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-estricto-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instalable-5A0FC8?logo=pwa&logoColor=white)
![Pruebas](https://img.shields.io/badge/pruebas-64-2EA44F)

<img src="docs/capturas/portada.png" alt="Inicio, anotar un gasto, fondos y metas, y reportes" width="900">

<sub>Las capturas usan datos de ejemplo.</sub>

</div>

---

## Contenido
- [Pantallas](#pantallas)
- [Características](#características)
- [Puesta en marcha](#puesta-en-marcha)
- [Comandos](#comandos)
- [Cliente HTTP generado](#cliente-http-generado)
- [PWA: instalar en el celular](#pwa-instalar-en-el-celular)
- [Diseño y reglas](#diseño-y-reglas)
- [Pruebas](#pruebas)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Publicación](#publicación)

## Pantallas

<table>
  <tr>
    <td align="center"><img src="docs/capturas/inicio.png" width="200" alt="Inicio"><br><b>Inicio</b><br><sub>Cuánto puedes gastar, próximo paso y metas</sub></td>
    <td align="center"><img src="docs/capturas/anotar-gasto.png" width="200" alt="Anotar gasto"><br><b>Anotar gasto</b><br><sub>Monto, categoría y nota en segundos</sub></td>
    <td align="center"><img src="docs/capturas/metas.png" width="200" alt="Fondos y metas"><br><b>Fondos y metas</b><br><sub>Saldos, avance y mes estimado</sub></td>
    <td align="center"><img src="docs/capturas/corregir-saldo.png" width="200" alt="Corregir saldo"><br><b>Corregir saldo</b><br><sub>Ajuste con motivo, sin editar el saldo a mano</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/plan.png" width="200" alt="Plan mensual"><br><b>Plan mensual</b><br><sub>Lo planeado frente a lo real</sub></td>
    <td align="center"><img src="docs/capturas/prestamo.png" width="200" alt="Préstamo"><br><b>Préstamo</b><br><sub>Deuda, pagos y fecha de término</sub></td>
    <td align="center"><img src="docs/capturas/movimientos.png" width="200" alt="Movimientos"><br><b>Movimientos</b><br><sub>Buscar, filtrar, editar y eliminar</sub></td>
    <td align="center"><img src="docs/capturas/reportes.png" width="200" alt="Reportes"><br><b>Reportes</b><br><sub>Gastos por categoría y ahorro</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/categorias.png" width="200" alt="Categorías"><br><b>Categorías</b><br><sub>Agregar, renombrar u ocultar</sub></td>
    <td align="center"><img src="docs/capturas/respaldo.png" width="200" alt="Respaldo"><br><b>Respaldo</b><br><sub>Exportar CSV o JSON y restaurar</sub></td>
    <td align="center"><img src="docs/capturas/inicio-oscuro.png" width="200" alt="Modo oscuro"><br><b>Modo oscuro</b><br><sub>Automático o a elección</sub></td>
    <td align="center"><img src="docs/capturas/escritorio.png" width="200" alt="En el computador"><br><b>En el computador</b><br><sub>También se adapta a pantallas anchas</sub></td>
  </tr>
</table>

| Ruta | Qué hace |
|---|---|
| `/` | Cuánto puedes gastar este mes y esta semana, próximo paso, metas, deuda y el botón «Anotar gasto» |
| `/metas` | Fondos con saldo, metas, porcentaje y mes estimado; botón «Corregir saldo» en cada fondo |
| `/dia-de-pago` | Ingresas lo que cobraste, ajustas el reparto propuesto y confirmas (avisa si sobra o falta) |
| `/plan` y `/plan/AAAA-MM` | Meses del plan («Ver más meses») y el detalle «Plan» frente a «Real» |
| `/prestamo` | Deuda, pagos, fecha de término, registrar un pago, interés y corregir el préstamo |
| `/me-deben` | A quién le prestaste, pagos que te hacen y total por cobrar |
| `/movimientos` | Lista por fecha (de a 50 con «Ver más»), búsqueda en notas, filtros por tipo, categoría, fondo y fechas, editar y eliminar con confirmación |
| `/reportes` | Gastos por categoría (por mes) y evolución del ahorro (gráfico y tabla) |
| `/categorias` | Agregar, renombrar u ocultar categorías |
| `/respaldo` | Descargar CSV o JSON y restaurar desde JSON (escribes `RESTAURAR` para confirmar) |
| `/mas` | Atajos, tema claro/oscuro y salir |

## Características
- **Registro rápido:** un gasto en menos de 10 segundos, con la última categoría usada al principio.
- **Pensada para una mano:** botones grandes, paneles que suben desde abajo y navegación inferior.
- **Estados claros:** mensajes propios para listas vacías, carga y error, con botón de reintento.
- **Modo claro y oscuro:** sigue al sistema y se puede forzar.
- **Instalable (PWA):** se agrega a la pantalla de inicio y abre como una app.
- **Dinero seguro:** todo monto viaja como entero en céntimos; la conversión a soles solo ocurre al mostrar o al leer lo que escribes.

## Puesta en marcha
**Requisitos:** Node ≥ 22.22.3, npm y la API ([finanzas-api](https://github.com/Jheremy-Conca/-App-personal-finanzas-backend)) corriendo en `http://localhost:3000`.

```bash
cp .env.example .env     # NUXT_PUBLIC_API_BASE = URL de la API
npm install
npm run dev              # http://localhost:3001
```
Entra con el usuario que creaste en la API con `npm run user:create`.

> En desarrollo, la web (`:3001`) y la API (`:3000`) están en el mismo *sitio* (`localhost`), por eso funciona la cookie de sesión `SameSite=Strict`. En producción, web y API deben compartir el sitio: por ejemplo, la misma dirección (ver [Publicación](#publicación)).

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en `:3001` |
| `npm run lint` | ESLint |
| `npm run typecheck` | Tipos (vue-tsc) |
| `npm test` | Pruebas (Vitest y Vue Test Utils) |
| `npm run generate` | Genera el sitio **estático** (`.output/public`): es lo que se publica y trae el service worker de la PWA |
| `npm run build` | Compila para producción con servidor Node |
| `npm run api:generate` | Regenera `app/api` desde `../-App-personal-finanzas-backend/openapi.json` |

## Cliente HTTP generado
`app/api/` se genera con `@hey-api/openapi-ts` a partir del OpenAPI del backend. **No se edita a mano.** Cuando cambie la API:

```bash
# en el repositorio del backend
npm run openapi:export
# en este repositorio
npm run api:generate
```
Con otro origen: `OPENAPI_SOURCE=http://localhost:3000/openapi.json npm run api:generate`.

## PWA: instalar en el celular
1. Abre la dirección de la app en el navegador del celular.
2. Menú del navegador → **Instalar aplicación** (Android) o **Compartir → Añadir a pantalla de inicio** (iPhone).

Detalles técnicos:
- El manifiesto se llama `Finanzas` y usa modo `standalone`, con íconos de 192 px, 512 px y *maskable*.
- El *service worker* guarda solo el **cascarón** de la app (HTML, JS, CSS e íconos) para abrir rápido. **Nunca guarda datos financieros ni la sesión**: las llamadas a la API van siempre a la red. Sin conexión verás la app, pero no tus datos.
- Las rutas de la API están excluidas del respaldo de navegación del service worker, para no confundir una respuesta de la API con una página.
- Solo se activa en el sitio generado (`npm run generate`), no en `npm run dev`.

## Diseño y reglas
- **Sesión:** vive en una cookie httpOnly que JavaScript no puede leer. El token CSRF se envía en `X-CSRF-Token` en todo POST, PATCH y DELETE (`app/plugins/api.client.ts`).
- **Dinero:** enteros en céntimos; `app/utils/money.ts` solo convierte para mostrar o leer lo que se escribe (máximo 2 decimales).
- **Saldos:** nunca se editan a mano. Para corregir uno se registra un **ajuste** con su motivo.
- **Estado:** no hace falta Pinia todavía; se usa `useState`.
- **Zona horaria:** las fechas «de hoy» se calculan en `America/Lima`, no en UTC.

## Pruebas
```bash
npm test      # 82 pruebas: utilidades de dinero, fechas, plan, ajustes, paginación y componentes
npm run lint
npm run typecheck
```

## Estructura del proyecto
```text
app/
├─ pages/         una por pantalla (inicio, metas, plan, préstamo, movimientos…)
├─ components/    paneles, diálogos, barras de progreso y gráficos
├─ composables/   carga de datos, sesión, tema y «Ver más»
├─ utils/         dinero, fechas, movimientos, plan, ajustes y paginación
├─ plugins/       cliente HTTP con el token CSRF
├─ middleware/    protección de rutas (exige sesión)
├─ layouts/       estructura con la navegación inferior
└─ api/           cliente generado (no editar)
tests/            pruebas con Vitest
public/           íconos de la PWA
docs/capturas/    imágenes de este README
```

## Publicación
La forma más simple y **sin comprar dominio** es servir la web desde la propia API (un solo origen):

```bash
NUXT_PUBLIC_API_BASE= npm run generate     # base vacía = mismo origen
```
y copiar `.output/public` a la carpeta `web/` del repositorio del backend, que la entrega con `WEB_DIST_DIR`. Guía completa (Render y Supabase, gratis) en el backend: [`docs/publicar-un-solo-origen.md`](https://github.com/Jheremy-Conca/-App-personal-finanzas-backend/blob/main/docs/publicar-un-solo-origen.md).

## Repositorios relacionados
- [finanzas-api](https://github.com/Jheremy-Conca/-App-personal-finanzas-backend): la API (NestJS, Prisma y PostgreSQL).

Código abierto bajo la licencia [MIT](LICENSE). Es un proyecto personal: no incluye datos reales, claves ni contraseñas.
