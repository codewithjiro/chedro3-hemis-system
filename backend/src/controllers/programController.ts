import { editable } from '../db/editable';
import { db } from '../db/client';
import { eq, and, or, ilike } from 'drizzle-orm';
import { Request, Response, NextFunction } from 'express';

import { Program } from '../db/schema';

export const getPrograms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, search, academic_year_id, institution_id, program_level } = req.query;
    const where = and(
      academic_year_id ? eq(Program.academic_year_id, Number(academic_year_id)) : undefined,
      institution_id ? eq(Program.institution_id, Number(institution_id)) : undefined,
      program_level ? eq(Program.program_level, String(program_level)) : undefined,
      search ? or(ilike(Program.program_name, '%' + String(search) + '%')) : undefined,
    );
    const [rows, count] = await Promise.all([
      db.query.Program.findMany({
        where,
        with: { institution: true, academicYear: true, enrollment: true, graduate: true },
        orderBy: [Program.program_name, Program.id],
        limit: Number(limit),
        offset: (Number(page) - 1) * Number(limit),
      }),
      db.$count(Program, where),
    ]);

    res.json({ success: true, data: rows, total: count, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
};

export const getProgramById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const program = await db.query.Program.findFirst({
      where: eq(Program.id, Number(req.params.id)),
      with: { institution: true, academicYear: true, enrollment: true, graduate: true },
    });
    if (!program) return res.status(404).json({ error: 'Program not found' });
    res.json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const createProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [program] = await db
      .insert(Program)
      .values({ ...editable(Program, req.body, true) })
      .returning();
    res.status(201).json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const updateProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [program] = await db
      .update(Program)
      .set({ ...editable(Program, req.body), updated_at: new Date() })
      .where(eq(Program.id, Number(req.params.id)))
      .returning();
    if (!program) return res.status(404).json({ error: 'Program not found' });

    res.json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const deleteProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [program] = await db
      .delete(Program)
      .where(eq(Program.id, Number(req.params.id)))
      .returning();
    if (!program) return res.status(404).json({ error: 'Program not found' });

    res.json({ success: true, message: 'Program deleted' });
  } catch (error) {
    next(error);
  }
};
