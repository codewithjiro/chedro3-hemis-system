import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface AcademicYearAttributes {
  id: number;
  year_label: string;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

interface AcademicYearCreationAttributes extends Optional<AcademicYearAttributes, 'id'> {}

class AcademicYear
  extends Model<AcademicYearAttributes, AcademicYearCreationAttributes>
  implements AcademicYearAttributes
{
  public id!: number;
  public year_label!: string;
  public is_active!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

AcademicYear.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    year_label: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: false },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'academic_years', timestamps: true, underscored: true }
);

export default AcademicYear;
