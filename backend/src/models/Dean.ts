import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface DeanAttributes {
  id: number;
  institution_id: number;
  academic_year_id: number;
  full_name: string;
  designation?: string;
  college_assignment?: string;
  baccalaureate?: string;
  masters?: string;
  doctoral?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface DeanCreationAttributes extends Optional<DeanAttributes, 'id'> {}

class Dean
  extends Model<DeanAttributes, DeanCreationAttributes>
  implements DeanAttributes
{
  public id!: number;
  public institution_id!: number;
  public academic_year_id!: number;
  public full_name!: string;
  public designation?: string;
  public college_assignment?: string;
  public baccalaureate?: string;
  public masters?: string;
  public doctoral?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Dean.init(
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
    designation: DataTypes.STRING(100),
    college_assignment: DataTypes.STRING(255),
    baccalaureate: DataTypes.STRING(255),
    masters: DataTypes.STRING(255),
    doctoral: DataTypes.STRING(255),
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'deans', timestamps: true, underscored: true }
);

export default Dean;
