# Produccion Cheesecakes

Aplicación full-stack para registrar ventas y producción diaria de un local de cheesecakes, importar ventas desde Excel y visualizar métricas por sabor en un dashboard.

## Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- `xlsx` para leer Excel
- `recharts` para gráficas

## Qué incluye

- Dashboard diario con filtro por fecha
- Subida de Excel de ventas
- Registro manual de producción por sabor
- Persistencia de ventas, producción y reportes subidos
- Cálculo de ventas en porciones equivalentes, ingresos en MAD, producción, stock sobrante y porcentaje vendido
- Autenticación básica de administrador con login y logout
- Usuario `med` con vista operativa enfocada en producción de hoy
- Seed inicial con datos de ejemplo
- Validación del Excel de ejemplo con script local
- Docker Compose para arrancar PostgreSQL en local fácilmente

## Estructura principal

- `app/`: rutas App Router y API routes
- `components/`: componentes reutilizables de UI
- `lib/`: lógica de negocio, validaciones, parser Excel y utilidades
- `prisma/`: esquema, migración inicial y seed
- `sample-data/`: Excel y CSV de ejemplo
- `scripts/`: scripts de validación local

## Variables de entorno

Copia el archivo de ejemplo:

```bash
cp .env.example .env
```

Variables incluidas:

- `NODE_ENV`
- `PORT`
- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_HOST`
- `POSTGRES_PORT`
- `DATABASE_URL`
- `MED_USERNAME`
- `MED_PASSWORD`
- `ADMIN_SESSION_SECRET`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`

## Arranque exacto en macOS

### Opción recomendada: PostgreSQL con Docker

Requisitos:

- Node.js 20 o superior
- npm
- Docker Desktop

Pasos:

1. Instala dependencias:

```bash
npm install
```

2. Crea el entorno:

```bash
cp .env.example .env
```

Configura también las credenciales del administrador en `.env`.
También puedes usar el usuario operativo:

- `MED_USERNAME="med"`
- `MED_PASSWORD="med"`

3. Arranca PostgreSQL:

```bash
npm run db:start
```

4. Genera Prisma Client:

```bash
npm run prisma:generate
```

5. Aplica la migración inicial:

```bash
npm run prisma:migrate -- --name init
```

6. Carga los datos de ejemplo:

```bash
npm run db:seed
```

7. Valida el Excel de ejemplo:

```bash
npm run validate:sample-data
```

8. Arranca la aplicación:

```bash
npm run dev
```

9. Abre:

```text
http://localhost:3000
```

### Opción alternativa: PostgreSQL ya instalado en tu Mac

Si ya tienes PostgreSQL local, crea una base de datos con este nombre:

```bash
createdb produccion_cheesecakes
```

Después usa los mismos pasos 1, 2, 4, 5, 6, 7 y 8.

## Flujo funcional validado

El proyecto queda preparado para estos flujos:

1. `admin` inicia sesión en `/login` y accede al dashboard completo.
2. `admin` sube el Excel de ventas.
3. El backend valida extensión, tamaño, columnas, sabores, valores numéricos y fecha única.
4. El parser agrupa filas repetidas por sabor si existen en el Excel y soporta ventas por porción o tarta completa.
5. Las ventas del día importado se reemplazan de forma segura para evitar duplicados.
6. `admin` registra la producción diaria desde el formulario.
7. `med` inicia sesión en `/login` y ve directamente una pantalla muy clara con las tartas a producir hoy.
8. La recomendación de `med` se basa en ventas de ayer, sobrante, tendencia reciente, fin de semana y factor estacional de verano.

## Scripts útiles

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run check
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:push
npm run prisma:studio
npm run db:seed
npm run db:start
npm run db:stop
npm run db:reset
npm run validate:sample-data
npm run test:e2e-smoke
npm run test:auth-smoke
```

## Validación del Excel

Columnas requeridas:

- `fecha`
- `sabor`
- `tipo_venta` opcional
- `unidades_vendidas`
- `precio_unitario`
- `importe_total`

Sabores soportados:

- `Clasica`
- `Viña`
- `Pistacho`
- `Lotus`

Reglas:

- El archivo debe ser `.xlsx` o `.xls`
- Tamaño máximo: 5 MB
- No puede estar vacío
- No admite cantidades o importes negativos
- Si `tipo_venta` no existe, se asume `porcion`
- Una `tarta completa` equivale a 8 porciones para stock y porcentaje vendido
- La moneda mostrada por la aplicación es `MAD`

Archivo de ejemplo incluido:

- `sample-data/ventas-ejemplo.xlsx`

Ese workbook ahora incluye:

- hoja `Ventas` con una demo de 30 días
- hoja `Costes` con precios, packaging y márgenes basados en tu tabla

Puedes validarlo con:

```bash
npm run validate:sample-data
```

## Comprobaciones realizadas

Estas comprobaciones ya pasaron en este workspace:

- `npm run typecheck`
- `npm run lint`
- `npm run validate:sample-data`
- `npx prisma validate`
- `npm run prisma:generate`
- `npm run build`
- `npm run db:reset`
- `npm run test:e2e-smoke`
- `npm run test:auth-smoke`

## PostgreSQL vs SQLite

No he cambiado el proyecto a SQLite.

Motivo:

- tu requisito original es PostgreSQL
- Prisma y la migración ya están alineados con PostgreSQL
- con `docker-compose.yml` el arranque local queda simple sin perder paridad con el entorno objetivo

## Errores habituales y cómo resolverlos

### `P1001: Can't reach database server`

La base de datos no está levantada o `DATABASE_URL` no coincide con tu instancia.

Solución:

```bash
npm run db:start
cat .env
```

### `Environment variable not found: DATABASE_URL`

Falta el archivo `.env` o no se copió correctamente.

Solución:

```bash
cp .env.example .env
```

### Faltan `ADMIN_USERNAME`, `ADMIN_PASSWORD` o `ADMIN_SESSION_SECRET`

La autenticación no puede inicializarse sin esas variables.

Solución:

```bash
cp .env.example .env
```

Y luego revisa:

```bash
cat .env
```

### `relation does not exist`

La migración todavía no se ha aplicado.

Solución:

```bash
npm run prisma:migrate -- --name init
```

### `Unknown argument create` en Prisma

Ese error ya quedó corregido en esta revisión. Si reaparece, asegúrate de regenerar el cliente:

```bash
npm run prisma:generate
```

### `No se pudieron mapear las columnas requeridas`

El Excel no trae las cabeceras esperadas.

Solución:

- revisa que exista `fecha`
- revisa que exista `sabor`
- revisa que exista `unidades_vendidas`
- revisa que exista `precio_unitario`
- revisa que exista `importe_total`

### `El Excel debe contener ventas de una sola fecha por importación`

El archivo mezcla varios días.

Solución:

- separa un Excel por día

### `El sabor "..." no está soportado`

El nombre del sabor no coincide con los sabores permitidos.

Solución:

- usa `Clasica`
- usa `Viña`
- usa `Pistacho`
- usa `Lotus`
