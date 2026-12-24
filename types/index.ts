export type UserRole =
  | "APPLICANT"
  | "SCREENING_OFFICER"
  | "ADMISSION_OFFICER"
  | "ADMISSIONS_OFFICER"
  | "FINANCE_OFFICER"
  | "ADMIN"
  | "SUPER_ADMIN";

export interface AuthUser {
  id: number;
  email: string;
  username?: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: UserRole;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: UserRole;
  is_staff?: boolean;
  passport_url: string | null;
}

export interface Applicant {
  id: number;
  full_name: string;
  passport: string | null;
  jamb_registration_number: string;
  nin: string;
  date_of_birth: string;
  gender: string;
  nationality: string;
  state_of_origin: string;
  lga: string;
  phone: string;
  residential_address: string;
  created_at: string;
  updated_at: string;
}

export interface Programme {
  id: number;
  code: string;
  name: string;
  department: number;
  department_name: string;
  duration_years: number;
  capacity: number;
  is_active: boolean;
}

export interface AdmissionSession {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  application_open: string;
  application_close: string | null;
  is_active: boolean;
}

export type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ACCEPTED"
  | "REJECTED";

export interface Application {
  id: number;
  application_number: string;
  programme: number;
  programme_name: string;
  programme_code: string;
  admission_session: number;
  session_name: string;
  status: ApplicationStatus;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OLevelSubject {
  id: number;
  subject: string;
  grade: string;
}

export interface OLevelResult {
  id: number;
  examination_type: string;
  examination_year: number;
  examination_number: string;
  candidate_name: string;
  subjects: OLevelSubject[];
  created_at: string;
}


export interface RegisterResponse {
  user: AuthUser;
  access: string;
  refresh: string;
}