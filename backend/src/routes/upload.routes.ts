import { Router } from 'express';
import { upload } from '../middleware/uploadMiddleware';
import {
  uploadFormA1,
  uploadFormBC,
  uploadFormE5,
  uploadPRC,
  uploadConsolidated,
  deleteConsolidated,
  getUploadHistory,
} from '../controllers/uploadController';

const router = Router();

router.post('/form-a1', upload.single('file'), uploadFormA1);
router.post('/form-bc', upload.single('file'), uploadFormBC);
router.post('/form-e5', upload.single('file'), uploadFormE5);
router.post('/form-prc', upload.single('file'), uploadPRC);
router.post('/consolidated', upload.single('file'), uploadConsolidated);
router.delete('/consolidated/:academic_year_id', deleteConsolidated);
router.get('/history', getUploadHistory);

export default router;
