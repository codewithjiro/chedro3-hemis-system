import * as XLSX from 'xlsx';
import { ProgramData } from '../../types';

/**
 * Form B/C Excel file has 8 tabs:
 *   1. B-C Doc (Doctoral)
 *   2. B-C Masters
 *   3. B-C Post-Baccalaureate
 *   4. B-C Baccalaureate
 *   5. B-C Pre-Baccalaureate / Sub-Professional
 *   6. B-C VocTech
 *   7. B-C Basic (K-12, typically ignored by CHED)
 *   8. Reference / Legend (skip)
 *
 * Each program tab has this column layout (0-indexed):
 *   0: Main Program/Course name
 *   1: Program Code (6-digit)
 *   2: Major name
 *   3: Major Code
 *   4: With Thesis (1=Yes, 2=No)
 *   5: Program Status (CO/PO/DO/NO/NA)
 *   6: Year Implemented (if PO/DO)
 *   7: Authority Category (GP/GR/BR)
 *   8: Authority Serial
 *   9: Authority Year
 *   10: Remarks
 *   11: Program Mode Code (SE/TR/SD/TD/DE/OT)
 *   12: Program Mode Other (if OT)
 *   13: Normal Length (years)
 *   14: Program Credit (units)
 *   15: Tuition per Unit (pesos)
 *   16: Program Fee (pesos)
 *   17-18: New Students (Freshmen) M/F
 *   19-20: 1st Year (Old) M/F
 *   21-22: 2nd Year M/F
 *   23-24: 3rd Year M/F
 *   25-26: 4th Year M/F
 *   27-28: 5th Year M/F
 *   29-30: 6th Year M/F
 *   31-32: 7th Year M/F
 *   33-34: Sub-Total M/F
 *   35: TOTAL enrollment
 *   36-37: Graduates M/F
 *   38: Graduates TOTAL
 *
 * Data rows start after "START BELOW THIS ROW"
 */

const LEVEL_KEYWORDS: [string, string[]][] = [
  ['Post-Baccalaureate', ['post-bacc', 'post baccalaureate', 'post-baccalaureate']],
  ['Pre-Baccalaureate', ['pre-bacc', 'pre baccalaureate', 'pre-baccalaureate', 'sub-professional', 'sub professional']],
  ['Doctoral', ['doc', 'doctoral', 'phd']],
  ['Masters', ['master']],
  ['Baccalaureate', ['baccalaureate', 'bachelor', ' bacc']],
  ['VocTech', ['voctech', 'voc-tech', 'voc tech']],
  ['Basic', ['basic']],
];

const SKIP_TABS = ['reference', 'legend', 'nonsuc', 'ref', 'code'];

function detectLevel(sheetName: string): string | null {
  const lower = sheetName.toLowerCase().trim();

  // Skip reference/legend tabs
  for (const skip of SKIP_TABS) {
    if (lower.includes(skip)) return null;
  }

  for (const [level, keywords] of LEVEL_KEYWORDS) {
    for (const kw of keywords) {
      if (lower.includes(kw)) return level;
    }
  }
  return null;
}

function findDataStartRow(worksheet: XLSX.WorkSheet, maxScan: number): number {
  for (let row = 0; row <= maxScan; row++) {
    for (let col = 0; col <= 5; col++) {
      const cell = worksheet[XLSX.utils.encode_cell({ r: row, c: col })];
      if (cell?.v && String(cell.v).toLowerCase().includes('start below')) {
        return row + 1;
      }
    }
  }
  // Fallback: look for "NO ABBREVIATION" row
  for (let row = 0; row <= maxScan; row++) {
    const cell = worksheet[XLSX.utils.encode_cell({ r: row, c: 0 })];
    if (cell?.v && String(cell.v).toLowerCase().includes('no abbreviation')) {
      return row + 1;
    }
  }
  return 5; // safe default
}

function parseSheet(worksheet: XLSX.WorkSheet, level: string): ProgramData[] {
  if (!worksheet['!ref']) return [];

  const range = XLSX.utils.decode_range(worksheet['!ref']);
  const startRow = findDataStartRow(worksheet, Math.min(range.e.r, 15));
  const programs: ProgramData[] = [];

  const getVal = (row: number, col: number) => {
    const cell = worksheet[XLSX.utils.encode_cell({ r: row, c: col })];
    return cell?.v !== undefined ? cell.v : null;
  };

  const getNum = (row: number, col: number): number => {
    const v = getVal(row, col);
    if (v === null || v === '' || v === undefined) return 0;
    const n = Number(String(v).replace(/,/g, ''));
    return isNaN(n) ? 0 : n;
  };

  const getStr = (row: number, col: number): string => {
    const v = getVal(row, col);
    return v !== null && v !== undefined ? String(v).trim() : '';
  };

  for (let row = startRow; row <= range.e.r; row++) {
    const programName = getStr(row, 0);
    if (!programName) continue;

    const program: Record<string, any> = {
      program_level: level,
      program_name: programName,
      program_code: getStr(row, 1),
      major_name: getStr(row, 2),
      major_code: getStr(row, 3),
      with_thesis: getStr(row, 4),
      program_status: getStr(row, 5),
      status_year_implemented: getNum(row, 6) || null,
      authority_category: getStr(row, 7),
      authority_serial: getStr(row, 8),
      authority_year: getNum(row, 9) || null,
      remarks: getStr(row, 10),
      program_mode: getStr(row, 11),
      program_mode_other: getStr(row, 12),
      normal_length: getNum(row, 13) || null,
      program_credit: getNum(row, 14) || null,
      tuition_per_unit: getNum(row, 15) || null,
      program_fee: getNum(row, 16) || null,
    };

    const enrollment: Record<string, any> = {
      new_students_male: getNum(row, 17),
      new_students_female: getNum(row, 18),
      first_year_old_male: getNum(row, 19),
      first_year_old_female: getNum(row, 20),
      second_year_male: getNum(row, 21),
      second_year_female: getNum(row, 22),
      third_year_male: getNum(row, 23),
      third_year_female: getNum(row, 24),
      fourth_year_male: getNum(row, 25),
      fourth_year_female: getNum(row, 26),
      fifth_year_male: getNum(row, 27),
      fifth_year_female: getNum(row, 28),
      sixth_year_male: getNum(row, 29),
      sixth_year_female: getNum(row, 30),
      seventh_year_male: getNum(row, 31),
      seventh_year_female: getNum(row, 32),
      subtotal_male: getNum(row, 33),
      subtotal_female: getNum(row, 34),
      total: getNum(row, 35),
    };

    const graduate: Record<string, any> = {
      male: getNum(row, 36),
      female: getNum(row, 37),
      total: getNum(row, 38),
    };

    programs.push({ program, enrollment, graduate });
  }

  return programs;
}

/**
 * Parse all tabs in a Form B/C Excel file.
 * Automatically detects program levels from sheet names and skips reference tabs.
 */
export const parseFormBCAllTabs = (buffer: Buffer): { programs: ProgramData[]; tabsParsed: string[] } => {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const allPrograms: ProgramData[] = [];
  const tabsParsed: string[] = [];

  for (const sheetName of workbook.SheetNames) {
    const level = detectLevel(sheetName);
    if (!level) continue;

    const worksheet = workbook.Sheets[sheetName];
    const programs = parseSheet(worksheet, level);
    if (programs.length > 0) {
      allPrograms.push(...programs);
      tabsParsed.push(`${level} (${programs.length})`);
    }
  }

  return { programs: allPrograms, tabsParsed };
};
