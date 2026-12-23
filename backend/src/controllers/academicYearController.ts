import { db } from '../db/client';
import { eq, desc } from 'drizzle-orm';
import { Request, Response, NextFunction } from 'express';
import { AcademicYear } from '../db/schema';

export const getAcademicYears = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const years = await db.query.AcademicYear.findMany({ orderBy: desc(AcademicYear.year_label) });
    res.json({ success: true, data: years });
  } catch (error) {
    next(error);
  }
};

export const getActiveYear = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const year = await db.query.AcademicYear.findFirst({ where: eq(AcademicYear.is_active, true) });
    res.json({ success: true, data: year });
  } catch (error) {
    next(error);
  }
};

export const createAcademicYear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { year_label, is_active } = req.body;
    if (!year_label) return res.status(400).json({ error: 'Year label is required' });

    const year = await db.transaction(async (tx) => {
      if (is_active)
        await tx.update(AcademicYear).set({ is_active: false }).where(eq(AcademicYear.is_active, true));
      return (await tx.insert(AcademicYear).values({ year_label, is_active: !!is_active }).returning())[0];
    });
    res.status(201).json({ success: true, data: year });
  } catch (e) {
    next(e);
  }
};
export const updateAcademicYear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const year = await db.transaction(async (tx) => {
      const id = Number(req.params.id);
      if (!(await tx.query.AcademicYear.findFirst({ where: eq(AcademicYear.id, id) }))) return;
      if (req.body.is_active)
        await tx.update(AcademicYear).set({ is_active: false }).where(eq(AcademicYear.is_active, true));
      return (
        await tx
          .update(AcademicYear)
          .set({ year_label: req.body.year_label, is_active: req.body.is_active, updated_at: new Date() })
          .where(eq(AcademicYear.id, id))
          .returning()
      )[0];
    });
    if (!year) return res.status(404).json({ error: 'Year not found' });
    res.json({ success: true, data: year });
  } catch (e) {
    next(e);
  }
};
export const setActiveYear = (req: Request, res: Response, next: NextFunction) => {
  req.body = { is_active: true };
  return updateAcademicYear(req, res, next);
};
export const deleteAcademicYear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const year = await db.query.AcademicYear.findFirst({ where: eq(AcademicYear.id, Number(req.params.id)) });
    if (!year) return res.status(404).json({ error: 'Academic year not found' });
    await db.delete(AcademicYear).where(eq(AcademicYear.id, year.id));
    res.json({ success: true, message: 'Academic year deleted' });
  } catch (error) {
    next(error);
  }
};
