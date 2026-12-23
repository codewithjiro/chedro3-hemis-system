import { Router } from 'express';
import {
  dashboardStats,
  getConsolidatedReport,
  exportConsolidatedReport,
  getReportFilterOptions,
  getPRCGraduates,
} from '../controllers/reportController';

const router = Router();

router.get('/dashboard-stats', dashboardStats);
router.get('/filter-options', getReportFilterOptions);
router.get('/consolidated', getConsolidatedReport);
router.get('/export', exportConsolidatedReport);
router.get('/prc-graduates', getPRCGraduates);

export default router;
