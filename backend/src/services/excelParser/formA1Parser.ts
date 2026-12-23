import * as XLSX from 'xlsx';
import { AppError } from '../../middleware/errorHandler';
import { FormA1Data } from '../../types';

/**
 * Form A1 Excel file has 2 tabs:
 *   Tab 1: "A inst profile" (or similar) - Institution data + former names
 *   Tab 2: "A dean profile" (or similar) - Dean profile table
 *
 * Tab 1 layout:
 *   Row 1: "CHED Form A1 : Institutional Profile"
 *   Row 2: "DATA ITEMS" | "DATA ENTRIES" headers
 *   Rows 3+: Label in col A (right-aligned), ":" in col B, value in col C+
 *   Then: "List the former Name(s)..." section with Name/Year table
 *
 * Tab 2 layout:
 *   Row 1: "DEAN PROFILE"
 *   Row 2: Column headers (Name, Designation, College, Bacc, Masters, Doctoral)
 *   Rows 3+: Dean data
 */

const INSTITUTION_FIELD_MAP: [string, string][] = [
  ['institution name', 'institution_name'],
  ['institutional form of ownership', 'ownership'],
  ['institutional type', 'institutional_type'],
  ['street', 'street'],
  ['municipalitycity', 'municipality_city'],
  ['municipality', 'municipality_city'],
  ['province', 'province'],
  ['region', 'region'],
  ['postal', 'postal_code'],
  ['zip code', 'postal_code'],
  ['institutional telephone', 'telephone'],
  ['institutional fax', 'fax'],
  ["institutional head's telephone", 'head_telephone'],
  ["head's telephone", 'head_telephone'],
  ['institutional e-mail', 'email'],
  ['e-mail address', 'email'],
  ['institutional web', 'website'],
  ['web site', 'website'],
  ['year established', 'year_established'],
  ['latest sec registration', 'sec_registration'],
  ['enabling law', 'sec_registration'],
  ['year granted or approved', 'year_granted'],
  ['year converted to college', 'year_college_status'],
  ['year converted to university', 'year_university_status'],
  ['name of institutional head', 'institutional_head_name'],
  ['title of head', 'head_title'],
  ['highest educational attainment', 'head_education'],
  ['x-coordinate', 'x_coordinate'],
  ['y-coordinate', 'y_coordinate'],
];

const INTEGER_FIELDS = new Set([
  'year_established',
  'year_granted',
  'year_college_status',
  'year_university_status',
]);

function parseInstitutionValue(field: string, value: string, label: string, address: string) {
  const isInteger = INTEGER_FIELDS.has(field);
  if (!isInteger && field !== 'x_coordinate' && field !== 'y_coordinate') return value;

  if (/^(?:n\/?a|not applicable|[-–—])$/i.test(value)) return null;

  const number = Number(value);
  const format = isInteger ? /^[+-]?\d+$/ : /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const validRange = !isInteger || (number >= -2147483648 && number <= 2147483647);
  if (!format.test(value) || !Number.isFinite(number) || !validRange) {
    const expected = isInteger ? 'a whole-number year' : 'a numeric coordinate';
    throw new AppError(`Form A1: "${label}" (cell ${address}) must contain ${expected}, be blank, or contain N/A.`, 400);
  }
  return number;
}

function findFieldMatch(cellValue: string): string | null {
  const lower = String(cellValue).trim().toLowerCase();
  for (const [pattern, field] of INSTITUTION_FIELD_MAP) {
    if (lower.includes(pattern)) return field;
  }
  return null;
}

function getCell(ws: XLSX.WorkSheet, r: number, c: number): any {
  const cell = ws[XLSX.utils.encode_cell({ r, c })];
  return cell?.v ?? null;
}

function getStr(ws: XLSX.WorkSheet, r: number, c: number): string {
  const v = getCell(ws, r, c);
  return v !== null && v !== undefined ? String(v).trim() : '';
}

function findSheet(workbook: XLSX.WorkBook, keywords: string[]): XLSX.WorkSheet | null {
  for (const name of workbook.SheetNames) {
    const lower = name.toLowerCase();
    if (keywords.some((kw) => lower.includes(kw))) {
      return workbook.Sheets[name];
    }
  }
  return null;
}

function parseInstitutionTab(ws: XLSX.WorkSheet): { institution: Record<string, any>; formerNames: FormA1Data['formerNames'] } {
  const range = XLSX.utils.decode_range(ws['!ref']!);
  const institution: Record<string, any> = {};
  let formerNameStartRow = -1;

  for (let row = range.s.r; row <= range.e.r; row++) {
    const cellA = ws[XLSX.utils.encode_cell({ r: row, c: 0 })];
    if (!cellA || cellA.v === undefined || cellA.v === null) continue;
    const label = String(cellA.v).trim();
    const labelLower = label.toLowerCase();

    // Detect former names section
    if (labelLower.includes('former name') && labelLower.includes('institution')) {
      formerNameStartRow = row + 1;
      continue;
    }

    // Stop parsing institution fields once we hit the former names section
    if (formerNameStartRow > 0) continue;

    // Skip header rows
    if (labelLower === 'data items' || labelLower.includes('ched form')) continue;

    const field = findFieldMatch(label);
    if (!field) continue;

    // Scan columns B through H to find the value
    // Col B might have ":", col C usually has the value
    // Numbers can be right-aligned in later columns
    for (let col = 1; col <= Math.min(range.e.c, 8); col++) {
      const val = getCell(ws, row, col);
      if (val === null || val === '' || val === ':' || val === undefined) continue;
      const strVal = String(val).trim();
      if (strVal === ':' || strVal === '') continue;
      const address = XLSX.utils.encode_cell({ r: row, c: col });
      institution[field] = parseInstitutionValue(field, strVal, label, address);
      break;
    }
  }

  // Parse former names
  const formerNames: FormA1Data['formerNames'] = [];
  if (formerNameStartRow > 0) {
    for (let row = formerNameStartRow; row <= range.e.r; row++) {
      const nameVal = getCell(ws, row, 0);
      if (!nameVal) continue;
      const name = String(nameVal).trim();
      if (!name || name === 'N/A' || name.toLowerCase() === 'name') continue;

      // Year can be in column B, C, or later (look for a 4-digit number)
      let yearUsed: number | null = null;
      for (let col = 1; col <= Math.min(range.e.c, 5); col++) {
        const v = getCell(ws, row, col);
        if (v !== null) {
          const n = parseInt(String(v));
          if (!isNaN(n) && n > 1800 && n < 2100) {
            yearUsed = n;
            break;
          }
        }
      }

      formerNames.push({ former_name: name, year_used: yearUsed });
    }
  }

  return { institution, formerNames };
}

function parseDeanTab(ws: XLSX.WorkSheet): FormA1Data['deans'] {
  const range = XLSX.utils.decode_range(ws['!ref']!);
  const deans: FormA1Data['deans'] = [];

  // Find the data start row (skip headers like "DEAN PROFILE" and column headers)
  let startRow = 0;
  for (let row = 0; row <= Math.min(range.e.r, 10); row++) {
    const val = getStr(ws, row, 0).toLowerCase();
    if (
      val.includes('name of dean') ||
      val.includes('last name') ||
      val.includes('middle initial')
    ) {
      startRow = row + 1;
      break;
    }
  }

  for (let row = startRow; row <= range.e.r; row++) {
    const name = getStr(ws, row, 0);
    if (!name) continue;
    if (name.toLowerCase().includes('name of dean')) continue;

    deans.push({
      full_name: name,
      designation: getStr(ws, row, 1),
      college_assignment: getStr(ws, row, 2),
      baccalaureate: getStr(ws, row, 3),
      masters: getStr(ws, row, 4),
      doctoral: getStr(ws, row, 5),
    });
  }

  return deans;
}

export const parseFormA1 = (buffer: Buffer): FormA1Data => {
  const workbook = XLSX.read(buffer, { type: 'buffer' });

  // Find institution profile tab
  const instSheet =
    findSheet(workbook, ['inst profile', 'inst_profile', 'a inst', 'a1 inst', 'institutional']) ||
    workbook.Sheets[workbook.SheetNames[0]];

  if (!instSheet || !instSheet['!ref']) {
    throw new Error('Could not find institutional profile sheet');
  }

  const { institution, formerNames } = parseInstitutionTab(instSheet);

  // Find dean profile tab (separate tab)
  const deanSheet = findSheet(workbook, ['dean profile', 'dean_profile', 'a dean', 'a1 dean']);
  let deans: FormA1Data['deans'] = [];

  if (deanSheet && deanSheet['!ref']) {
    deans = parseDeanTab(deanSheet);
  } else {
    // Fallback: deans might be in the same sheet (old format)
    // Try to find "DEAN PROFILE" section in the institution sheet
    const range = XLSX.utils.decode_range(instSheet['!ref']);
    let deanStartRow = -1;
    for (let row = 0; row <= range.e.r; row++) {
      const val = getStr(instSheet, row, 0).toLowerCase();
      if (val.includes('dean profile')) {
        deanStartRow = row;
        break;
      }
    }
    if (deanStartRow >= 0) {
      // Find actual header row
      for (let row = deanStartRow; row <= Math.min(deanStartRow + 5, range.e.r); row++) {
        const val = getStr(instSheet, row, 0).toLowerCase();
        if (val.includes('name of dean') || val.includes('last name')) {
          const dataStart = row + 1;
          for (let r = dataStart; r <= range.e.r; r++) {
            const name = getStr(instSheet, r, 0);
            if (!name) break;
            deans.push({
              full_name: name,
              designation: getStr(instSheet, r, 1),
              college_assignment: getStr(instSheet, r, 2),
              baccalaureate: getStr(instSheet, r, 3),
              masters: getStr(instSheet, r, 4),
              doctoral: getStr(instSheet, r, 5),
            });
          }
          break;
        }
      }
    }
  }

  return { institution, deans, formerNames };
};
