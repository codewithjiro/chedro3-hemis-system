import { Router } from 'express';
import {
  getInstitutions,
  getInstitutionById,
  createInstitution,
  updateInstitution,
  deleteInstitution,
  getAllInstitutionNames,
} from '../controllers/institutionController';

const router = Router();

router.get('/names', getAllInstitutionNames);
router.get('/', getInstitutions);
router.get('/:id', getInstitutionById);
router.post('/', createInstitution);
router.put('/:id', updateInstitution);
router.delete('/:id', deleteInstitution);

export default router;
