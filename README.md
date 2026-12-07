# SoftbolApp API – Gestión de Ligas de Softbol (`v1.0.0`)

Plataforma backend para la gestión integral de ligas y torneos de softbol (boxscore, estadísticas ofensivas/defensivas, rol de juegos y tabla de posiciones).

* **Asignatura:** Desarrollo Backend de Aplicaciones (Semestre 2026-I)
* **Institución:** Universidad Autónoma de Sinaloa · Facultad de Ingeniería Mochis
* **Profesor Titular:** Dr. Herman Geovany Ayala Zúñiga
* **Estudiante:** Jared Alejandro Zamarripa Moreno (`23124369`)
* **Repositorio Oficial:** `DesarrolloBackend-2026-402/23124369`

---

## Arquitectura y Capacidades Principales

1. **Clean Architecture & SOLID:** Separación en capas (`domain`, `use-cases`, `controllers`, `repositories`, `infrastructure`, `middlewares`, `routes`).
2. **Seguridad & RBAC:** Autenticación JWT (`HS256`), contraseñas con `bcrypt`, lista negra de tokens (`/api/v1/auth/logout`), defensa BOLA/IDOR, bloqueo contra Mass Assignment, Rate Limiting (`429 Retry-After`), cabeceras OWASP y límite de payload `100kb` (`413`).
3. **Persistencia, Caché y Transacciones:** Entidades de Softbol en TypeORM/PostgreSQL, índices B-Tree compuestos, caché en Redis (`CacheUtil`) y transacciones ACID (`QueryRunner`).
4. **Asincronía, Eventos y Cómputo Paralelo:** Máquina de estados de `JuegoSoftbol`, colas BullMQ, Audit Log inmutable + eventos CQRS y Worker Threads para reportes analíticos.
5. **Documentación OpenAPI 3.0:** Interfaz interactiva Swagger UI en `/api/docs` y esquema JSON en `/api/docs-json`.

---

## Ejecución y Validación

```bash
# 1. Levantar servicios con Docker Compose
docker compose up -d

# 2. Compilar e iniciar en modo single
npm install
npm run build
npm run start:single

# 3. Ejecutar Suites de Verificación
npm test
node scripts/smoke_test.js --deliverable=e5.2
node scripts/security_robustness_test.js
node scripts/test_strict_s1.js
node scripts/test_strict_s2.js
node scripts/run_load_benchmark.js

# 4. Prueba de carga masiva con k6 (Load & Spike Test)
k6 run --out json=reports/k6_summary.json scripts/k6_load_test.js
```
