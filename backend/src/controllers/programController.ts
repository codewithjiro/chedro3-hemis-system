import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { Program, Enrollment, Graduate } from '../models';

export const getPrograms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, search, academic_year_id, institution_id, program_level } = req.query;
    const where: Record<string, any> = {};

    if (academic_year_id) where.academic_year_id = academic_year_id;
    if (institution_id) where.institution_id = institution_id;
    if (program_level) where.program_level = program_level;
    if (search) {
      where.program_name = { [Op.like]: `%${search}%` };
    }

    const offset = (Number(page) - 1) * Number(limit);
    const { rows, count } = await Program.findAndCountAll({
      where,
      include: [
        { association: 'institution', attributes: ['id', 'institution_name', 'municipality_city', 'province', 'ownership'] },
        { association: 'academicYear', attributes: ['id', 'year_label'] },
        { association: 'enrollment' },
        { association: 'graduate' },
      ],
      order: [['program_name', 'ASC']],
      limit: Number(limit),
      offset,
    });

    res.json({ success: true, data: rows, total: count, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
};

export const getProgramById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const program = await Program.findByPk(req.params.id, {
      include: [
        { association: 'institution' },
        { association: 'academicYear' },
        { association: 'enrollment' },
        { association: 'graduate' },
      ],
    });
    if (!program) return res.status(404).json({ error: 'Program not found' });
    res.json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const createProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const program = await Program.create(req.body);
    res.status(201).json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const updateProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const program = await Program.findByPk(req.params.id);
    if (!program) return res.status(404).json({ error: 'Program not found' });
    await program.update(req.body);
    res.json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const deleteProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const program = await Program.findByPk(req.params.id);
    if (!program) return res.status(404).json({ error: 'Program not found' });
    await program.destroy();
    res.json({ success: true, message: 'Program deleted' });
  } catch (error) {
    next(error);
  }
};
