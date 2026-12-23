import { Request, Response, NextFunction } from 'express';
import { parseFormA1 } from '../services/excelParser/formA1Parser';
import { parseFormBCAllTabs } from '../services/excelParser/formBCParser';
import { parseFormE5 } from '../services/excelParser/formE5Parser';
import { parsePRC } from '../services/excelParser/prcParser';
import { parseConsolidatedExcel } from '../services/excelParser/consolidatedParser';
import {
  Institution,
  Dean,
  InstitutionFormerName,
  Program,
  Enrollment,
  Graduate,
  Faculty,
  PRCGraduate,
  UploadLog,
  ConsolidatedData,
} from '../models';
import sequelize from '../config/database';

const BATCH_SIZE = 500;

export const uploadFormA1 = async (req: Request, res: Response, next: NextFunction) => {
  const transaction = await sequelize.transaction();
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { academic_year_id } = req.body;
    if (!academic_year_id) return res.status(400).json({ error: 'Academic year is required' });

    const parsedData = parseFormA1(req.file.buffer);
    const ayId = parseInt(academic_year_id);

    const institution = await Institution.create(
      {
        institution_name: parsedData.institution.institution_name || 'Unknown',
        ...parsedData.institution,
        academic_year_id: ayId,
      } as any,
      { transaction }
    );

    if (parsedData.deans.length > 0) {
      await Dean.bulkCreate(
        parsedData.deans.map((d) => ({
          ...d,
          institution_id: institution.id,
          academic_year_id: ayId,
        })) as any[],
        { transaction }
      );
    }

    if (parsedData.formerNames.length > 0) {
      await InstitutionFormerName.bulkCreate(
        parsedData.formerNames.map((n) => ({
          former_name: n.former_name,
          year_used: n.year_used ?? undefined,
          institution_id: institution.id,
        })),
        { transaction }
      );
    }

    await UploadLog.create(
      {
        institution_id: institution.id,
        academic_year_id: ayId,
        form_type: 'A1',
        file_name: req.file.originalname,
        upload_status: 'success',
        records_processed: 1 + parsedData.deans.length + parsedData.formerNames.length,
      },
      { transaction }
    );

    await transaction.commit();
    res.json({
      success: true,
      message: 'Form A1 uploaded successfully',
      data: { institution_id: institution.id },
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

export const uploadFormBC = async (req: Request, res: Response, next: NextFunction) => {
  const transaction = await sequelize.transaction();
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { academic_year_id, institution_id } = req.body;
    if (!academic_year_id || !institution_id) {
      return res.status(400).json({ error: 'Academic year and institution are required' });
    }

    const instId = parseInt(institution_id);
    const ayId = parseInt(academic_year_id);

    const { programs, tabsParsed } = parseFormBCAllTabs(req.file.buffer);

    if (programs.length === 0) {
      return res.status(400).json({ error: 'No program data found in the Excel file. Make sure the sheet tabs are named correctly (e.g. Doctoral, Masters, Baccalaureate, etc.).' });
    }

    let recordsProcessed = 0;

    for (const pd of programs) {
      const program = await Program.create(
        {
          program_level: pd.program.program_level,
          program_name: pd.program.program_name,
          ...pd.program,
          institution_id: instId,
          academic_year_id: ayId,
        } as any,
        { transaction }
      );
      await Enrollment.create(
        {
          program_id: program.id,
          new_students_male: pd.enrollment.new_students_male || 0,
          new_students_female: pd.enrollment.new_students_female || 0,
          first_year_old_male: pd.enrollment.first_year_old_male || 0,
          first_year_old_female: pd.enrollment.first_year_old_female || 0,
          second_year_male: pd.enrollment.second_year_male || 0,
          second_year_female: pd.enrollment.second_year_female || 0,
          third_year_male: pd.enrollment.third_year_male || 0,
          third_year_female: pd.enrollment.third_year_female || 0,
          fourth_year_male: pd.enrollment.fourth_year_male || 0,
          fourth_year_female: pd.enrollment.fourth_year_female || 0,
          fifth_year_male: pd.enrollment.fifth_year_male || 0,
          fifth_year_female: pd.enrollment.fifth_year_female || 0,
          sixth_year_male: pd.enrollment.sixth_year_male || 0,
          sixth_year_female: pd.enrollment.sixth_year_female || 0,
          seventh_year_male: pd.enrollment.seventh_year_male || 0,
          seventh_year_female: pd.enrollment.seventh_year_female || 0,
          subtotal_male: pd.enrollment.subtotal_male || 0,
          subtotal_female: pd.enrollment.subtotal_female || 0,
          total: pd.enrollment.total || 0,
        },
        { transaction }
      );
      await Graduate.create(
        {
          program_id: program.id,
          male: pd.graduate.male || 0,
          female: pd.graduate.female || 0,
          total: pd.graduate.total || 0,
        },
        { transaction }
      );
      recordsProcessed++;
    }

    await UploadLog.create(
      {
        institution_id: instId,
        academic_year_id: ayId,
        form_type: 'B/C',
        file_name: req.file.originalname,
        upload_status: 'success',
        records_processed: recordsProcessed,
      },
      { transaction }
    );

    await transaction.commit();
    res.json({
      success: true,
      message: `Form B/C uploaded successfully - ${tabsParsed.join(', ')}`,
      data: { records_processed: recordsProcessed, tabs_parsed: tabsParsed },
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

export const uploadFormE5 = async (req: Request, res: Response, next: NextFunction) => {
  const transaction = await sequelize.transaction();
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { academic_year_id, institution_id } = req.body;
    if (!academic_year_id || !institution_id) {
      return res.status(400).json({ error: 'Academic year and institution are required' });
    }

    const instId = parseInt(institution_id);
    const ayId = parseInt(academic_year_id);
    const facultyData = parseFormE5(req.file.buffer);

    if (facultyData.length > 0) {
      await Faculty.bulkCreate(
        facultyData.map((f) => ({
          ...f,
          institution_id: instId,
          academic_year_id: ayId,
        })) as any[],
        { transaction }
      );
    }

    await UploadLog.create(
      {
        institution_id: instId,
        academic_year_id: ayId,
        form_type: 'E5',
        file_name: req.file.originalname,
        upload_status: 'success',
        records_processed: facultyData.length,
      },
      { transaction }
    );

    await transaction.commit();
    res.json({ success: true, message: 'Form E5 uploaded successfully', data: { records_processed: facultyData.length } });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

export const uploadPRC = async (req: Request, res: Response, next: NextFunction) => {
  const transaction = await sequelize.transaction();
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { academic_year_id, institution_id } = req.body;
    if (!academic_year_id || !institution_id) {
      return res.status(400).json({ error: 'Academic year and institution are required' });
    }

    const instId = parseInt(institution_id);
    const ayId = parseInt(academic_year_id);
    const graduates = parsePRC(req.file.buffer);

    if (graduates.length > 0) {
      await PRCGraduate.bulkCreate(
        graduates.map((g) => ({
          last_name: g.last_name,
          first_name: g.first_name,
          middle_name: g.middle_name || undefined,
          student_id: g.student_id || undefined,
          date_of_birth: g.date_of_birth ? new Date(g.date_of_birth) : undefined,
          sex: g.sex || undefined,
          date_graduated: g.date_graduated ? new Date(g.date_graduated) : undefined,
          program_name: g.program_name || undefined,
          program_major: g.program_major || undefined,
          program_authority: g.program_authority || undefined,
          authority_number: g.authority_number || undefined,
          year_granted: g.year_granted ?? undefined,
          institution_id: instId,
          academic_year_id: ayId,
        })),
        { transaction }
      );
    }

    await UploadLog.create(
      {
        institution_id: instId,
        academic_year_id: ayId,
        form_type: 'PRC',
        file_name: req.file.originalname,
        upload_status: 'success',
        records_processed: graduates.length,
      },
      { transaction }
    );

    await transaction.commit();
    res.json({ success: true, message: 'PRC list uploaded successfully', data: { records_processed: graduates.length } });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

export const uploadConsolidated = async (req: Request, res: Response, next: NextFunction) => {
  const transaction = await sequelize.transaction();
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { academic_year_id } = req.body;
    if (!academic_year_id) return res.status(400).json({ error: 'Academic year is required' });

    const ayId = parseInt(academic_year_id);
    const rows = parseConsolidatedExcel(req.file.buffer);

    if (rows.length === 0) {
      return res.status(400).json({ error: 'No data rows found in the Excel file. Ensure the file matches the consolidated export layout (Institution, City, Province, Faculty, Degree Type, Program, Major, enrollment columns, Sub-Total, Total, Graduates, Total).' });
    }

    await ConsolidatedData.destroy({ where: { academic_year_id: ayId }, transaction });

    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      const batch = rows.slice(i, i + BATCH_SIZE).map((r) => ({
        academic_year_id: ayId,
        hei_type: r.hei_type ?? '',
        uii: r.uii ?? '',
        institution_name: r.institution_name || '-',
        street: r.street ?? '',
        municipality_city: r.municipality_city ?? '',
        province: r.province ?? '',
        faculty_count: Number(r.faculty_count) || 0,
        degree_type: r.degree_type ?? '',
        program_name: r.program_name || '-',
        program_code: r.program_code ?? '',
        major_name: r.major_name ?? '',
        major_code: r.major_code ?? '',
        new_students_male: Number(r.new_students_male) || 0,
        new_students_female: Number(r.new_students_female) || 0,
        first_year_old_male: Number(r.first_year_old_male) || 0,
        first_year_old_female: Number(r.first_year_old_female) || 0,
        second_year_male: Number(r.second_year_male) || 0,
        second_year_female: Number(r.second_year_female) || 0,
        third_year_male: Number(r.third_year_male) || 0,
        third_year_female: Number(r.third_year_female) || 0,
        fourth_year_male: Number(r.fourth_year_male) || 0,
        fourth_year_female: Number(r.fourth_year_female) || 0,
        fifth_year_male: Number(r.fifth_year_male) || 0,
        fifth_year_female: Number(r.fifth_year_female) || 0,
        sixth_year_male: Number(r.sixth_year_male) || 0,
        sixth_year_female: Number(r.sixth_year_female) || 0,
        seventh_year_male: Number(r.seventh_year_male) || 0,
        seventh_year_female: Number(r.seventh_year_female) || 0,
        subtotal_male: Number(r.subtotal_male) || 0,
        subtotal_female: Number(r.subtotal_female) || 0,
        total_enrollment: Number(r.total_enrollment) || 0,
        graduates_male: Number(r.graduates_male) || 0,
        graduates_female: Number(r.graduates_female) || 0,
        total_graduates: Number(r.total_graduates) || 0,
      }));
      await ConsolidatedData.bulkCreate(batch, { transaction });
    }

    await UploadLog.create(
      {
        academic_year_id: ayId,
        form_type: 'Consolidated',
        file_name: req.file.originalname,
        upload_status: 'success',
        records_processed: rows.length,
      },
      { transaction }
    );

    await transaction.commit();
    res.json({
      success: true,
      message: `Consolidated data uploaded successfully - ${rows.length.toLocaleString()} records`,
      data: { records_processed: rows.length },
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

export const deleteConsolidated = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const academicYearId = Number(req.params.academic_year_id);
    if (!academicYearId || Number.isNaN(academicYearId)) {
      return res.status(400).json({ error: 'Valid academic_year_id is required' });
    }
    const deleted = await ConsolidatedData.destroy({ where: { academic_year_id: academicYearId } });
    res.json({
      success: true,
      message: `Deleted ${deleted} consolidated record(s) for academic year ID ${academicYearId}`,
      deleted,
    });
  } catch (error) {
    next(error);
  }
};

export const getUploadHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { academic_year_id, form_type, page = 1, limit = 20 } = req.query;
    const where: Record<string, any> = {};
    if (academic_year_id) where.academic_year_id = academic_year_id;
    if (form_type) where.form_type = form_type;

    const offset = (Number(page) - 1) * Number(limit);
    const { rows, count } = await UploadLog.findAndCountAll({
      where,
      include: [
        { association: 'institution', attributes: ['id', 'institution_name'] },
        { association: 'academicYear', attributes: ['id', 'year_label'] },
      ],
      order: [['uploaded_at', 'DESC']],
      limit: Number(limit),
      offset,
    });

    res.json({ success: true, data: rows, total: count, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
};
