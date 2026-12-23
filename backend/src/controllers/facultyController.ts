import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { Faculty } from '../models';

export const getFaculty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, search, academic_year_id, institution_id, employment_type } = req.query;
    const where: Record<string, any> = {};

    if (academic_year_id) where.academic_year_id = academic_year_id;
    if (institution_id) where.institution_id = institution_id;
    if (employment_type) where.employment_type = employment_type;
    if (search) {
      where.full_name = { [Op.like]: `%${search}%` };
    }

    const offset = (Number(page) - 1) * Number(limit);
    const { rows, count } = await Faculty.findAndCountAll({
      where,
      include: [
        { association: 'institution', attributes: ['id', 'institution_name', 'municipality_city', 'province'] },
        { association: 'academicYear', attributes: ['id', 'year_label'] },
      ],
      order: [['full_name', 'ASC']],
      limit: Number(limit),
      offset,
    });

    res.json({ success: true, data: rows, total: count, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
};

export const getFacultyById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id, {
      include: [
        { association: 'institution' },
        { association: 'academicYear' },
      ],
    });
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });
    res.json({ success: true, data: faculty });
  } catch (error) {
    next(error);
  }
};

export const createFaculty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const faculty = await Faculty.create(req.body);
    res.status(201).json({ success: true, data: faculty });
  } catch (error) {
    next(error);
  }
};

export const updateFaculty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id);
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });
    await faculty.update(req.body);
    res.json({ success: true, data: faculty });
  } catch (error) {
    next(error);
  }
};

export const deleteFaculty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id);
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });
    await faculty.destroy();
    res.json({ success: true, message: 'Faculty deleted' });
  } catch (error) {
    next(error);
  }
};
