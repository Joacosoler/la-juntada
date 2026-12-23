# React + TypeScript + Vite

# La Juntada

Aplicación Full Stack para gestionar gastos compartidos
entre amigos, calcular balances individuales y distribuir
deudas de forma automática.

## Funcionalidades

- Registro de integrantes.
- Registro de gastos compartidos.
- Cálculo automático de balances.
- Sugerencias de transferencias entre integrantes.
- Cotización del dólar blue mediante una API externa.
- Diseño responsive y modales adaptados a dispositivos móviles.
- Persistencia de información en PostgreSQL.
- Documentación interactiva de la API con Swagger.

## Stack tecnológico

### Frontend
- React
- TypeScript
- Vite
- CSS
- Lucide React

### Backend
- Node.js
- Express
- TypeScript
- REST API

### Base de datos
- PostgreSQL
- pgAdmin

### Testing y documentación
- Playwright
- Swagger / OpenAPI 3.0
- Pruebas funcionales de endpoints

## Arquitectura

React → API REST → Express → PostgreSQL

## Instalación local

Instalar las dependencias del frontend:

```bash
npm ci
```

Instalar las dependencias del backend:

```bash
cd backend
npm ci
```

Crear una base de datos PostgreSQL llamada `la_juntada`.

Ejecutar `backend/database/schema.sql` sobre la nueva base.

Crear un grupo inicial con ID 1.

Configurar las variables de entorno utilizando
`backend/.env.example` como referencia.

Iniciar el backend desde la carpeta backend:

```bash
npx tsx watch src/server.ts
```

Iniciar el frontend desde la carpeta principal:

```bash
npm run dev
```

## Servicios locales

- Frontend: http://localhost:5173
- Backend: http://127.0.0.1:3001
- Swagger: http://127.0.0.1:3001/api-docs/

## Próximas funcionalidades

- Autenticación de usuarios.
- Administración de múltiples grupos.
- Edición y eliminación de gastos.
- Liquidación de deudas.
- Ampliación de pruebas automatizadas.

## Autor

Joaquín Iván Soler

Product Owner | Business Analyst | IT

Proyecto personal desarrollado con asistencia de IA,
orientado al aprendizaje y la integración de conceptos
de producto, desarrollo Full Stack y aseguramiento de calida