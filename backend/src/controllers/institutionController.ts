import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { Institution, InstitutionFormerName, Dean, AcademicYear } from '../models';
import sequelize from '../config/database';

export const getInstitutions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, search, academic_year_id, ownership, province } = req.query;
    const where: Record<string, any> = {};

    if (academic_year_id) where.academic_year_id = academic_year_id;
    if (ownership) where.ownership = ownership;
    if (province) where.province = province;
    if (search) {
      where.institution_name = { [Op.like]: `%${search}%` };
    }

    const offset = (Number(page) - 1) * Number(limit);
    const { rows, count } = await Institution.findAndCountAll({
      where,
      include: [{ association: 'academicYear', attributes: ['id', 'year_label'] }],
      order: [['institution_name', 'ASC']],
      limit: Number(limit),
      offset,
    });

    res.json({ success: true, data: rows, total: count, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
};

export const getInstitutionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institution = await Institution.findByPk(req.params.id, {
      include: [
        { association: 'academicYear' },
        { association: 'formerNames' },
        { association: 'deans' },
      ],
    });
    if (!institution) return res.status(404).json({ error: 'Institution not found' });
    res.json({ success: true, data: institution });
  } catch (error) {
    next(error);
  }
};

export const createInstitution = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institution = await Institution.create(req.body);
    res.status(201).json({ success: true, data: institution });
  } catch (error) {
    next(error);
  }
};

export const updateInstitution = async (req: Request, res: Response, next: NextFunction) => {
  const transaction = await sequelize.transaction();
  try {
    const institution = await Institution.findByPk(req.params.id);
    if (!institution) return res.status(404).json({ error: 'Institution not found' });

    const { _formerNames, _deans, ...instFields } = req.body;
    await institution.update(instFields, { transaction });

    if (_formerNames !== undefined) {
      await InstitutionFormerName.destroy({
        where: { institution_id: institution.id },
        transaction,
      });
      if (_formerNames.length > 0) {
        await InstitutionFormerName.bulkCreate(
          _formerNames
            .filter((fn: any) => fn.former_name && fn.former_name.trim())
            .map((fn: any) => ({
              institution_id: institution.id,
              former_name: fn.former_name.trim(),
              year_used: fn.year_used ? parseInt(String(fn.year_used)) || undefined : undefined,
            })),
          { transaction }
        );
      }
    }

    if (_deans !== undefined) {
      await Dean.destroy({
        where: { institution_id: institution.id },
        transaction,
      });
      if (_deans.length > 0) {
        await Dean.bulkCreate(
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
          { transaction }
        );
      }
    }

    await transaction.commit();

    const updated = await Institution.findByPk(req.params.id, {
      include: [
        { association: 'academicYear' },
        { association: 'formerNames' },
        { association: 'deans' },
      ],
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

export const deleteInstitution = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const institution = await Institution.findByPk(req.params.id);
    if (!institution) return res.status(404).json({ error: 'Institution not found' });
    await institution.destroy();
    res.json({ success: true, message: 'Institution deleted' });
  } catch (error) {
    next(error);
  }
};

export const getAllInstitutionNames = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const institutions = await Institution.findAll({
      attributes: ['id', 'institution_name', 'academic_year_id'],
      order: [['institution_name', 'ASC']],
    });
    res.json({ success: true, data: institutions });
  } catch (error) {
    next(error);
  }
};
