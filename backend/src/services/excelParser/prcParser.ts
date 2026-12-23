import * as XLSX from 'xlsx';
import { AppError } from '../../middleware/errorHandler';
import { PRCGraduateData } from '../../types';

/**
 * PRC List Excel file has 1 data tab:
 *   "PRC: LIST OF GRADUATES BY INSTITUTION, PROGRAM AND SEX"
 *
 * Column layout (0-indexed):
 *   0: Student ID
 *   1: Date of Birth (mm/dd/yyyy)
 *   2: Last Name
 *   3: First Name
 *   4: Middle Name
 *   5: Sex (M/F)
 *   6: Date Graduated (mm/dd/yyyy)
 *   7: Program Name
 *   8: Program Major
 *   9: Program Authority to Operate/Graduate (e.g. "Government Recognition No. 016")
 *   10: Authority Number
 *   11: Year Granted
 *
 * Data starts after "START BELOW THIS ROW"
 */

function parseExcelDate(value: unknown, address: string, label: string, date1904: boolean): string | null {
  const text = String(value ?? '').trim();
  if (!text || /^(?:n\/?a|not applicable|[-–—])$/i.test(text)) return null;

  let isoDate = text;
  if (typeof value === 'number') {
    const date = XLSX.SSF.parse_date_code(value, { date1904 });
    isoDate = date
      ? `${String(date.y).padStart(4, '0')}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`
      : '';
  } else {
    const slashDate = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slashDate) {
      const [, first, second, year] = slashDate;
      // The template uses month-first dates. Day-first text is unambiguous when the first number exceeds 12.
      const [month, day] = Number(first) > 12 ? [second, first] : [first, second];
      isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      const date = new Date(text);
      isoDate = Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
    }
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate) && !isoDate.startsWith('0000-')) {
    const date = new Date(isoDate);
    if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === isoDate) return isoDate;
  }
  throw new AppError(`PRC Graduate List: ${label} in cell ${address} is invalid. Use MM/DD/YYYY or an Excel date.`, 400);
}

export const parsePRC = (buffer: Buffer): PRCGraduateData[] => {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet || !worksheet['!ref']) {
    return [];
  }

  const date1904 = workbook.Workbook?.WBProps?.date1904 === true;
  const range = XLSX.utils.decode_range(worksheet['!ref']);
  const graduates: PRCGraduateData[] = [];

  // Find "START BELOW THIS ROW"
  let startRow = 4;
  for (let row = 0; row <= Math.min(range.e.r, 15); row++) {
    for (let col = 0; col <= 3; col++) {
      const cell = worksheet[XLSX.utils.encode_cell({ r: row, c: col })];
      if (cell?.v && String(cell.v).toLowerCase().includes('start below')) {
        startRow = row + 1;
        break;
      }
    }
  }

  const getStr = (row: number, col: number): string => {
    const cell = worksheet[XLSX.utils.encode_cell({ r: row, c: col })];
    return cell?.v !== undefined && cell?.v !== null ? String(cell.v).trim() : '';
  };

  const getDate = (row: number, col: number, label: string) => {
    const address = XLSX.utils.encode_cell({ r: row, c: col });
    return parseExcelDate(worksheet[address]?.v, address, label, date1904);
  };

  for (let row = startRow; row <= range.e.r; row++) {
    const lastName = getStr(row, 2);
    const firstName = getStr(row, 3);
    if (!lastName && !firstName) continue;

    // Authority can be in col 9 (combined string) or split between cols 9-10
    const authorityCol9 = getStr(row, 9);
    const authorityCol10 = getStr(row, 10);

    // Year granted could be in col 10 (if authority is all in col 9) or col 11
    let yearGranted: number | null = null;
    const col11 = getStr(row, 11);
    const col10Num = parseInt(authorityCol10);

    if (col11) {
      yearGranted = parseInt(col11) || null;
    } else if (!isNaN(col10Num) && col10Num > 1900 && col10Num < 2100) {
      // col10 looks like a year, authority is fully in col9
      yearGranted = col10Num;
    }

    graduates.push({
      student_id: getStr(row, 0),
      date_of_birth: getDate(row, 1, 'Date of Birth'),
      last_name: lastName,
      first_name: firstName,
      middle_name: getStr(row, 4),
      sex: getStr(row, 5),
      date_graduated: getDate(row, 6, 'Date Graduated'),
      program_name: getStr(row, 7),
      program_major: getStr(row, 8),
      program_authority: authorityCol9,
      authority_number: (!isNaN(col10Num) && col10Num > 1900) ? '' : authorityCol10,
      year_granted: yearGranted,
    });
  }

  return graduates;
};
