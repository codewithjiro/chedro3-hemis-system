import * as XLSX from 'xlsx';
import { FacultyData } from '../../types';

/**
 * Form E5 Excel file has 2 tabs:
 *   Tab 1: Faculty data (CHED FORM E5 - FACULTY OR TEACHING STAFF...)
 *   Tab 2: Reference codes (skip)
 *
 * Column layout (0-indexed):
 *   0: Name of Faculty (LN, FN MI)
 *   1: Full-Time/Part-Time (code 1-9)
 *   2: Gender (1=Male, 2=Female)
 *   3: Primary Teaching Discipline (6-digit code)
 *   4: Highest Degree Attained (3-digit code 000-903)
 *   5: Bachelors Discipline - Program Name
 *   6: Bachelors Discipline - Code (6-digit)
 *   7: Masters Discipline - Program Name
 *   8: Masters Discipline - Code (6-digit)
 *   9: Doctorate Discipline - Program Name
 *   10: Doctorate Discipline - Code (6-digit)
 *   11: Professional License (code 1-99)
 *   12: Tenure (code 1-4)
 *   13: Faculty Rank (code 09-90)
 *   14: Teaching Load (code 00-90)
 *   15: Subjects Taught (text)
 *   16: Annual Salary (code 1-9)
 *
 * Data starts after "PLEASE START BELOW" row
 */

export const parseFormE5 = (buffer: Buffer): FacultyData[] => {
  const workbook = XLSX.read(buffer, { type: 'buffer' });

  // Find the data sheet (skip reference tabs)
  let worksheet: XLSX.WorkSheet | null = null;
  for (const name of workbook.SheetNames) {
    const lower = name.toLowerCase();
    if (lower.includes('reference') || lower.includes('legend') || lower.includes('code')) continue;
    worksheet = workbook.Sheets[name];
    break;
  }
  if (!worksheet) worksheet = workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet || !worksheet['!ref']) {
    throw new Error('Empty worksheet in Form E5');
  }

  const range = XLSX.utils.decode_range(worksheet['!ref']);
  const faculty: FacultyData[] = [];

  // Find "PLEASE START BELOW" or "START BELOW" row
  let startRow = 5;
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
    const cell = worksheet![XLSX.utils.encode_cell({ r: row, c: col })];
    return cell?.v !== undefined && cell?.v !== null ? String(cell.v).trim() : '';
  };

  for (let row = startRow; row <= range.e.r; row++) {
    const fullName = getStr(row, 0);
    if (!fullName) continue;
    // Skip if it looks like a header row
    if (fullName.toLowerCase().includes('name of faculty')) continue;

    faculty.push({
      full_name: fullName,
      employment_type: getStr(row, 1),
      gender: getStr(row, 2),
      primary_teaching_discipline: getStr(row, 3),
      highest_degree: getStr(row, 4),
      bachelors_discipline: getStr(row, 5),
      bachelors_code: getStr(row, 6),
      masters_discipline: getStr(row, 7),
      masters_code: getStr(row, 8),
      doctorate_discipline: getStr(row, 9),
      doctorate_code: getStr(row, 10),
      professional_license: getStr(row, 11),
      tenure: getStr(row, 12),
      faculty_rank: getStr(row, 13),
      teaching_load: getStr(row, 14),
      subjects_taught: getStr(row, 15),
      annual_salary: getStr(row, 16),
    });
  }

  return faculty;
};
