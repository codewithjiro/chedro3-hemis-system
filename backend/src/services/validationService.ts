export function cleanString(value: any): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

export function cleanNumber(value: any): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return isNaN(n) ? null : n;
}

export function cleanInt(value: any): number {
  const n = cleanNumber(value);
  return n !== null ? Math.round(n) : 0;
}

export function validateInstitutionData(data: Record<string, any>): string[] {
  const errors: string[] = [];
  if (!data.institution_name || String(data.institution_name).trim() === '') {
    errors.push('Institution name is required');
  }
  return errors;
}

export function validateProgramData(data: Record<string, any>): string[] {
  const errors: string[] = [];
  if (!data.program_name || String(data.program_name).trim() === '') {
    errors.push('Program name is required');
  }
  if (!data.program_level || String(data.program_level).trim() === '') {
    errors.push('Program level is required');
  }
  return errors;
}

export function validateFacultyData(data: Record<string, any>): string[] {
  const errors: string[] = [];
  if (!data.full_name || String(data.full_name).trim() === '') {
    errors.push('Faculty name is required');
  }
  return errors;
}

export function validatePRCData(data: Record<string, any>): string[] {
  const errors: string[] = [];
  if (!data.last_name && !data.first_name) {
    errors.push('Student name is required');
  }
  return errors;
}
