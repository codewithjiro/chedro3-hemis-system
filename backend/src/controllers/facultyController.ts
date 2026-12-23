import { editable } from '../db/editable';
import { db } from '../db/client';
import { eq, and, or, ilike } from 'drizzle-orm';
import { Request, Response, NextFunction } from 'express';

import { Faculty } from '../db/schema';

export const getFaculty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, search, academic_year_id, institution_id, employment_type } = req.query;
    const where = and(
      academic_year_id ? eq(Faculty.academic_year_id, Number(academic_year_id)) : undefined,
      institution_id ? eq(Faculty.institution_id, Number(institution_id)) : undefined,
      employment_type ? eq(Faculty.employment_type, String(employment_type)) : undefined,
      search ? or(ilike(Faculty.full_name, '%' + String(search) + '%')) : undefined,
    );
    const [rows, count] = await Promise.all([
      db.query.Faculty.findMany({
        where,
        with: { institution: true, academicYear: true },
        orderBy: [Faculty.full_name, Faculty.id],
        limit: Number(limit),
        offset: (Number(page) - 1) * Number(limit),
      }),
      db.$count(Faculty, where),
    ]);

    res.json({ success: true, data: rows, total: count, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
};

export const getFacultyById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const faculty = await db.query.Faculty.findFirst({
      where: eq(Faculty.id, Number(req.params.id)),
      with: { institution: true, academicYear: true },
    });
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });
    res.json({ success: true, data: faculty });
  } catch (error) {
    next(error);
  }
};

export const createFaculty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [faculty] = await db
      .insert(Faculty)
      .values({ ...editable(Faculty, req.body, true) })
      .returning();
    res.status(201).json({ success: true, data: faculty });
  } catch (error) {
    next(error);
  }
};

export const updateFaculty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [faculty] = await db
      .update(Faculty)
      .set({ ...editable(Faculty, req.body), updated_at: new Date() })
      .where(eq(Faculty.id, Number(req.params.id)))
      .returning();
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });

    res.json({ success: true, data: faculty });
  } catch (error) {
    next(error);
  }
};

export const deleteFaculty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [faculty] = await db
      .delete(Faculty)
      .where(eq(Faculty.id, Number(req.params.id)))
      .returning();
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });

    res.json({ success: true, message: 'Faculty deleted' });
  } catch (error) {
    next(error);
  }
};
