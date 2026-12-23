import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface PRCGraduateAttributes {
  id: number;
  institution_id: number;
  academic_year_id: number;
  student_id?: string;
  date_of_birth?: Date;
  last_name: string;
  first_name: string;
  middle_name?: string;
  sex?: string;
  date_graduated?: Date;
  program_name?: string;
  program_major?: string;
  program_authority?: string;
  authority_number?: string;
  year_granted?: number;
  created_at?: Date;
  updated_at?: Date;
}

interface PRCGraduateCreationAttributes extends Optional<PRCGraduateAttributes, 'id'> {}

class PRCGraduate
  extends Model<PRCGraduateAttributes, PRCGraduateCreationAttributes>
  implements PRCGraduateAttributes
{
  public id!: number;
  public institution_id!: number;
  public academic_year_id!: number;
  public student_id?: string;
  public date_of_birth?: Date;
  public last_name!: string;
  public first_name!: string;
  public middle_name?: string;
  public sex?: string;
  public date_graduated?: Date;
  public program_name?: string;
  public program_major?: string;
  public program_authority?: string;
  public authority_number?: string;
  public year_granted?: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

PRCGraduate.init(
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
    student_id: DataTypes.STRING(50),
    date_of_birth: DataTypes.DATEONLY,
    last_name: { type: DataTypes.STRING(100), allowNull: false },
    first_name: { type: DataTypes.STRING(100), allowNull: false },
    middle_name: DataTypes.STRING(100),
    sex: DataTypes.STRING(10),
    date_graduated: DataTypes.DATEONLY,
    program_name: DataTypes.STRING(255),
    program_major: DataTypes.STRING(255),
    program_authority: DataTypes.STRING(255),
    authority_number: DataTypes.STRING(100),
    year_granted: DataTypes.INTEGER,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'prc_graduates',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['institution_id', 'academic_year_id'] },
      { fields: ['last_name', 'first_name'] },
    ],
  }
);

export default PRCGraduate;
