-- 20240001_create_enums.sql
CREATE TYPE user_role AS ENUM ('admin', 'hod', 'staff', 'student');
CREATE TYPE gender_type AS ENUM ('Male', 'Female', 'Other');
CREATE TYPE location_type AS ENUM ('Urban', 'Rural');
CREATE TYPE year_of_study AS ENUM ('1st', '2nd', '3rd');
CREATE TYPE action_type AS ENUM (
  'CREATE', 'UPDATE', 'SOFT_DELETE', 'RESTORE', 'REASSIGN',
  'PASSWORD_RESET', 'LOGIN', 'LOGOUT', 'EXPORT'
);
CREATE TYPE target_type AS ENUM ('student', 'faculty', 'staff', 'settings');
