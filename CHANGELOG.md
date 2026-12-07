# Historial de Versiones — SoftbolApp API (v1.0.0)

**Asignatura:** Desarrollo Backend de Aplicaciones · Semestre 2026-I  
**Universidad Autónoma de Sinaloa · Facultad de Ingeniería Mochis**  
**Estudiante:** Jared Alejandro Zamarripa Moreno (`23124369`)  
**Profesor Titular:** Dr. Herman Geovany Ayala Zúñiga  

---

## [1.0.0-final] - 2026-12-06 (Entregable 5.2)
### Versión Final de Producción y Pruebas de Carga
- Ajuste de autenticación real en `setup()` de [scripts/k6_load_test.js](scripts/k6_load_test.js) con soporte para carga sostenida (100 VUs) y pico súbito (250 VUs) validando umbrales `p(95) < 200ms` y `error_rate < 1%`.
- Actualización de versión de API a `1.0.0` en la ruta raíz `/`.
- Incorporación de runner de benchmark de carga concurrente (`scripts/run_load_benchmark.js`) y registro de resultados reales en `reports/load_benchmark_summary.json`.
- Documentación final integral en `README.md` y `CHANGELOG.md`.

## [0.5.0-e5.1] - 2026-12-03 (Entregable 5.1)
### Auditoría Ofensiva, BOLA/IDOR, Hardening JWT y OWASP
- Cabeceras de seguridad OWASP (`nosniff`, `DENY`, `X-XSS-Protection`, eliminación de `X-Powered-By`) y límite de payload `100kb` (`413 Payload Too Large`).
- Hardening de tokens JWT (`algorithms: ['HS256']`) bloqueando algoritmo `"none"` y lista negra de revocación en `/api/v1/auth/logout`.
- Protección anti-asignación masiva en registro y validación estricta de tipos (`422`) + defensa BOLA/IDOR en entidades del dominio.
- Rate Limiting anti-fuerza bruta (`429 Too Many Requests` con cabecera `Retry-After`).

## [0.4.0-e4.2] - 2026-11-29 (Entregable 4.2)
- Documentación interactiva OpenAPI 3.0 / Swagger UI (`/api/docs`, `/api/docs-json`) y pruebas E2E integradas.

## [0.4.0-e4.1] - 2026-11-26 (Entregable 4.1)
- Módulo de reportes analíticos (`/api/v1/reportes/standing-oficial`, `analitica`, `balance`, exportación Excel/PDF) con descarga a Worker Threads.

## [0.3.0-e3.2] - 2026-11-22 (Entregable 3.2)
- Flujo de eventos de dominio (`/api/v1/eventos`), bitácora inmutable (`/api/v1/audit-logs`) y proyección CQRS.
- Blindaje total de las suites estrictas `test_strict_s1.js` y `test_strict_s2.js` (100/100).

## [0.3.0-e3.1] - 2026-11-19 (Entregable 3.1)
- Máquina de estados finitos para `JuegoSoftbol` y procesamiento asíncrono con colas BullMQ + notificaciones.

## [0.2.0-e2.2] - 2026-11-15 (Entregable 2.2)
- Transacciones atómicas ACID (`QueryRunner`), control de concurrencia y suite Mocha/Chai.

## [0.2.0-e2.1] - 2026-11-12 (Entregable 2.1)
- Búsqueda avanzada multicriterio, paginación estructurada e integración de caché Redis.

## [0.1.0-e1.2] / [v0.1.1-e1.2-rev] - 2026-11-08 (Entregable 1.2)
- Modelado de las 7 entidades relacionales de Softbol, índices B-Tree compuestos y validación DTO.

## [0.1.0-e1.1] - 2026-11-05 (Entregable 1.1)
- Arquitectura Limpia en TypeScript, entorno Docker Compose (App + PostgreSQL + Redis), hashing Bcrypt y autenticación JWT RBAC.
