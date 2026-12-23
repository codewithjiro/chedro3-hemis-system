import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface FacultyAttributes {
  id: number;
  institution_id: number;
  academic_year_id: number;
  full_name: string;
  employment_type?: string;
  gender?: string;
  primary_teaching_discipline?: string;
  highest_degree?: string;
  bachelors_discipline?: string;
  bachelors_code?: string;
  masters_discipline?: string;
  masters_code?: string;
  doctorate_discipline?: string;
  doctorate_code?: string;
  professional_license?: string;
  tenure?: string;
  faculty_rank?: string;
  teaching_load?: string;
  subjects_taught?: string;
  annual_salary?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface FacultyCreationAttributes extends Optional<FacultyAttributes, 'id'> {}

class Faculty
  extends Model<FacultyAttributes, FacultyCreationAttributes>
  implements FacultyAttributes
{
  public id!: number;
  public institution_id!: number;
  public academic_year_id!: number;
  public full_name!: string;
  public employment_type?: string;
  public gender?: string;
  public primary_teaching_discipline?: string;
  public highest_degree?: string;
  public bachelors_discipline?: string;
  public bachelors_code?: string;
  public masters_discipline?: string;
  public masters_code?: string;
  public doctorate_discipline?: string;
  public doctorate_code?: string;
  public professional_license?: string;
  public tenure?: string;
  public faculty_rank?: string;
  public teaching_load?: string;
  public subjects_taught?: string;
  public annual_salary?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Faculty.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    institution_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'institutions', key: 'id' },
    },
    academic_year_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'academic_years', key: 'id' },
    },
    full_name: { type: DataTypes.STRING(255), allowNull: false },
    employment_type: DataTypes.STRING(10),
    gender: DataTypes.STRING(10),
    primary_teaching_discipline: DataTypes.STRING(10),
    highest_degree: DataTypes.STRING(10),
    bachelors_discipline: DataTypes.STRING(255),
    bachelors_code: DataTypes.STRING(10),
    masters_discipline: DataTypes.STRING(255),
    masters_code: DataTypes.STRING(10),
    doctorate_discipline: DataTypes.STRING(255),
    doctorate_code: DataTypes.STRING(10),
    professional_license: DataTypes.STRING(10),
    tenure: DataTypes.STRING(10),
    faculty_rank: DataTypes.STRING(10),
    teaching_load: DataTypes.STRING(10),
    subjects_taught: DataTypes.TEXT,
    annual_salary: DataTypes.STRING(10),
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'faculty',
    timestamps: true,
    underscored: true,
    indexes: [{ fields: ['institution_id', 'academic_year_id'] }],
  }
);

export default Faculty;
