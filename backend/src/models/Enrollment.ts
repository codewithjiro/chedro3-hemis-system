import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface EnrollmentAttributes {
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
  created_at?: Date;
  updated_at?: Date;
}

interface EnrollmentCreationAttributes extends Optional<EnrollmentAttributes, 'id'> {}

class Enrollment
  extends Model<EnrollmentAttributes, EnrollmentCreationAttributes>
  implements EnrollmentAttributes
{
  public id!: number;
  public program_id!: number;
  public new_students_male!: number;
  public new_students_female!: number;
  public first_year_old_male!: number;
  public first_year_old_female!: number;
  public second_year_male!: number;
  public second_year_female!: number;
  public third_year_male!: number;
  public third_year_female!: number;
  public fourth_year_male!: number;
  public fourth_year_female!: number;
  public fifth_year_male!: number;
  public fifth_year_female!: number;
  public sixth_year_male!: number;
  public sixth_year_female!: number;
  public seventh_year_male!: number;
  public seventh_year_female!: number;
  public subtotal_male!: number;
  public subtotal_female!: number;
  public total!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Enrollment.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    program_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'programs', key: 'id' },
    },
    new_students_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    new_students_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    first_year_old_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    first_year_old_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    second_year_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    second_year_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    third_year_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    third_year_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    fourth_year_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    fourth_year_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    fifth_year_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    fifth_year_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    sixth_year_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    sixth_year_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    seventh_year_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    seventh_year_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    subtotal_male: { type: DataTypes.INTEGER, defaultValue: 0 },
    subtotal_female: { type: DataTypes.INTEGER, defaultValue: 0 },
    total: { type: DataTypes.INTEGER, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'enrollments',
    timestamps: true,
    underscored: true,
    indexes: [{ unique: true, fields: ['program_id'] }],
  }
);

export default Enrollment;
