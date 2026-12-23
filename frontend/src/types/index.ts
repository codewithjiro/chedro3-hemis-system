export interface AcademicYear {
  id: number;
  year_label: string;
  is_active: boolean;
}

export interface Institution {
  id: number;
  uii?: string;
  institution_name: string;
  ownership?: string;
  institutional_type?: string;
  street?: string;
  municipality_city?: string;
  province?: string;
  region?: string;
  postal_code?: string;
  telephone?: string;
  fax?: string;
  head_telephone?: string;
  email?: string;
  website?: string;
  year_established?: number;
  sec_registration?: string;
  year_granted?: number;
  year_college_status?: number;
  year_university_status?: number;
  institutional_head_name?: string;
  head_title?: string;
  head_education?: string;
  academic_year_id: number;
  academicYear?: AcademicYear;
  formerNames?: InstitutionFormerName[];
  deans?: Dean[];
}

export interface InstitutionFormerName {
  id: number;
  institution_id: number;
  former_name: string;
  year_used?: number;
}

export interface Dean {
  id: number;
  institution_id: number;
  academic_year_id: number;
  full_name: string;
  designation?: string;
  college_assignment?: string;
  baccalaureate?: string;
  masters?: string;
  doctoral?: string;
}

export interface Program {
  id: number;
  institution_id: number;
  academic_year_id: number;
  program_level: string;
  program_name: string;
  program_code?: string;
  major_name?: string;
  major_code?: string;
  with_thesis?: string;
  program_status?: string;
  remarks?: string;
  institution?: Institution;
  academicYear?: AcademicYear;
  enrollment?: Enrollment;
  graduate?: Graduate;
}

export interface Enrollment {
  id: number;
  program_id: number;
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
  total: number;
}

export interface Graduate {
  id: number;
  program_id: number;
  male: number;
  female: number;
  total: number;
}

export interface FacultyMember {
  id: number;
  institution_id: number;
  academic_year_id: number;
  full_name: string;
  employment_type?: string;
  gender?: string;
  primary_teaching_discipline?: string;
  highest_degree?: string;
  bachelors_discipline?: string;
  masters_discipline?: string;
  doctorate_discipline?: string;
  professional_license?: string;
  tenure?: string;
  faculty_rank?: string;
  teaching_load?: string;
  annual_salary?: string;
  institution?: Institution;
  academicYear?: AcademicYear;
}

export interface PRCGraduate {
  id: number;
  institution_id: number;
  academic_year_id: number;
  student_id?: string;
  date_of_birth?: string;
  last_name: string;
  first_name: string;
  middle_name?: string;
  sex?: string;
  date_graduated?: string;
  program_name?: string;
  program_major?: string;
  program_authority?: string;
  authority_number?: string;
  year_granted?: number;
  institution?: Institution;
  academicYear?: AcademicYear;
}

export interface UploadLog {
  id: number;
  institution_id?: number;
  academic_year_id: number;
  form_type: string;
  file_name?: string;
  upload_status?: string;
  records_processed: number;
  error_message?: string;
  uploaded_at: string;
  institution?: Institution;
  academicYear?: AcademicYear;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface DashboardStats {
pending?:number;
total_graduates:number;
receipts:{id:number;institution_name:string;year_label:string;forms:string[]}[]
trends:{year_label:string;enrollment:number;graduates:number}[]

  total_institutions: number;
  total_programs: number;
  total_faculty: number;
  total_enrollment: number;
  recent_uploads: UploadLog[];
}
