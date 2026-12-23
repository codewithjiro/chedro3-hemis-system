export interface FormA1Data {
  institution: Record<string, any>;
  deans: DeanData[];
  formerNames: FormerNameData[];
}

export interface DeanData {
  full_name: string;
  designation: string;
  college_assignment: string;
  baccalaureate: string;
  masters: string;
  doctoral: string;
}

export interface FormerNameData {
  former_name: string;
  year_used: number | null;
}

export interface ProgramData {
  program: Record<string, any>;
  enrollment: Record<string, any>;
  graduate: Record<string, any>;
}

export interface FacultyData {
  full_name: string;
  employment_type: string;
  gender: string;
  primary_teaching_discipline: string;
  highest_degree: string;
  bachelors_discipline: string;
  bachelors_code: string;
  masters_discipline: string;
  masters_code: string;
  doctorate_discipline: string;
  doctorate_code: string;
  professional_license: string;
  tenure: string;
  faculty_rank: string;
  teaching_load: string;
  subjects_taught: string;
  annual_salary: string;
}

export interface PRCGraduateData {
  student_id: string;
  date_of_birth: string | null;
  last_name: string;
  first_name: string;
  middle_name: string;
  sex: string;
  date_graduated: string | null;
  program_name: string;
  program_major: string;
  program_authority: string;
  authority_number: string;
  year_granted: number | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  academic_year_id?: number;
  institution_id?: number;
}
