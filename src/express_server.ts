import express, { Express, Request, Response, NextFunction } from 'express';
import bodyParser from 'body-parser';
import { IServerConfig } from './utils/config';
import config from '../server_config.json';
import { Routes } from './routes';
import { DatabaseUtil } from './utils/db';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.config';

import path from 'path';
import YAML from 'yamljs';

export class ExpressServer {
  public static server: any = null;
  public server_config: IServerConfig = config;

  constructor() {
    const port = this.server_config.port ?? 3000;
    const app: Express = express();

    // Deshabilitar cabecera X-Powered-By (OWASP API Security)
    app.disable('x-powered-by');

    // Cabeceras de seguridad OWASP
    app.use((req: Request, res: Response, next: NextFunction) => {
      res.removeHeader('X-Powered-By');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      next();
    });

    // Límite estricto de payload para mitigación DoS (413 Payload Too Large)
    app.use(bodyParser.urlencoded({ extended: false, limit: '100kb' }));
    app.use(bodyParser.json({ limit: '100kb' }));

    // Cargar especificación canónica OpenAPI YAML
    let openapiDoc = swaggerSpec;
    try {
      const yamlPath = path.resolve(__dirname, '../../docs/openapi.yaml');
      const loadedYaml = YAML.load(yamlPath);
      if (loadedYaml) {
        openapiDoc = loadedYaml;
      }
    } catch (e) {
      // Fallback a swaggerSpec programático
    }

    // Montaje del Endpoint Interactivo Swagger UI y especificación OpenAPI
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiDoc));
    app.get('/api/docs.json', (req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(openapiDoc);
    });
    app.get('/api/docs-json', (req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(openapiDoc);
    });
    app.get('/docs/openapi.yaml', (req: Request, res: Response) => {
      const yamlFile = path.resolve(__dirname, '../../docs/openapi.yaml');
      res.sendFile(yamlFile);
    });

    app.get('/', (req: Request, res: Response) => {
      res.status(200).json({
        name: 'SoftbolApp API',
        version: '0.1.0',
        documentation: '/api/docs',
        status: 'online'
      });
    });

    app.get('/ping', (req: Request, res: Response) => {
      res.send('pong');
    });

    // Conectar rutas centralizadas
    const routes = new Routes(app);
    if (routes) {
      console.log('Server Routes started for server');
    }

    // Manejador centralizado de errores HTTP (Payload gigante 413, JSON inválido 400)
    app.use((err: any, req: Request, res: Response, next: NextFunction) => {
      if (err?.type === 'entity.too.large' || err?.status === 413) {
        res.status(413).json({
          type: 'https://tools.ietf.org/html/rfc7807',
          title: 'Payload Too Large',
          status: 413,
          detail: 'El tamaño del payload excede el límite máximo permitido (100kb)'
        });
        return;
      }
      if (err instanceof SyntaxError && 'body' in err) {
        res.status(400).json({
          type: 'https://tools.ietf.org/html/rfc7807',
          title: 'Bad Request',
          status: 400,
          detail: 'JSON malformado en el cuerpo de la petición'
        });
        return;
      }
      next(err);
    });

    // Conectar base de datos
    new DatabaseUtil();

    ExpressServer.server = app.listen(port, () => {
      console.log(`Server is running on port ${port} with pid = ${process.pid}`);
    });
  }

  public closeServer(): void {
    if (ExpressServer.server) {
      ExpressServer.server.close(() => {
        console.log('Server closed gracefully');
        process.exit(0);
      });
    }
  }
}
