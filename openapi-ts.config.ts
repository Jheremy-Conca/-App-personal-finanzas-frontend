import { defineConfig } from '@hey-api/openapi-ts'

// El cliente HTTP se GENERA desde el OpenAPI del backend. No editar app/api a mano.
// Uso: npm run api:generate   (con el repo backend como carpeta hermana)
export default defineConfig({
  input: process.env.OPENAPI_SOURCE ?? '../-App-personal-finanzas-backend/openapi.json',
  output: { path: 'app/api', clean: true },
  plugins: ['@hey-api/client-fetch', '@hey-api/typescript', '@hey-api/sdk'],
})
