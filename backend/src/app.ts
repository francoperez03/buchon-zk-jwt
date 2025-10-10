import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config';
import { logger } from './utils/logger';
import { errorHandler } from './api/middlewares/errorHandler';

// Repositorios In-Memory
import {
  InMemoryUserRepository,
  InMemoryMembershipRepository,
  InMemoryGroupRepository,
  InMemoryCaseRepository,
  InMemoryNullifierRepository
} from './infrastructure/repositories';

// Providers In-Memory
import {
  InMemoryStorageProvider,
  InMemorySemaphoreProvider
} from './infrastructure/providers';

// Servicios
import {
  UserService,
  GroupService,
  ProofService,
  ReportService
} from './services';

// Controllers
import {
  EnrollController,
  AdminController,
  GroupController,
  ReportController
} from './api/controllers';

// Routes
import { createEnrollRoutes } from './api/routes/enroll.routes';
import { createAdminRoutes } from './api/routes/admin.routes';
import { createGroupRoutes } from './api/routes/group.routes';
import { createReportRoutes } from './api/routes/report.routes';

// ===================================
// DEPENDENCY INJECTION SETUP
// ===================================

// 1. Crear repositorios
const userRepo = new InMemoryUserRepository();
const membershipRepo = new InMemoryMembershipRepository();
const groupRepo = new InMemoryGroupRepository();
const caseRepo = new InMemoryCaseRepository();
const nullifierRepo = new InMemoryNullifierRepository();

// 2. Crear providers
const storageProvider = new InMemoryStorageProvider();
const semaphoreProvider = new InMemorySemaphoreProvider();

// 3. Crear servicios (inyectar dependencias)
const proofService = new ProofService(
  semaphoreProvider,
  nullifierRepo,
  groupRepo
);

const userService = new UserService(
  userRepo,
  membershipRepo,
  groupRepo,
  semaphoreProvider
);

const groupService = new GroupService(
  groupRepo,
  membershipRepo
);

const reportService = new ReportService(
  caseRepo,
  storageProvider,
  proofService
);

// 4. Crear controllers (inyectar servicios)
const enrollController = new EnrollController(userService);
const adminController = new AdminController(userService);
const groupController = new GroupController(groupService);
const reportController = new ReportController(reportService, storageProvider);

// ===================================
// EXPRESS APP SETUP
// ===================================

// Crear aplicación Express
const app = express();

// Middlewares de seguridad
app.use(helmet());
app.use(cors({
  origin: env.corsOrigin,
  credentials: true
}));

// Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger de requests
app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent')
  });
  next();
});

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// ===================================
// API ROUTES (con DI)
// ===================================

app.use('/api/enroll', createEnrollRoutes(enrollController));
app.use('/api/admin', createAdminRoutes(adminController));
app.use('/api/group', createGroupRoutes(groupController));
app.use('/api/reports', createReportRoutes(reportController));

// Status endpoint (legacy - mantener por compatibilidad)
app.get('/api/status', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'running',
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    }
  });
});

// Echo endpoint (legacy - mantener por compatibilidad con tests)
app.post('/api/echo', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      received: req.body,
      timestamp: new Date().toISOString()
    }
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${_req.method} ${_req.path} not found`
    }
  });
});

// Error handler (debe ser el último middleware)
app.use(errorHandler);

// ===================================
// INITIALIZATION
// ===================================

// Inicializar grupos vacíos al arrancar
groupService.initializeGroups()
  .then(() => {
    logger.info('✅ Semaphore groups initialized');
  })
  .catch((error) => {
    logger.error('Failed to initialize groups:', error);
  });

// Exportar app y servicios (para testing)
export { 
  app,
  // Servicios
  userService,
  groupService,
  reportService,
  proofService,
  // Repositorios (para testing)
  userRepo,
  membershipRepo,
  groupRepo,
  caseRepo,
  nullifierRepo,
  // Providers (para testing)
  storageProvider,
  semaphoreProvider
};