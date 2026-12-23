import { Request, Response, NextFunction } from 'express';
import { AcademicYear } from '../models';

export const getAcademicYears = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const years = await AcademicYear.findAll({ order: [['year_label', 'DESC']] });
    res.json({ success: true, data: years });
  } catch (error) {
    next(error);
  }
};

export const getActiveYear = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const year = await AcademicYear.findOne({ where: { is_active: true } });
    res.json({ success: true, data: year });
  } catch (error) {
    next(error);
  }
};

export const createAcademicYear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { year_label, is_active } = req.body;
    if (!year_label) return res.status(400).json({ error: 'Year label is required' });

    if (is_active) {
      await AcademicYear.update({ is_active: false }, { where: { is_active: true } });
    }

    const year = await AcademicYear.create({ year_label, is_active: is_active || false });
    res.status(201).json({ success: true, data: year });
  } catch (error) {
    next(error);
  }
};

export const updateAcademicYear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const year = await AcademicYear.findByPk(req.params.id);
    if (!year) return res.status(404).json({ error: 'Academic year not found' });
    await year.update(req.body);
    res.json({ success: true, data: year });
  } catch (error) {
    next(error);
  }
};

export const setActiveYear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await AcademicYear.update({ is_active: false }, { where: { is_active: true } });
    const year = await AcademicYear.findByPk(req.params.id);
    if (!year) return res.status(404).json({ error: 'Academic year not found' });
    await year.update({ is_active: true });
    res.json({ success: true, data: year });
  } catch (error) {
    next(error);
  }
};

export const deleteAcademicYear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const year = await AcademicYear.findByPk(req.params.id);
    if (!year) return res.status(404).json({ error: 'Academic year not found' });
    await year.destroy();
    res.json({ success: true, message: 'Academic year deleted' });
  } catch (error) {
    next(error);
  }
};
