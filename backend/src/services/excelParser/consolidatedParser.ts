import * as XLSX from 'xlsx';
import type { ConsolidatedRow } from '../consolidationService';

/** Default column indices matching our export: Institution, City, Province, Faculty, Degree Type, Program, Major, then enrollment */
const DEFAULT_COL: Record<string, number> = {
  institution_name: 0,
  municipality_city: 1,
  province: 2,
  faculty_count: 3,
  degree_type: 4,
  program_name: 5,
  major_name: 6,
  new_students_male: 7,
  new_students_female: 8,
  first_year_old_male: 9,
  first_year_old_female: 10,
  second_year_male: 11,
  second_year_female: 12,
  third_year_male: 13,
  third_year_female: 14,
  fourth_year_male: 15,
  fourth_year_female: 16,
  fifth_year_male: 17,
  fifth_year_female: 18,
  subtotal_male: 19,
  subtotal_female: 20,
  total_enrollment: 21,
  graduates_male: 22,
  graduates_female: 23,
  total_graduates: 24,
};

const ENROLLMENT_START_INDEX = 7; // columns 0-6 are identifiers in both layouts
const ENROLLMENT_ORDER = [
  'new_students_male', 'new_students_female',
  'first_year_old_male', 'first_year_old_female',
  'second_year_male', 'second_year_female',
  'third_year_male', 'third_year_female',
  'fourth_year_male', 'fourth_year_female',
  'fifth_year_male', 'fifth_year_female',
  'subtotal_male', 'subtotal_female',
  'total_enrollment',
  'graduates_male', 'graduates_female',
  'total_graduates',
] as const;

function getCell(ws: XLSX.WorkSheet, row: number, col: number): string | number {
  const ref = XLSX.utils.encode_cell({ r: row, c: col });
  const cell = ws[ref];
  if (!cell) return '';
  const v = cell.v;
  if (v === undefined || v === null) return '';
  return typeof v === 'number' ? v : String(v).trim();
}

function num(val: string | number): number {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  const n = parseInt(String(val).replace(/,/g, ''), 10);
  return Number.isNaN(n) ? 0 : n;
}

function str(val: string | number): string {
  const s = String(val ?? '').trim();
  return s === '-' || s === '' ? '' : s;
}

/** Normalize header cell for matching (lowercase, no extra spaces) */
function norm(s: string): string {
  return String(s).toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Detect header row and build column index map. Supports:
 * - Our export: Institution, City, Province, Faculty, Degree Type, Program, Major
 * - Alternate: Region, Province, City, INSTITUTION NAME, PROGRAM NAME, DEGREE TYPE, STATUS
 */
function detectHeaderRow(ws: XLSX.WorkSheet, maxRow: number): { headerRow: number; colMap: Record<string, number> } | null {
  const headerMatches: Record<string, string[]> = {
    institution_name: ['institution', 'institution name'],
    municipality_city: ['city', 'municipality', 'municipality/city'],
    province: ['province'],
    faculty_count: ['faculty'],
    degree_type: ['degree type', 'degree'],
    program_name: ['program', 'program name'],
    major_name: ['major', 'status'],
  };

  for (let r = 0; r <= Math.min(4, maxRow); r++) {
    const colMap: Record<string, number> = {};
    let matchCount = 0;
    const maxCol = Math.min(30, (ws['!ref'] ? XLSX.utils.decode_range(ws['!ref']).e.c : 30));

    for (let c = 0; c <= maxCol; c++) {
      const cellVal = norm(String(getCell(ws, r, c)));
      if (!cellVal) continue;

      for (const [key, patterns] of Object.entries(headerMatches)) {
        if (colMap[key] !== undefined) continue;
        for (const p of patterns) {
          if (cellVal.includes(p) || p.includes(cellVal)) {
            colMap[key] = c;
            matchCount++;
            break;
          }
        }
      }
    }

    // Need at least institution + one of (city, province, program) to consider this the header row
    if (colMap.institution_name !== undefined && (colMap.municipality_city !== undefined || colMap.province !== undefined || colMap.program_name !== undefined)) {
      return { headerRow: r, colMap };
    }
  }
  return null;
}

/** Check if row looks like M/F sub-header (many M or F cells) */
function isMFRow(ws: XLSX.WorkSheet, row: number, maxCol: number): boolean {
  let mfCount = 0;
  for (let c = ENROLLMENT_START_INDEX; c <= Math.min(maxCol, ENROLLMENT_START_INDEX + 20); c++) {
    const v = norm(String(getCell(ws, row, c)));
    if (v === 'm' || v === 'f' || v === 'male' || v === 'female') mfCount++;
  }
  return mfCount >= 4;
}

/** Build per-column label from multiple header rows (for merged/multi-level headers) */
function getColumnLabels(ws: XLSX.WorkSheet, rows: number[], maxCol: number): string[] {
  const labels: string[] = [];
  for (let c = 0; c <= maxCol; c++) {
    const parts: string[] = [];
    for (const r of rows) {
      const v = norm(String(getCell(ws, r, c)));
      if (v && !parts.includes(v)) parts.push(v);
    }
    labels[c] = parts.join(' ');
  }
  return labels;
}

/** Detect 2024-2025 format: Region, Province, City/Municipality, Institution, Program, Major, Program Offering, Faculty, A.Y., S.Y., then ENROLLMENT (1st Sem, 2nd Sem, Mid-Year, TOTAL ENROLLEES), GRADUATES, FACULTY counts */
function detectFormat2025(
  ws: XLSX.WorkSheet,
  maxRow: number,
  maxCol: number
): { dataStartRow: number; colMap: Record<string, number> } | null {
  const headerRows = [0, 1, 2].filter((r) => r <= maxRow);
  const labels = getColumnLabels(ws, headerRows, Math.min(maxCol, 80));
  const colMap: Record<string, number> = {};

  for (let c = 0; c < labels.length; c++) {
    const L = labels[c];
    if (!L) continue;
    if (!colMap.institution_name && /institution\s*name|^institution$/i.test(L)) colMap.institution_name = c;
    if (!colMap.province && /^province$/i.test(L)) colMap.province = c;
    if (!colMap.municipality_city && /city|municipality/i.test(L) && !/institution/i.test(L)) colMap.municipality_city = c;
    if (!colMap.program_name && /^program$/i.test(L) && !/offering/i.test(L)) colMap.program_name = c;
    if (!colMap.major_name && /^major$/i.test(L)) colMap.major_name = c;
    if (!colMap.degree_type && /degree|program\s*offering|offering/i.test(L)) colMap.degree_type = c;
    if (!colMap.faculty_count && /^faculty$/i.test(L) && !/male|female|total|enroll|graduate/i.test(L)) colMap.faculty_count = c;
    if (!colMap.total_enrollment && /total\s*enrollee|total\s*enrollment/i.test(L) && /\btotal\b/i.test(L)) colMap.total_enrollment = c;
    if (!colMap.graduates_male && /total\s*graduate/i.test(L) && /male|^\s*m\s*$/i.test(L)) colMap.graduates_male = c;
    if (!colMap.graduates_female && /total\s*graduate/i.test(L) && /female|^\s*f\s*$/i.test(L)) colMap.graduates_female = c;
    if (!colMap.total_graduates && /total\s*graduate/i.test(L) && /\btotal\b/i.test(L)) colMap.total_graduates = c;
    if (!colMap.faculty_total_col && /faculty/i.test(L) && /\btotal\b/i.test(L)) colMap.faculty_total_col = c;
    if (!colMap.faculty_male_col && /faculty/i.test(L) && /male|^\s*m\s*$/i.test(L)) colMap.faculty_male_col = c;
    if (!colMap.faculty_female_col && /faculty/i.test(L) && /female|^\s*f\s*$/i.test(L)) colMap.faculty_female_col = c;
  }

  const hasEnrollment = colMap.total_enrollment !== undefined;
  const hasGraduates = (colMap.graduates_male !== undefined || colMap.graduates_female !== undefined || colMap.total_graduates !== undefined);
  const hasInstitution = colMap.institution_name !== undefined;
  const hasProgram = colMap.program_name !== undefined;
  if (!hasEnrollment || !hasGraduates || !hasInstitution || !hasProgram) return null;

  const lastHeaderRow = Math.max(...headerRows);
  let dataStartRow = lastHeaderRow + 1;
  if (isMFRow(ws, dataStartRow, maxCol)) dataStartRow += 1;

  if (colMap.faculty_count === undefined && colMap.faculty_total_col !== undefined) colMap.faculty_count = colMap.faculty_total_col;
  return { dataStartRow, colMap };
}

/** Whether colMap is from 2024-2025 format (semester/enrollees style) */
function isFormat2025(colMap: Record<string, number>): boolean {
  return colMap.total_enrollment !== undefined && (colMap.graduates_male !== undefined || colMap.total_graduates !== undefined);
}

/**
 * Parse pre-consolidated Excel. Supports:
 * 1) 2024-2025 format: Region, Province, City/Municipality, Institution, Program, Major, Program Offering, Faculty, then ENROLLMENT (1st Sem, 2nd Sem, Mid-Year, TOTAL ENROLLEES), GRADUATES, FACULTY counts.
 * 2) Our export: Row 0 = title, Row 1 = main headers, Row 2 = M/F, Row 3+ = data.
 * 3) Alternate (e.g. older CHED): Row 2 = Region, Province, City, INSTITUTION NAME, PROGRAM NAME, DEGREE TYPE, STATUS, ... Row 3 = M/F, Row 4+ = data.
 */
export function parseConsolidatedExcel(buffer: Buffer): ConsolidatedRow[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const ws = workbook.Sheets[sheetName];
  if (!ws || !ws['!ref']) return [];

  const range = XLSX.utils.decode_range(ws['!ref']);
  const rows: ConsolidatedRow[] = [];
  const maxCol = range.e.c;

  // Try 2024-2025 format first (TOTAL ENROLLEES, TOTAL GRADUATES, FACULTY counts)
  const format2025 = detectFormat2025(ws, range.e.r, maxCol);
  let dataStartRow: number;
  let colMap: Record<string, number>;

  if (format2025) {
    dataStartRow = format2025.dataStartRow;
    colMap = { ...format2025.colMap };
  } else {
    const detected = detectHeaderRow(ws, range.e.r);
    if (detected) {
      dataStartRow = detected.headerRow + 1;
      if (isMFRow(ws, dataStartRow, maxCol)) dataStartRow += 1;
      colMap = { ...DEFAULT_COL, ...detected.colMap };
      for (let i = 0; i < ENROLLMENT_ORDER.length; i++) {
        colMap[ENROLLMENT_ORDER[i]] = ENROLLMENT_START_INDEX + i;
      }
    } else {
      dataStartRow = 3;
      colMap = { ...DEFAULT_COL };
    }
  }

  const use2025 = isFormat2025(colMap);

  for (let r = dataStartRow; r <= range.e.r; r++) {
    const instCol = colMap.institution_name ?? 0;
    const firstCell = getCell(ws, r, instCol);
    const firstCellAlt = getCell(ws, r, 0);
    if (String(firstCell).toUpperCase() === 'TOTAL' || String(firstCellAlt).toUpperCase() === 'TOTAL') break;

    const institution_name = str(getCell(ws, r, colMap.institution_name ?? 0));
    const program_name = str(getCell(ws, r, colMap.program_name ?? 5));
    if (!institution_name && !program_name) continue;

    const municipality_city = str(getCell(ws, r, colMap.municipality_city ?? 1)) || '-';
    const province = str(getCell(ws, r, colMap.province ?? 2)) || '-';
    let faculty_count = 0;
    if (colMap.faculty_count !== undefined) {
      faculty_count = num(getCell(ws, r, colMap.faculty_count));
    } else if (colMap.faculty_total_col !== undefined) {
      faculty_count = num(getCell(ws, r, colMap.faculty_total_col));
    } else if (colMap.faculty_male_col !== undefined || colMap.faculty_female_col !== undefined) {
      faculty_count = num(getCell(ws, r, colMap.faculty_male_col ?? -1)) + num(getCell(ws, r, colMap.faculty_female_col ?? -1));
    }
    const degree_type = str(getCell(ws, r, colMap.degree_type ?? 4)) || '-';
    const major_name = str(getCell(ws, r, colMap.major_name ?? 6)) || '-';

    if (use2025) {
      const total_enrollment = colMap.total_enrollment !== undefined ? num(getCell(ws, r, colMap.total_enrollment)) : 0;
      const graduates_male = colMap.graduates_male !== undefined ? num(getCell(ws, r, colMap.graduates_male)) : 0;
      const graduates_female = colMap.graduates_female !== undefined ? num(getCell(ws, r, colMap.graduates_female)) : 0;
      const total_graduates = colMap.total_graduates !== undefined ? num(getCell(ws, r, colMap.total_graduates)) : graduates_male + graduates_female;
      rows.push({
        hei_type: '',
        uii: '',
        institution_name: institution_name || '-',
        street: '',
        municipality_city,
        province,
        faculty_count,
        degree_type,
        program_name: program_name || '-',
        program_code: '',
        major_name,
        major_code: '',
        new_students_male: 0,
        new_students_female: 0,
        first_year_old_male: 0,
        first_year_old_female: 0,
        second_year_male: 0,
        second_year_female: 0,
        third_year_male: 0,
        third_year_female: 0,
        fourth_year_male: 0,
        fourth_year_female: 0,
        fifth_year_male: 0,
        fifth_year_female: 0,
        sixth_year_male: 0,
        sixth_year_female: 0,
        seventh_year_male: 0,
        seventh_year_female: 0,
        subtotal_male: 0,
        subtotal_female: 0,
        total_enrollment,
        graduates_male,
        graduates_female,
        total_graduates,
      });
    } else {
      rows.push({
        hei_type: '',
        uii: '',
        institution_name: institution_name || '-',
        street: '',
        municipality_city,
        province,
        faculty_count,
        degree_type,
        program_name: program_name || '-',
        program_code: '',
        major_name,
        major_code: '',
        new_students_male: num(getCell(ws, r, colMap.new_students_male ?? 7)),
        new_students_female: num(getCell(ws, r, colMap.new_students_female ?? 8)),
        first_year_old_male: num(getCell(ws, r, colMap.first_year_old_male ?? 9)),
        first_year_old_female: num(getCell(ws, r, colMap.first_year_old_female ?? 10)),
        second_year_male: num(getCell(ws, r, colMap.second_year_male ?? 11)),
        second_year_female: num(getCell(ws, r, colMap.second_year_female ?? 12)),
        third_year_male: num(getCell(ws, r, colMap.third_year_male ?? 13)),
        third_year_female: num(getCell(ws, r, colMap.third_year_female ?? 14)),
        fourth_year_male: num(getCell(ws, r, colMap.fourth_year_male ?? 15)),
        fourth_year_female: num(getCell(ws, r, colMap.fourth_year_female ?? 16)),
        fifth_year_male: num(getCell(ws, r, colMap.fifth_year_male ?? 17)),
        fifth_year_female: num(getCell(ws, r, colMap.fifth_year_female ?? 18)),
        sixth_year_male: 0,
        sixth_year_female: 0,
        seventh_year_male: 0,
        seventh_year_female: 0,
        subtotal_male: num(getCell(ws, r, colMap.subtotal_male ?? 19)),
        subtotal_female: num(getCell(ws, r, colMap.subtotal_female ?? 20)),
        total_enrollment: num(getCell(ws, r, colMap.total_enrollment ?? 21)),
        graduates_male: num(getCell(ws, r, colMap.graduates_male ?? 22)),
        graduates_female: num(getCell(ws, r, colMap.graduates_female ?? 23)),
        total_graduates: num(getCell(ws, r, colMap.total_graduates ?? 24)),
      });
    }
  }

  return rows;
}
