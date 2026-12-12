# Guía de Preparación para la Evaluación Oral y Práctica Técnica (Sin Asistente de IA)

**Asignatura:** Desarrollo Backend de Aplicaciones (Semestre 2026-I)  
**Institución:** Universidad Autónoma de Sinaloa · Facultad de Ingeniería Mochis  
**Profesor Titular:** Dr. Herman Geovany Ayala Zúñiga  
**Modalidad:** Defensa Oral Individual + Demostración Práctica en Vivo (**Entorno Zero-AI**)

---

## 1. Propósito de la Evaluación

Durante el semestre utilizaste herramientas modernas de desarrollo —incluidos agentes de codificación e inteligencia artificial— para acelerar la construcción de tu API REST. En la industria profesional, la IA es un multiplicador de productividad, **pero nunca sustituye el criterio de ingeniería del desarrollador**.

El objetivo de esta evaluación oral es verificar de forma directa que:
1. **Comprendes íntegramente el código que está en tu repositorio** (arquitectura, flujo de datos, decisiones de diseño y seguridad).
2. **Dominas los fundamentos teóricos y prácticos del desarrollo backend** con Node.js, TypeScript, Express, PostgreSQL y Redis.
3. **Eres capaz de programar, modificar y depurar funcionalidades básicas a mano**, sin depender de asistentes de IA ni autocompletado generativo.

---

## 2. Reglas y Dinámica de la Sesión (Entorno Zero-AI)

* **Duración estimada:** 15 a 20 minutos por estudiante.
* **Condición obligatoria:** Durante toda la sesión deberán permanecer **desactivados o cerrados** cualquier asistente de IA, chat o extensión de autocompletado generativo (Copilot, Cursor Agent, ChatGPT, Claude, Gemini, etc.).
* **Herramientas permitidas:**
  * Tu editor de código/IDE habitual (con autocompletado de IA desactivado) y terminal.
  * Tu proyecto corriendo localmente (`docker-compose up`, PostgreSQL, Redis).
  * Documentación técnica oficial (Node.js, TypeORM/Prisma, Express, Zod, MDN) y cliente HTTP (`curl`, Postman, Thunder Client o Swagger UI).
* **Estructura de la defensa:**
  1. **Recorrido guiado por tu arquitectura (4–5 min):** Explicar cómo fluye una petición real en tu proyecto desde la ruta hasta la base de datos.
  2. **Preguntas conceptuales y de diseño sobre tus entregables (5–6 min):** Defensa de decisiones técnicas (`E1.1` a `E5.2`).
  3. **Reto práctico en vivo sin IA (6–9 min):** Modificar, extender o corregir un bug real en tu código frente al docente y ejecutar la prueba correspondiente.

---

## 3. Temario Nuclear que Debes Dominar (Entregables `E1.1` – `E5.2`)

Asegúrate de poder explicar **con tus propias palabras y señalando los archivos exactos de tu repositorio** los siguientes 6 bloques:

### Bloque 1: Arquitectura, TypeScript, JWT y RBAC (`E1.1` – `E1.2`)
* **Clean Architecture / Capas:** Diferencia de responsabilidades entre **Ruta**, **Controlador**, **Servicio** y **Repositorio/Entidad**. ¿Por qué no debe haber lógica de negocio o SQL directo en el controlador?
* **Asincronía y Event Loop:** Cómo funcionan `async/await`, `Promise.all` y qué ocurre si lanzas una excepción sin `try/catch` o sin middleware global de errores.
* **Autenticación y Contraseñas:** Por qué las contraseñas se almacenan con `bcrypt` (hash + salt, factor de costo) y nunca en texto plano ni cifrado reversible. Qué contiene un **JWT** (`header`, `payload`, `signature`) y cómo valida tu middleware que el token no fue alterado.
* **RBAC y Modelado:** Cómo restringes rutas por rol, qué son las llaves foráneas e integridad referencial, y para qué sirven los **índices B-Tree** en PostgreSQL.

### Bloque 2: Consultas, Paginación, Redis y Transacciones ACID (`E2.1` – `E2.2`)
* **Paginación:** Cómo implementaste `page`, `limit`, `total`, `totalPages` y por qué paginar evita saturar memoria y red.
* **Optimización SQL:** Diferencia entre `Seq Scan` e `Index Scan` en `EXPLAIN ANALYZE`.
* **Caché con Redis (Cache-Aside):** Flujo completo de lectura (*cache hit* vs *cache miss*), uso de `TTL` y **cómo/cuándo invalidas la caché** al crear, actualizar o eliminar registros.
* **Transacciones ACID y Concurrencia:** Qué garantizan Atomicidad, Consistencia, Aislamiento y Durabilidad; cómo funciona `QueryRunner` (`startTransaction`, `commitTransaction`, `rollbackTransaction`) y cómo evitas condiciones de carrera (*double-spending* / sobreventa) con bloqueos pesimistas (`SELECT ... FOR UPDATE`) o atómicos.

### Bloque 3: Máquinas de Estado, Colas BullMQ y Auditoría (`E3.1` – `E3.2`)
* **Máquina de Estados Finita (FSM):** Cuáles son los estados válidos de tu entidad principal, qué transiciones están permitidas y qué código HTTP (`400` / `409` / `422`) devuelves ante una transición ilegal.
* **Procesamiento Asíncrono (BullMQ + Redis):** Diferencia entre **Producer** (encola el trabajo y responde rápido al cliente) y **Worker** (procesa en segundo plano); qué son los reintentos con *backoff* exponencial y la *Dead Letter Queue* (DLQ).
* **Auditoría / CQRS:** Cómo registras operaciones críticas sin alterar el historial y por qué separar lectura proyectada de escritura transaccional.

### Bloque 4: Worker Threads, OpenAPI y Pruebas (`E4.1` – `E4.2`)
* **Hilos Trabajadores (`worker_threads`):** Por qué Node.js es monohilo para JS, cuándo un cálculo pesado bloquea el *Event Loop* y cómo un Worker Thread descarga ese cómputo CPU-bound.
* **Documentación y E2E:** Cómo mantienes OpenAPI/Swagger sincronizado y cómo funciona una prueba de integración HTTP real (Supertest / Jest / Mocha) contra tu API.

### Bloque 5: Seguridad Ofensiva OWASP (`E5.1`)
* **BOLA / IDOR:** Qué es Broken Object Level Authorization y cómo demuestras en tu código que un usuario autenticado **no puede ver ni modificar** recursos de otro usuario solo cambiando el `:id` de la URL.
* **Asignación Masiva y Validación:** Cómo rechazas campos no permitidos (ej. que un usuario envíe `"rol": "Administrador"` en el registro) usando Zod / DTOs estrictos.
* **Fuerza Bruta y JWT:** Cómo funciona el Rate Limiting (`429 Too Many Requests` + `Retry-After`) y la revocación/lista negra de tokens.

### Bloque 6: Rendimiento con k6 (`E5.2`)
* Qué significan `VUs`, `p(95) < 200ms`, `http_req_failed < 1%` y qué distingue una prueba de carga sostenida (*Load Test*) de una prueba de pico (*Spike Test*).

---

## 4. Checklist de Entrenamiento Práctico (Lo que Debes Poder Hacer a Mano)

Antes de tu evaluación oral, practica realizar **sin ayuda de IA** los siguientes ejercicios directamente sobre tu repositorio:

- [ ] **Levantar y verificar tu entorno:** Iniciar PostgreSQL/Redis y tu servidor desde la terminal, y probar login + una ruta protegida usando `curl` o Postman.
- [ ] **Crear una ruta GET o POST pequeña desde cero:** Definir el esquema de validación (Zod/DTO), agregar el método en el servicio, conectarlo al controlador/ruta y probar que devuelva `200`/`201` y `400`/`422` ante datos inválidos.
- [ ] **Escribir un middleware desde cero:** Por ejemplo, un guard de rol (`requireRole('ADMIN')`) o un middleware que valide un parámetro numérico de ruta.
- [ ] **Agregar protección BOLA en un controlador/servicio:** Comparar el `id` del usuario autenticado (`req.user.id`) contra el dueño del recurso y responder `403 Forbidden` si no coincide.
- [ ] **Corregir o escribir una transacción básica:** Usar `try / catch / finally` con `commit` y `rollback` para garantizar que dos operaciones en BD se ejecuten de forma atómica.
- [ ] **Invalidar una clave de Redis:** Identificar dónde ocurre una mutación (`POST/PUT/PATCH/DELETE`) y agregar `redis.del(...)` para evitar datos obsoletos.
- [ ] **Escribir o corregir 1 caso de prueba:** Agregar un `it(...)` / `test(...)` que verifique un código de error específico (`401`, `403` o `409`).
- [ ] **Depurar un fallo en vivo:** Leer un *stack trace* real en consola, ubicar archivo y línea exacta, identificar el error (ej. variable `undefined`, `await` faltante, error SQL de llave foránea o `404` por orden de rutas en Express) y corregirlo.

---

## 5. Criterios de Evaluación de la Defensa Oral

| Criterio | Peso | Qué se observa |
| :--- | :---: | :--- |
| **1. Dominio del Propio Repositorio** | 25% | Ubica archivos con soltura, explica el flujo completo y justifica decisiones técnicas de su proyecto. |
| **2. Fundamentos Backend y Seguridad** | 25% | Explica con precisión conceptos de HTTP, JWT, RBAC, índices, caché, ACID, colas y OWASP (BOLA/Rate Limit). |
| **3. Codificación en Vivo (Zero-AI)** | 30% | Escribe código funcional y limpio a mano (rutas, validaciones, middlewares, queries o tests) sin errores graves de sintaxis o lógica. |
| **4. Depuración y Resolución de Fallos** | 20% | Lee logs/errores reales, formula hipótesis correctas y corrige el problema sin depender de un asistente. |

> **Nota de Integridad Académica:** La entrega previa en GitHub acredita la construcción del proyecto, pero **la acreditación de la competencia requiere demostrar en esta defensa oral que comprendes tu código y dominas las bases sin asistencia de IA**. Si un estudiante no puede explicar el código de su propio repositorio ni realizar modificaciones elementales sin IA, la evaluación oral se considerará **no acreditada**.
