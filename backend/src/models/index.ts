import AcademicYear from './AcademicYear';
import Institution from './Institution';
import InstitutionFormerName from './InstitutionFormerName';
import Dean from './Dean';
import Program from './Program';
import Enrollment from './Enrollment';
import Graduate from './Graduate';
import Faculty from './Faculty';
import PRCGraduate from './PRCGraduate';
import UploadLog from './UploadLog';
import ConsolidatedData from './ConsolidatedData';

// AcademicYear associations
AcademicYear.hasMany(Institution, { foreignKey: 'academic_year_id', as: 'institutions' });
AcademicYear.hasMany(ConsolidatedData, { foreignKey: 'academic_year_id', as: 'consolidatedData' });
AcademicYear.hasMany(Program, { foreignKey: 'academic_year_id', as: 'programs' });
AcademicYear.hasMany(Dean, { foreignKey: 'academic_year_id', as: 'deans' });
AcademicYear.hasMany(Faculty, { foreignKey: 'academic_year_id', as: 'faculty' });
AcademicYear.hasMany(PRCGraduate, { foreignKey: 'academic_year_id', as: 'prcGraduates' });
AcademicYear.hasMany(UploadLog, { foreignKey: 'academic_year_id', as: 'uploadLogs' });

// Institution associations
Institution.belongsTo(AcademicYear, { foreignKey: 'academic_year_id', as: 'academicYear' });
Institution.hasMany(InstitutionFormerName, { foreignKey: 'institution_id', as: 'formerNames' });
Institution.hasMany(Dean, { foreignKey: 'institution_id', as: 'deans' });
Institution.hasMany(Program, { foreignKey: 'institution_id', as: 'programs' });
Institution.hasMany(Faculty, { foreignKey: 'institution_id', as: 'faculty' });
Institution.hasMany(PRCGraduate, { foreignKey: 'institution_id', as: 'prcGraduates' });
Institution.hasMany(UploadLog, { foreignKey: 'institution_id', as: 'uploadLogs' });

// InstitutionFormerName
InstitutionFormerName.belongsTo(Institution, { foreignKey: 'institution_id', as: 'institution' });

// Dean
Dean.belongsTo(Institution, { foreignKey: 'institution_id', as: 'institution' });
Dean.belongsTo(AcademicYear, { foreignKey: 'academic_year_id', as: 'academicYear' });

// Program associations
Program.belongsTo(Institution, { foreignKey: 'institution_id', as: 'institution' });
Program.belongsTo(AcademicYear, { foreignKey: 'academic_year_id', as: 'academicYear' });
Program.hasOne(Enrollment, { foreignKey: 'program_id', as: 'enrollment' });
Program.hasOne(Graduate, { foreignKey: 'program_id', as: 'graduate' });

// Enrollment / Graduate
Enrollment.belongsTo(Program, { foreignKey: 'program_id', as: 'program' });
Graduate.belongsTo(Program, { foreignKey: 'program_id', as: 'program' });

// Faculty
Faculty.belongsTo(Institution, { foreignKey: 'institution_id', as: 'institution' });
Faculty.belongsTo(AcademicYear, { foreignKey: 'academic_year_id', as: 'academicYear' });

// PRCGraduate
PRCGraduate.belongsTo(Institution, { foreignKey: 'institution_id', as: 'institution' });
PRCGraduate.belongsTo(AcademicYear, { foreignKey: 'academic_year_id', as: 'academicYear' });

// UploadLog
UploadLog.belongsTo(Institution, { foreignKey: 'institution_id', as: 'institution' });
UploadLog.belongsTo(AcademicYear, { foreignKey: 'academic_year_id', as: 'academicYear' });

// ConsolidatedData
ConsolidatedData.belongsTo(AcademicYear, { foreignKey: 'academic_year_id', as: 'academicYear' });

export {
  AcademicYear,
  Institution,
  InstitutionFormerName,
  Dean,
  Program,
  Enrollment,
  Graduate,
  Faculty,
  PRCGraduate,
  UploadLog,
  ConsolidatedData,
};
