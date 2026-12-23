import { db, pool } from '../db/client';
import { eq } from 'drizzle-orm';
import { ConsolidatedData } from '../db/schema';
// Filter names come from fixed report definitions. Bind all values as PostgreSQL parameters.
async function reportQuery<T>(
  statement: string,
  { replacements }: { replacements: Record<string, unknown> },
): Promise<T[]> {
  const params: unknown[] = [];
  const query = statement.replace(/:(\w+)/g, (_, key) => '$' + params.push(replacements[key]));
  return (await pool.query(query, params)).rows;
}
export interface ConsolidatedRow {
  hei_type: string;
  uii: string;
  institution_name: string;
  street: string;
  municipality_city: string;
  province: string;
  faculty_count: number;
  degree_type: string;
  program_name: string;
  program_code: string;
  major_name: string;
  major_code: string;
  new_students_male: number;
  new_students_female: number;
  first_year_old_male: number;
  first_year_old_female: number;
  second_year_male: number;
  second_year_female: number;
  third_year_male: number;
  third_year_female: number;
  fourth_year_male: number;
  fourth_year_female: number;
  fifth_year_male: number;
  fifth_year_female: number;
  sixth_year_male: number;
  sixth_year_female: number;
  seventh_year_male: number;
  seventh_year_female: number;
  subtotal_male: number;
  subtotal_female: number;
  total_enrollment: number;
  graduates_male: number;
  graduates_female: number;
  total_graduates: number;
}

export interface ConsolidatedFilters {
  institutionType?: string;
  provinces?: string[];
  municipalities?: string[];
  programLevels?: string[];
  programNames?: string[];
  institutionId?: number;
  institutionNames?: string[];
}

function buildMultiFilter(
  field: string,
  values: string[],
  replacements: Record<string, any>,
  prefix: string,
): string {
  if (!values || values.length === 0) return '';
  if (values.length === 1) {
    replacements[prefix] = values[0];
    return ` AND ${field} = :${prefix}`;
  }
  const placeholders = values.map((v, i) => {
    const key = `${prefix}_${i}`;
    replacements[key] = v;
    return `:${key}`;
  });
  return ` AND ${field} IN (${placeholders.join(', ')})`;
}

function buildLikeFilter(
  field: string,
  values: string[],
  replacements: Record<string, any>,
  prefix: string,
): string {
  if (!values || values.length === 0) return '';
  if (values.length === 1) {
    replacements[prefix] = `%${values[0]}%`;
    return ` AND ${field} ILIKE :${prefix}`;
  }
  const conditions = values.map((v, i) => {
    const key = `${prefix}_${i}`;
    replacements[key] = `%${v}%`;
    return `${field} ILIKE :${key}`;
  });
  return ` AND (${conditions.join(' OR ')})`;
}

export async function getConsolidatedData(
  academicYearId: number,
  filters?: ConsolidatedFilters,
): Promise<ConsolidatedRow[]> {
  const count = await db.$count(ConsolidatedData, eq(ConsolidatedData.academic_year_id, academicYearId));
  if (count > 0) {
    let whereClause = 'WHERE academic_year_id = :academicYearId';
    const replacements: Record<string, any> = { academicYearId };
    if (filters?.institutionType) {
      whereClause += ' AND hei_type = :institutionType';
      replacements.institutionType = filters.institutionType;
    }
    if (filters?.provinces?.length) {
      whereClause += buildMultiFilter('province', filters.provinces, replacements, 'prov');
    }
    if (filters?.municipalities?.length) {
      whereClause += buildLikeFilter('municipality_city', filters.municipalities, replacements, 'muni');
    }
    if (filters?.programLevels?.length) {
      whereClause += buildMultiFilter('degree_type', filters.programLevels, replacements, 'plvl');
    }
    if (filters?.programNames?.length) {
      whereClause += buildLikeFilter('program_name', filters.programNames, replacements, 'pname');
    }
    if (filters?.institutionNames?.length) {
      whereClause += buildLikeFilter('institution_name', filters.institutionNames, replacements, 'iname');
    }
    const results = await reportQuery<ConsolidatedRow>(
      `SELECT
        hei_type,
        uii,
        institution_name,
        street,
        municipality_city,
        province,
        faculty_count,
        degree_type,
        program_name,
        program_code,
        major_name,
        major_code,
        new_students_male,
        new_students_female,
        first_year_old_male,
        first_year_old_female,
        second_year_male,
        second_year_female,
        third_year_male,
        third_year_female,
        fourth_year_male,
        fourth_year_female,
        fifth_year_male,
        fifth_year_female,
        sixth_year_male,
        sixth_year_female,
        seventh_year_male,
        seventh_year_female,
        subtotal_male,
        subtotal_female,
        total_enrollment,
        graduates_male,
        graduates_female,
        total_graduates
      FROM consolidated_data
      ${whereClause}
      ORDER BY institution_name, degree_type, program_name`,
      { replacements },
    );
    return results;
  }

  let whereClause = 'WHERE p.academic_year_id = :academicYearId';
  const replacements: Record<string, any> = { academicYearId };

  if (filters?.institutionType) {
    whereClause += ' AND i.institutional_type = :institutionType';
    replacements.institutionType = filters.institutionType;
  }
  if (filters?.provinces?.length) {
    whereClause += buildMultiFilter('i.province', filters.provinces, replacements, 'prov');
  }
  if (filters?.municipalities?.length) {
    whereClause += buildLikeFilter('i.municipality_city', filters.municipalities, replacements, 'muni');
  }
  if (filters?.programLevels?.length) {
    whereClause += buildMultiFilter('p.program_level', filters.programLevels, replacements, 'plvl');
  }
  if (filters?.programNames?.length) {
    whereClause += buildLikeFilter('p.program_name', filters.programNames, replacements, 'pname');
  }
  if (filters?.institutionId) {
    whereClause += ' AND i.id = :institutionId';
    replacements.institutionId = filters.institutionId;
  }
  if (filters?.institutionNames?.length) {
    whereClause += buildLikeFilter('i.institution_name', filters.institutionNames, replacements, 'iname');
  }

  const results = await reportQuery<ConsolidatedRow>(
    `SELECT
      i.institutional_type AS hei_type,
      i.uii,
      i.institution_name,
      i.street,
      i.municipality_city,
      i.province,
      COALESCE(fc.faculty_count, 0) AS faculty_count,
      p.program_level AS degree_type,
      p.program_name,
      p.program_code,
      p.major_name,
      p.major_code,
      COALESCE(e.new_students_male, 0) AS new_students_male,
      COALESCE(e.new_students_female, 0) AS new_students_female,
      COALESCE(e.first_year_old_male, 0) AS first_year_old_male,
      COALESCE(e.first_year_old_female, 0) AS first_year_old_female,
      COALESCE(e.second_year_male, 0) AS second_year_male,
      COALESCE(e.second_year_female, 0) AS second_year_female,
      COALESCE(e.third_year_male, 0) AS third_year_male,
      COALESCE(e.third_year_female, 0) AS third_year_female,
      COALESCE(e.fourth_year_male, 0) AS fourth_year_male,
      COALESCE(e.fourth_year_female, 0) AS fourth_year_female,
      COALESCE(e.fifth_year_male, 0) AS fifth_year_male,
      COALESCE(e.fifth_year_female, 0) AS fifth_year_female,
      COALESCE(e.sixth_year_male, 0) AS sixth_year_male,
      COALESCE(e.sixth_year_female, 0) AS sixth_year_female,
      COALESCE(e.seventh_year_male, 0) AS seventh_year_male,
      COALESCE(e.seventh_year_female, 0) AS seventh_year_female,
      COALESCE(e.subtotal_male, 0) AS subtotal_male,
      COALESCE(e.subtotal_female, 0) AS subtotal_female,
      COALESCE(e.total, 0) AS total_enrollment,
      COALESCE(g.male, 0) AS graduates_male,
      COALESCE(g.female, 0) AS graduates_female,
      COALESCE(g.total, 0) AS total_graduates
    FROM programs p
    JOIN institutions i ON p.institution_id = i.id
    LEFT JOIN enrollments e ON p.id = e.program_id
    LEFT JOIN graduates g ON p.id = g.program_id
    LEFT JOIN (
      SELECT institution_id, academic_year_id, CAST(COUNT(*) AS integer) AS faculty_count
      FROM faculty
      GROUP BY institution_id, academic_year_id
    ) fc ON fc.institution_id = i.id AND fc.academic_year_id = p.academic_year_id
    ${whereClause}
    ORDER BY i.institution_name, p.program_level, p.program_name`,
    { replacements },
  );

  return results;
}

export async function getFilterOptions(academicYearId: number) {
  const useConsolidated =
    (await db.$count(ConsolidatedData, eq(ConsolidatedData.academic_year_id, academicYearId))) > 0;

  if (useConsolidated) {
    const [provinces, municipalities, programLevels, programNames, institutions] = await Promise.all([
      reportQuery<{ province: string }>(
        `SELECT DISTINCT province FROM consolidated_data WHERE academic_year_id = :ay AND province IS NOT NULL AND province != '' ORDER BY province`,
        { replacements: { ay: academicYearId } },
      ),
      reportQuery<{ municipality_city: string }>(
        `SELECT DISTINCT municipality_city FROM consolidated_data WHERE academic_year_id = :ay AND municipality_city IS NOT NULL AND municipality_city != '' ORDER BY municipality_city`,
        { replacements: { ay: academicYearId } },
      ),
      reportQuery<{ degree_type: string }>(
        `SELECT DISTINCT degree_type FROM consolidated_data WHERE academic_year_id = :ay ORDER BY degree_type`,
        { replacements: { ay: academicYearId } },
      ),
      reportQuery<{ program_name: string }>(
        `SELECT DISTINCT program_name FROM consolidated_data WHERE academic_year_id = :ay ORDER BY program_name`,
        { replacements: { ay: academicYearId } },
      ),
      reportQuery<{ institution_name: string }>(
        `SELECT DISTINCT institution_name FROM consolidated_data WHERE academic_year_id = :ay ORDER BY institution_name`,
        { replacements: { ay: academicYearId } },
      ),
    ]);
    return {
      provinces: provinces.map((r) => r.province),
      municipalities: municipalities.map((r) => r.municipality_city),
      programLevels: programLevels.map((r) => r.degree_type),
      programNames: programNames.map((r) => r.program_name),
      institutions: institutions.map((r, i) => ({ id: i + 1, name: r.institution_name })),
    };
  }

  const [provinces, municipalities, programLevels, programNames, institutions] = await Promise.all([
    reportQuery<{ province: string }>(
      `SELECT DISTINCT i.province FROM institutions i
       JOIN programs p ON p.institution_id = i.id
       WHERE p.academic_year_id = :ay AND i.province IS NOT NULL AND i.province != ''
       ORDER BY i.province`,
      { replacements: { ay: academicYearId } },
    ),
    reportQuery<{ municipality_city: string }>(
      `SELECT DISTINCT i.municipality_city FROM institutions i
       JOIN programs p ON p.institution_id = i.id
       WHERE p.academic_year_id = :ay AND i.municipality_city IS NOT NULL AND i.municipality_city != ''
       ORDER BY i.municipality_city`,
      { replacements: { ay: academicYearId } },
    ),
    reportQuery<{ program_level: string }>(
      `SELECT DISTINCT program_level FROM programs WHERE academic_year_id = :ay ORDER BY program_level`,
      { replacements: { ay: academicYearId } },
    ),
    reportQuery<{ program_name: string }>(
      `SELECT DISTINCT program_name FROM programs WHERE academic_year_id = :ay ORDER BY program_name`,
      { replacements: { ay: academicYearId } },
    ),
    reportQuery<{ id: number; institution_name: string }>(
      `SELECT DISTINCT i.id, i.institution_name FROM institutions i
       JOIN programs p ON p.institution_id = i.id
       WHERE p.academic_year_id = :ay ORDER BY i.institution_name`,
      { replacements: { ay: academicYearId } },
    ),
  ]);

  return {
    provinces: provinces.map((r) => r.province),
    municipalities: municipalities.map((r) => r.municipality_city),
    programLevels: programLevels.map((r) => r.program_level),
    programNames: programNames.map((r) => r.program_name),
    institutions: institutions.map((r) => ({ id: r.id, name: r.institution_name })),
  };
}

export async function getDashboardStats(academicYearId?: number) {
  const yearFilter = academicYearId ? 'WHERE academic_year_id = :academicYearId' : '';
  const replacements: Record<string, any> = academicYearId ? { academicYearId } : {};

  const [institutions, programs, faculty, enrollment, graduates] = await Promise.all([
    reportQuery<{ count: string }>(`SELECT COUNT(*) as count FROM institutions ${yearFilter}`, {
      replacements,
    }),
    reportQuery<{ count: string }>(`SELECT COUNT(*) as count FROM programs ${yearFilter}`, { replacements }),
    reportQuery<{ count: string }>(`SELECT COUNT(*) as count FROM faculty ${yearFilter}`, { replacements }),
    reportQuery<{ count: string }>(
      `SELECT COALESCE(SUM(e.total), 0) as count FROM enrollments e JOIN programs p ON e.program_id = p.id ${yearFilter ? yearFilter.replace('WHERE ', 'WHERE p.') : ''}`,
      { replacements },
    ),
    reportQuery<{ count: string }>(
      `SELECT COALESCE(SUM(g.total), 0) as count FROM graduates g JOIN programs p ON g.program_id = p.id ${yearFilter ? yearFilter.replace('WHERE ', 'WHERE p.') : ''}`,
      { replacements },
    ),
  ]);

  return {
    total_institutions: Number(institutions[0]?.count || 0),
    total_programs: Number(programs[0]?.count || 0),
    total_faculty: Number(faculty[0]?.count || 0),
    total_enrollment: Number(enrollment[0]?.count || 0),
    total_graduates: Number(graduates[0]?.count || 0),
  };
}
