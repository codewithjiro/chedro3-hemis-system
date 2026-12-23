import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface ProgramAttributes {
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
  status_year_implemented?: number;
  authority_category?: string;
  authority_serial?: string;
  authority_year?: number;
  remarks?: string;
  program_mode?: string;
  program_mode_other?: string;
  normal_length?: number;
  program_credit?: number;
  tuition_per_unit?: number;
  program_fee?: number;
  created_at?: Date;
  updated_at?: Date;
}

interface ProgramCreationAttributes extends Optional<ProgramAttributes, 'id'> {}

class Program
  extends Model<ProgramAttributes, ProgramCreationAttributes>
  implements ProgramAttributes
{
  public id!: number;
  public institution_id!: number;
  public academic_year_id!: number;
  public program_level!: string;
  public program_name!: string;
  public program_code?: string;
  public major_name?: string;
  public major_code?: string;
  public with_thesis?: string;
  public program_status?: string;
  public status_year_implemented?: number;
  public authority_category?: string;
  public authority_serial?: string;
  public authority_year?: number;
  public remarks?: string;
  public program_mode?: string;
  public program_mode_other?: string;
  public normal_length?: number;
  public program_credit?: number;
  public tuition_per_unit?: number;
  public program_fee?: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Program.init(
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
    program_level: { type: DataTypes.STRING(50), allowNull: false },
    program_name: { type: DataTypes.STRING(255), allowNull: false },
    program_code: DataTypes.STRING(10),
    major_name: DataTypes.STRING(255),
    major_code: DataTypes.STRING(10),
    with_thesis: DataTypes.STRING(10),
    program_status: DataTypes.STRING(10),
    status_year_implemented: DataTypes.INTEGER,
    authority_category: DataTypes.STRING(10),
    authority_serial: DataTypes.STRING(50),
    authority_year: DataTypes.INTEGER,
    remarks: DataTypes.TEXT,
    program_mode: DataTypes.STRING(10),
    program_mode_other: DataTypes.STRING(100),
    normal_length: DataTypes.DECIMAL(3, 1),
    program_credit: DataTypes.INTEGER,
    tuition_per_unit: DataTypes.DECIMAL(10, 2),
    program_fee: DataTypes.DECIMAL(10, 2),
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'programs',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['program_level'] },
      { fields: ['program_code'] },
      { fields: ['institution_id', 'academic_year_id'] },
    ],
  }
);

export default Program;
