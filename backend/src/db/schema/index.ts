import {
  pgTable,
  serial,
  integer,
  text,
  numeric,
  boolean,
  date,
  timestamp,
  index,
  uniqueIndex,
  pgEnum,
  AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';
const time = () => timestamp({ withTimezone: true });
export const role = pgEnum('account_role', ['Admin', 'Staff']);
export const status = pgEnum('account_status', ['pending', 'active', 'rejected', 'deactivated']);
export const users = pgTable('users', {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().unique().notNull(),
  password_hash: text().notNull(),
  role: role().notNull().default('Staff'),
  status: status().notNull().default('pending'),
  reviewed_by: integer().references((): AnyPgColumn => users.id),
  reviewed_at: time(),
  created_at: time().defaultNow(),
});
export const sessions = pgTable('sessions', {
  token_hash: text().primaryKey(),
  user_id: integer()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires_at: time().notNull(),
});
export const auditEvents = pgTable('audit_events', {
  id: serial().primaryKey(),
  actor: integer().references(() => users.id),
  target: text().notNull(),
  action: text().notNull(),
  created_at: time().defaultNow(),
});
export const AcademicYear = pgTable(
  'academic_years',
  {
    id: serial().primaryKey(),
    year_label: text().notNull().unique(),
    is_active: boolean().default(false),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [
    uniqueIndex('one_active_year')
      .on(t.is_active)
      .where(sql`is_active`),
  ],
);
export const Institution = pgTable(
  'institutions',
  {
    id: serial().primaryKey(),
    uii: text(),
    institution_name: text().notNull(),
    ownership: text(),
    institutional_type: text(),
    street: text(),
    municipality_city: text(),
    province: text(),
    region: text(),
    postal_code: text(),
    telephone: text(),
    fax: text(),
    head_telephone: text(),
    email: text(),
    website: text(),
    year_established: integer(),
    sec_registration: text(),
    year_granted: integer(),
    year_college_status: integer(),
    year_university_status: integer(),
    institutional_head_name: text(),
    head_title: text(),
    head_education: text(),
    x_coordinate: numeric({ mode: 'number' }),
    y_coordinate: numeric({ mode: 'number' }),
    academic_year_id: integer()
      .notNull()
      .references(() => AcademicYear.id, { onDelete: 'cascade' }),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [index().on(t.academic_year_id)],
);
export const InstitutionFormerName = pgTable(
  'institution_former_names',
  {
    id: serial().primaryKey(),
    institution_id: integer()
      .notNull()
      .references(() => Institution.id, { onDelete: 'cascade' }),
    former_name: text().notNull(),
    year_used: integer(),
  },
  (t) => [index().on(t.institution_id)],
);
export const Dean = pgTable(
  'deans',
  {
    id: serial().primaryKey(),
    institution_id: integer()
      .notNull()
      .references(() => Institution.id, { onDelete: 'cascade' }),
    academic_year_id: integer()
      .notNull()
      .references(() => AcademicYear.id, { onDelete: 'cascade' }),
    full_name: text().notNull(),
    designation: text(),
    college_assignment: text(),
    baccalaureate: text(),
    masters: text(),
    doctoral: text(),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [index().on(t.institution_id), index().on(t.academic_year_id)],
);
export const Program = pgTable(
  'programs',
  {
    id: serial().primaryKey(),
    institution_id: integer()
      .notNull()
      .references(() => Institution.id, { onDelete: 'cascade' }),
    academic_year_id: integer()
      .notNull()
      .references(() => AcademicYear.id, { onDelete: 'cascade' }),
    program_level: text().notNull(),
    program_name: text().notNull(),
    program_code: text(),
    major_name: text(),
    major_code: text(),
    with_thesis: text(),
    program_status: text(),
    status_year_implemented: integer(),
    authority_category: text(),
    authority_serial: text(),
    authority_year: integer(),
    remarks: text(),
    program_mode: text(),
    program_mode_other: text(),
    normal_length: numeric({ mode: 'number' }),
    program_credit: integer(),
    tuition_per_unit: numeric({ mode: 'number' }),
    program_fee: numeric({ mode: 'number' }),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [index().on(t.institution_id), index().on(t.academic_year_id)],
);
export const Enrollment = pgTable(
  'enrollments',
  {
    id: serial().primaryKey(),
    program_id: integer()
      .notNull()
      .references(() => Program.id, { onDelete: 'cascade' }),
    new_students_male: integer().default(0),
    new_students_female: integer().default(0),
    first_year_old_male: integer().default(0),
    first_year_old_female: integer().default(0),
    second_year_male: integer().default(0),
    second_year_female: integer().default(0),
    third_year_male: integer().default(0),
    third_year_female: integer().default(0),
    fourth_year_male: integer().default(0),
    fourth_year_female: integer().default(0),
    fifth_year_male: integer().default(0),
    fifth_year_female: integer().default(0),
    sixth_year_male: integer().default(0),
    sixth_year_female: integer().default(0),
    seventh_year_male: integer().default(0),
    seventh_year_female: integer().default(0),
    subtotal_male: integer().default(0),
    subtotal_female: integer().default(0),
    total: integer().default(0),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [uniqueIndex().on(t.program_id)],
);
export const Graduate = pgTable(
  'graduates',
  {
    id: serial().primaryKey(),
    program_id: integer()
      .notNull()
      .references(() => Program.id, { onDelete: 'cascade' }),
    male: integer().default(0),
    female: integer().default(0),
    total: integer().default(0),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [uniqueIndex().on(t.program_id)],
);
export const Faculty = pgTable(
  'faculty',
  {
    id: serial().primaryKey(),
    institution_id: integer()
      .notNull()
      .references(() => Institution.id, { onDelete: 'cascade' }),
    academic_year_id: integer()
      .notNull()
      .references(() => AcademicYear.id, { onDelete: 'cascade' }),
    full_name: text().notNull(),
    employment_type: text(),
    gender: text(),
    primary_teaching_discipline: text(),
    highest_degree: text(),
    bachelors_discipline: text(),
    bachelors_code: text(),
    masters_discipline: text(),
    masters_code: text(),
    doctorate_discipline: text(),
    doctorate_code: text(),
    professional_license: text(),
    tenure: text(),
    faculty_rank: text(),
    teaching_load: text(),
    subjects_taught: text(),
    annual_salary: text(),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [index().on(t.institution_id), index().on(t.academic_year_id)],
);
export const PRCGraduate = pgTable(
  'prc_graduates',
  {
    id: serial().primaryKey(),
    institution_id: integer()
      .notNull()
      .references(() => Institution.id, { onDelete: 'cascade' }),
    academic_year_id: integer()
      .notNull()
      .references(() => AcademicYear.id, { onDelete: 'cascade' }),
    student_id: text(),
    date_of_birth: date(),
    last_name: text().notNull(),
    first_name: text().notNull(),
    middle_name: text(),
    sex: text(),
    date_graduated: date(),
    program_name: text(),
    program_major: text(),
    program_authority: text(),
    authority_number: text(),
    year_granted: integer(),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [index().on(t.institution_id), index().on(t.academic_year_id)],
);
export const ConsolidatedData = pgTable(
  'consolidated_data',
  {
    id: serial().primaryKey(),
    academic_year_id: integer()
      .notNull()
      .references(() => AcademicYear.id, { onDelete: 'cascade' }),
    hei_type: text(),
    uii: text(),
    institution_name: text().notNull(),
    street: text(),
    municipality_city: text(),
    province: text(),
    faculty_count: integer().notNull().default(0),
    degree_type: text(),
    program_name: text().notNull(),
    program_code: text(),
    major_name: text(),
    major_code: text(),
    new_students_male: integer().notNull().default(0),
    new_students_female: integer().notNull().default(0),
    first_year_old_male: integer().notNull().default(0),
    first_year_old_female: integer().notNull().default(0),
    second_year_male: integer().notNull().default(0),
    second_year_female: integer().notNull().default(0),
    third_year_male: integer().notNull().default(0),
    third_year_female: integer().notNull().default(0),
    fourth_year_male: integer().notNull().default(0),
    fourth_year_female: integer().notNull().default(0),
    fifth_year_male: integer().notNull().default(0),
    fifth_year_female: integer().notNull().default(0),
    sixth_year_male: integer().notNull().default(0),
    sixth_year_female: integer().notNull().default(0),
    seventh_year_male: integer().notNull().default(0),
    seventh_year_female: integer().notNull().default(0),
    subtotal_male: integer().notNull().default(0),
    subtotal_female: integer().notNull().default(0),
    total_enrollment: integer().notNull().default(0),
    graduates_male: integer().notNull().default(0),
    graduates_female: integer().notNull().default(0),
    total_graduates: integer().notNull().default(0),
    created_at: time().defaultNow(),
    updated_at: time().defaultNow(),
  },
  (t) => [index().on(t.academic_year_id)],
);
export const UploadLog = pgTable(
  'upload_logs',
  {
    id: serial().primaryKey(),
    institution_id: integer().references(() => Institution.id, { onDelete: 'set null' }),
    academic_year_id: integer()
      .notNull()
      .references(() => AcademicYear.id, { onDelete: 'cascade' }),
    form_type: text().notNull(),
    file_name: text(),
    upload_status: text(),
    records_processed: integer().default(0),
    error_message: text(),
    uploaded_by: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    uploaded_at: time().defaultNow(),
  },
  (t) => [index().on(t.institution_id), index().on(t.academic_year_id), index().on(t.uploaded_by)],
);
export const InstitutionRelations = relations(Institution, ({ one, many }) => ({
  academicYear: one(AcademicYear, { fields: [Institution.academic_year_id], references: [AcademicYear.id] }),
  formerNames: many(InstitutionFormerName),
  deans: many(Dean),
}));
export const InstitutionFormerNameRelations = relations(InstitutionFormerName, ({ one, many }) => ({
  institution: one(Institution, {
    fields: [InstitutionFormerName.institution_id],
    references: [Institution.id],
  }),
}));
export const DeanRelations = relations(Dean, ({ one, many }) => ({
  institution: one(Institution, { fields: [Dean.institution_id], references: [Institution.id] }),
  academicYear: one(AcademicYear, { fields: [Dean.academic_year_id], references: [AcademicYear.id] }),
}));
export const ProgramRelations = relations(Program, ({ one, many }) => ({
  institution: one(Institution, { fields: [Program.institution_id], references: [Institution.id] }),
  academicYear: one(AcademicYear, { fields: [Program.academic_year_id], references: [AcademicYear.id] }),
  enrollment: one(Enrollment, { fields: [Program.id], references: [Enrollment.program_id] }),
  graduate: one(Graduate, { fields: [Program.id], references: [Graduate.program_id] }),
}));
export const EnrollmentRelations = relations(Enrollment, ({ one, many }) => ({
  program: one(Program, { fields: [Enrollment.program_id], references: [Program.id] }),
}));
export const GraduateRelations = relations(Graduate, ({ one, many }) => ({
  program: one(Program, { fields: [Graduate.program_id], references: [Program.id] }),
}));
export const FacultyRelations = relations(Faculty, ({ one, many }) => ({
  institution: one(Institution, { fields: [Faculty.institution_id], references: [Institution.id] }),
  academicYear: one(AcademicYear, { fields: [Faculty.academic_year_id], references: [AcademicYear.id] }),
}));
export const PRCGraduateRelations = relations(PRCGraduate, ({ one, many }) => ({
  institution: one(Institution, { fields: [PRCGraduate.institution_id], references: [Institution.id] }),
  academicYear: one(AcademicYear, { fields: [PRCGraduate.academic_year_id], references: [AcademicYear.id] }),
}));
export const ConsolidatedDataRelations = relations(ConsolidatedData, ({ one, many }) => ({
  academicYear: one(AcademicYear, {
    fields: [ConsolidatedData.academic_year_id],
    references: [AcademicYear.id],
  }),
}));
export const UploadLogRelations = relations(UploadLog, ({ one, many }) => ({
  institution: one(Institution, { fields: [UploadLog.institution_id], references: [Institution.id] }),
  academicYear: one(AcademicYear, { fields: [UploadLog.academic_year_id], references: [AcademicYear.id] }),
}));
