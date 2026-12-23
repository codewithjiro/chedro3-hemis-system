import { Router } from 'express';
import {
  getAcademicYears,
  getActiveYear,
  createAcademicYear,
  updateAcademicYear,
  setActiveYear,
  deleteAcademicYear,
} from '../controllers/academicYearController';

const router = Router();

router.get('/', getAcademicYears);
router.get('/active', getActiveYear);
router.post('/', createAcademicYear);
router.put('/:id', updateAcademicYear);
router.patch('/:id/set-active', setActiveYear);
router.delete('/:id', deleteAcademicYear);

export default router;
