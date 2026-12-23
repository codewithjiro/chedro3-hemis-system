import { editable } from '../db/editable';
import { db } from '../db/client';
import { eq, and, or, ilike } from 'drizzle-orm';
import { Request, Response, NextFunction } from 'express';

import { Institution, InstitutionFormerName, Dean } from '../db/schema';

export const getInstitutions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, search, academic_year_id, ownership, province } = req.query;
    const where = and(
      academic_year_id ? eq(Institution.academic_year_id, Number(academic_year_id)) : undefined,
      ownership ? eq(Institution.ownership, String(ownership)) : undefined,
      province ? eq(Institution.province, String(province)) : undefined,
      search ? or(ilike(Institution.institution_name, '%' + String(search) + '%')) : undefined,
    );
    const [rows, count] = await Promise.all([
      db.query.Institution.findMany({
        where,
        with: { academicYear: true },
        orderBy: [Institution.institution_name, Institution.id],
        limit: Number(limit),
        offset: (Number(page) - 1) * Number(limit),
      }),
      db.$count(Institution, where),
    ]);

    res.json({ success: true, data: rows, total: count, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
};

export const getInstitutionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institution = await db.query.Institution.findFirst({
      where: eq(Institution.id, Number(req.params.id)),
      with: { academicYear: true, formerNames: true, deans: true },
    });
    if (!institution) return res.status(404).json({ error: 'Institution not found' });
    res.json({ success: true, data: institution });
  } catch (error) {
    next(error);
  }
};

export const createInstitution = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [institution] = await db
      .insert(Institution)
      .values({ ...editable(Institution, req.body, true) })
      .returning();
    res.status(201).json({ success: true, data: institution });
  } catch (error) {
    next(error);
  }
};

export const updateInstitution = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institution = await db.query.Institution.findFirst({
      where: eq(Institution.id, Number(req.params.id)),
    });
    if (!institution) return res.status(404).json({ error: 'Institution not found' });

    const { _formerNames, _deans, ...instFields } = req.body;
    await db.transaction(async (tx) => {
      await tx
        .update(Institution)
        .set({ ...editable(Institution, instFields), updated_at: new Date() })
        .where(eq(Institution.id, institution.id));

      if (_formerNames !== undefined) {
        await tx
          .delete(InstitutionFormerName)
          .where(eq(InstitutionFormerName.institution_id, institution.id));
        if (_formerNames.some((row: any) => row.former_name?.trim())) {
          await tx.insert(InstitutionFormerName).values(
            _formerNames
              .filter((fn: any) => fn.former_name && fn.former_name.trim())
              .map((fn: any) => ({
                institution_id: institution.id,
                former_name: fn.former_name.trim(),
                year_used: fn.year_used ? parseInt(String(fn.year_used)) || undefined : undefined,
              })),
          );
        }
      }

      if (_deans !== undefined) {
        await tx.delete(Dean).where(eq(Dean.institution_id, institution.id));
        if (_deans.some((row: any) => row.full_name?.trim())) {
          await tx.insert(Dean).values(
            _deans
              .filter((d: any) => d.full_name && d.full_name.trim())
              .map((d: any) => ({
                institution_id: institution.id,
                academic_year_id: institution.academic_year_id,
                full_name: d.full_name.trim(),
                designation: d.designation || undefined,
                college_assignment: d.college_assignment || undefined,
                baccalaureate: d.baccalaureate || undefined,
                masters: d.masters || undefined,
                doctoral: d.doctoral || undefined,
              })),
          );
        }
      }
    });

    const updated = await db.query.Institution.findFirst({
      where: eq(Institution.id, Number(req.params.id)),
      with: { academicYear: true, formerNames: true, deans: true },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteInstitution = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institution = await db.query.Institution.findFirst({
      where: eq(Institution.id, Number(req.params.id)),
    });
    if (!institution) return res.status(404).json({ error: 'Institution not found' });
    await db.delete(Institution).where(eq(Institution.id, institution.id));
    res.json({ success: true, message: 'Institution deleted' });
  } catch (error) {
    next(error);
  }
};

export const getAllInstitutionNames = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const institutions = await db.query.Institution.findMany({
      columns: { id: true, institution_name: true, academic_year_id: true },
      orderBy: Institution.institution_name,
    });
    res.json({ success: true, data: institutions });
  } catch (error) {
    next(error);
  }
};
