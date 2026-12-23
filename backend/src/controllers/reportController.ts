import { Request, Response, NextFunction } from 'express';
import * as XLSX from 'xlsx-js-style';
import { getConsolidatedData, getDashboardStats, getFilterOptions } from '../services/consolidationService';
import type { ConsolidatedRow } from '../services/consolidationService';
import { UploadLog, PRCGraduate } from '../models';
import { Op } from 'sequelize';

const ENROLL_COLS = [
  { label: 'New Students', mKey: 'new_students_male' as const, fKey: 'new_students_female' as const },
  { label: '1st Year', mKey: 'first_year_old_male' as const, fKey: 'first_year_old_female' as const },
  { label: '2nd Year', mKey: 'second_year_male' as const, fKey: 'second_year_female' as const },
  { label: '3rd Year', mKey: 'third_year_male' as const, fKey: 'third_year_female' as const },
  { label: '4th Year', mKey: 'fourth_year_male' as const, fKey: 'fourth_year_female' as const },
  { label: '5th Year', mKey: 'fifth_year_male' as const, fKey: 'fifth_year_female' as const },
];

const HEADER_STYLE = {
  font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
  fill: { fgColor: { rgb: '2563EB' } },
  alignment: { horizontal: 'center' as const, vertical: 'center' as const, wrapText: true },
};
const SUBHEADER_STYLE = {
  font: { bold: true, color: { rgb: 'E0E7FF' }, sz: 10 },
  fill: { fgColor: { rgb: '1E40AF' } },
  alignment: { horizontal: 'center' as const, vertical: 'center' as const },
};
const TOTAL_STYLE = {
  font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
  fill: { fgColor: { rgb: '1D4ED8' } },
  alignment: { horizontal: 'center' as const, vertical: 'center' as const },
};

function toArray(val: any): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(String).filter(Boolean);
  return String(val).split(',').map((s) => s.trim()).filter(Boolean);
}

export const dashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { academic_year_id } = req.query;
    const stats = await getDashboardStats(academic_year_id ? Number(academic_year_id) : undefined);

    const recentUploads = await UploadLog.findAll({
      include: [
        { association: 'institution', attributes: ['id', 'institution_name'] },
        { association: 'academicYear', attributes: ['id', 'year_label'] },
      ],
      order: [['uploaded_at', 'DESC']],
      limit: 10,
    });

    res.json({ success: true, data: { ...stats, recent_uploads: recentUploads } });
  } catch (error) {
    next(error);
  }
};

export const getConsolidatedReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { academic_year_id } = req.query;
    if (!academic_year_id) return res.status(400).json({ error: 'Academic year is required' });

    const data = await getConsolidatedData(Number(academic_year_id), {
      institutionType: req.query.institution_type as string,
      provinces: toArray(req.query.provinces),
      municipalities: toArray(req.query.municipalities),
      programLevels: toArray(req.query.program_levels),
      programNames: toArray(req.query.program_names),
      institutionId: req.query.institution_id ? Number(req.query.institution_id) : undefined,
      institutionNames: toArray(req.query.institution_names),
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

function sumField(data: ConsolidatedRow[], field: keyof ConsolidatedRow): number {
  return data.reduce((s, r) => s + (Number(r[field]) || 0), 0);
}

export const exportConsolidatedReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { academic_year_id } = req.query;
    if (!academic_year_id) return res.status(400).json({ error: 'Academic year is required' });

    const data = await getConsolidatedData(Number(academic_year_id), {
      institutionType: req.query.institution_type as string,
      provinces: toArray(req.query.provinces),
      municipalities: toArray(req.query.municipalities),
      programLevels: toArray(req.query.program_levels),
      programNames: toArray(req.query.program_names),
      institutionNames: toArray(req.query.institution_names),
    });

    const aoa: (string | number)[][] = [];
    const colCount = 7 + ENROLL_COLS.length * 2 + 2 + 1 + 2 + 1;

    // Title row
    aoa.push(['HEMIS Consolidated Data', ...Array(colCount - 1).fill('')]);

    // Row 1: Main headers (each enrollment/graduate pair: label in first cell)
    const row1: (string | number)[] = [
      'Institution', 'City', 'Province', 'Faculty', 'Degree Type', 'Program', 'Major',
      ...ENROLL_COLS.flatMap((c) => [c.label, '']),
      'Sub-Total', '', 'Total', 'Graduates', '', 'Total',
    ];
    aoa.push(row1);

    // Row 2: M/F sub-headers
    const row2: (string | number)[] = ['', '', '', '', '', '', ''];
    for (let i = 0; i < ENROLL_COLS.length; i++) row2.push('M', 'F');
    row2.push('M', 'F', '', 'M', 'F', '');
    aoa.push(row2);

    // Data rows
    for (const r of data) {
      aoa.push([
        r.institution_name || '-', r.municipality_city || '-', r.province || '-',
        r.faculty_count ?? '-', r.degree_type || '-', r.program_name || '-', r.major_name || '-',
        ...ENROLL_COLS.flatMap((c) => [Number(r[c.mKey]) || 0, Number(r[c.fKey]) || 0]),
        r.subtotal_male || 0, r.subtotal_female || 0, r.total_enrollment || 0,
        r.graduates_male || 0, r.graduates_female || 0, r.total_graduates || 0,
      ]);
    }

    // Totals row
    if (data.length > 0) {
      aoa.push([
        'TOTAL', '', '', '', '', '', '',
        ...ENROLL_COLS.flatMap((c) => [sumField(data, c.mKey), sumField(data, c.fKey)]),
        sumField(data, 'subtotal_male'), sumField(data, 'subtotal_female'), sumField(data, 'total_enrollment'),
        sumField(data, 'graduates_male'), sumField(data, 'graduates_female'), sumField(data, 'total_graduates'),
      ]);
    }

    const worksheet = XLSX.utils.aoa_to_sheet(aoa);

    // Title style (row 0)
    const titleRef = XLSX.utils.encode_cell({ r: 0, c: 0 });
    (worksheet[titleRef] as any).s = {
      font: { bold: true, sz: 14, color: { rgb: '1E3A8A' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    };

    // Apply header styles (row 1) - blue bg, white bold text
    for (let c = 0; c < colCount; c++) {
      const ref = XLSX.utils.encode_cell({ r: 1, c });
      if (!worksheet[ref]) worksheet[ref] = { t: 's', v: '' };
      (worksheet[ref] as any).s = {
        ...HEADER_STYLE,
        alignment: c < 7 ? { horizontal: 'left', vertical: 'center', wrapText: true } : HEADER_STYLE.alignment,
      };
    }

    // Apply sub-header styles (row 2) - darker blue
    for (let c = 0; c < colCount; c++) {
      const ref = XLSX.utils.encode_cell({ r: 2, c });
      if (!worksheet[ref]) worksheet[ref] = { t: 's', v: '' };
      (worksheet[ref] as any).s = { ...SUBHEADER_STYLE };
    }

    // Freeze header rows (title + 2 header rows)
    worksheet['!freeze'] = { xSplit: 0, ySplit: 3, topLeftCell: 'A4' };

    // Apply totals row style
    if (data.length > 0) {
      const totalRow = aoa.length - 1;
      for (let c = 0; c < colCount; c++) {
        const ref = XLSX.utils.encode_cell({ r: totalRow, c });
        if (worksheet[ref]) (worksheet[ref] as any).s = { ...TOTAL_STYLE };
      }
    }

    // Column widths
    worksheet['!cols'] = [
      { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 8 }, { wch: 10 }, { wch: 30 }, { wch: 20 },
      ...Array(ENROLL_COLS.length * 2).fill({ wch: 8 }),
      { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Consolidated Data');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', `attachment; filename=HEMIS_Consolidated_AY${academic_year_id}.xlsx`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

export const getReportFilterOptions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { academic_year_id } = req.query;
    if (!academic_year_id) return res.status(400).json({ error: 'Academic year is required' });

    const options = await getFilterOptions(Number(academic_year_id));
    res.json({ success: true, data: options });
  } catch (error) {
    next(error);
  }
};

export const getPRCGraduates = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, search, academic_year_id, institution_id } = req.query;
    const where: Record<string, any> = {};

    if (academic_year_id) where.academic_year_id = academic_year_id;
    if (institution_id) where.institution_id = institution_id;
    if (search) {
      where[Op.or as any] = [
        { last_name: { [Op.like]: `%${search}%` } },
        { first_name: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (Number(page) - 1) * Number(limit);
    const { rows, count } = await PRCGraduate.findAndCountAll({
      where,
      include: [
        { association: 'institution', attributes: ['id', 'institution_name', 'municipality_city', 'province'] },
        { association: 'academicYear', attributes: ['id', 'year_label'] },
      ],
      order: [['last_name', 'ASC'], ['first_name', 'ASC']],
      limit: Number(limit),
      offset,
    });

    res.json({ success: true, data: rows, total: count, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
};
