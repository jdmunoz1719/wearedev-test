# Gestor de Tareas (prueba técnica wearedev)

App de gestión de tareas hecha con Ionic + Angular, standalone components, pensada para correr tanto en navegador como empaquetada en Android con Capacitor.

## Requisitos

- Node 20 LTS o superior (probado con Node 24.15.0)
- npm 10+
- Angular CLI 20.x (`@angular/cli` ya viene como devDependency, no hace falta instalarlo global, pero si quieren correr `ng` directo: `npm i -g @angular/cli`)
- Ionic: no se usa la CLI de Ionic para nada del día a día, los scripts corren con `ng` directamente. Si van a compilar para Android necesitan Android Studio + JDK 17 (compileSdk 36, minSdk 24, ver `android/variables.gradle`).

Versiones puntuales usadas en el proyecto: Angular 20.3.25, Ionic Angular 8.x, Capacitor 8.4.1.

## Instalación y ejecución local

```bash
npm install
npm start
```

El `postinstall` copia el wasm de `sql.js` (`node_modules/sql.js/dist/sql-wasm.wasm`) hacia `src/assets/sql-wasm.wasm` o también se puede ejecutar manualmente con:

```bash
npm run copy:wasm
```

En web la base de datos corre sobre `jeep-sqlite` (un web component que envuelve sql.js), por eso ese archivo wasm tiene que estar en assets sí o sí, si no la app no crea la conexión a la BD y se queda pegada en el loader.

Para ejecutar en Android:

```bash
npm run build
npx cap sync android
npx cap open android
```

## Estructura del proyecto

```
src/app/
├── core/
│   ├── database/          # DatabaseService: maneja la conexión SQLite (web y nativo)
│   └── config/            # Registro de iconos de ionicons
├── shared/
│   └── utils/               # Helpers de fecha, signals, formatters (sin lógica de negocio)
│   └── components/          # Componentes compartidos, empty state
└── features/
    └── tasks/
        ├── core/
        │   ├── domain/               # Interfaces, TaskGateway (abstracto), casos de uso
        │   └── infrastructure/       # ImplTaskGateway -> implementación real contra SQLite
        └── pages/dashboard/
            ├── segments/             # Pestaña "Todas" y pestaña "Próximas a vencer"
            └── components/
                ├── list-tasks/       # listado + acciones (completar, posponer, eliminar)
                └── create-or-update-task-modal/  # formulario crear/editar
```

La idea de separar `domain` de `infrastructure` es que la UI y los casos de uso no conocen SQLite, sólo conocen la interfaz `TaskGateway`. Si cambia el storage (por ejemplo a IndexedDB puro, o a un API REST), sólo se reemplaza `ImplTaskGateway` y el provider en `task.provider.ts`, nada más se toca.

## Decisiones técnicas

**Storage:** `@capacitor-community/sqlite` + `jeep-sqlite` (sql.js/wasm) para que funcione igual en navegador y en Android sin tener que mantener dos implementaciones distintas. Se evaluó usar Ionic Storage / IndexedDB directo pero para un modelo relacional simple (una tabla, filtros por status y búsqueda por texto) SQL real hace las queries más directas que armar filtros a mano sobre un key-value store. La tabla se crea con un `deleted` como soft delete en vez de borrar filas, para no perder el historial si en algún momento se quiere auditar o restaurar.

**Arquitectura:** por feature, y dentro de cada feature separando `domain` (reglas de negocio: casos de uso + contrato `TaskGateway`) de `infrastructure` (el `ImplTaskGateway`, que es el único archivo que sabe que existe SQLite). Los casos de uso son clases finitas con un solo método `execute()`, uno por acción (crear, actualizar, cambiar estado, eliminar, listar, listar próximas a vencer).

**Manejo de estado:** Signals de Angular. Cada segmento (`AllTasksSegmentComponent`, `TasksNextToExpireSegmentComponent`) mantiene su propio signal de `tasks` y de filtros, y ejecuta el endpoint de nuevo con un `effect` cuando cambian los filtros.

## Criterio "próximas a vencer"

Se considera que una tarea está "próxima a vencer" cuando:

- su `status` no es `completed`, y
- su `due_date` cae dentro de las próximas **48 horas** desde el momento actual (constante `ITask.HOURS_NEXT_TO_EXPIRE` en `task.interface.ts`)

La query vive en `getNextToExpire` (`task-gateway-impl.service.ts`):

```sql
SELECT * FROM tasks
WHERE deleted = 0 AND status != 'completed'
  AND due_date BETWEEN <ahora> AND <ahora + 48h>
```

El texto que se muestra en cada item del list ("Vence en 2 horas", "Vence en 1 día", "Vencida") se calcula aparte con `getTimeToExpire` (`shared/utils/date.ts`), independiente del filtro SQL, sólo para mostrar el tiempo restante en el listado.

## Flujo de la app

Al abrir la app cae en `/tasks`, que tiene dos pestañas (segmentos de Ionic):

1. **Todas**: lista completa con buscador (título, descripción o responsable) y un select de estado (Todas / Pendiente / Pospuesta / Completada). Botón flotante (+) abre el modal de creación.
2. **Próximas a vencer**: mismo listado pero filtrado con el criterio de arriba, con su propio buscador.

Cada tarea en la lista tiene swipe de derecha a izquierda para eliminar (con action sheet de confirmación), un swipe de izquierda a derecha para abrir el modal de actualización el cual es el mismo de creación pero con validación y rellenado automatico, no permite actualizar el creado pero si el resto de datos y tocando el chip de estado se abre un action sheet para cambiar el estado.
