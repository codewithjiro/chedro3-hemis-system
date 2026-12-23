import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface ConsolidatedDataAttributes {
  id: number;
  academic_year_id: number;
  hei_type: string;
  uii: string;
  institution_name: string;
  street: string;
  municipality_city: string;
  province: string;
  faculty_count: number;
  degree_type: string;
  program_name: string;
  program_code: string;
  major_name: string;
  major_code: string;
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
  total_enrollment: number;
  graduates_male: number;
  graduates_female: number;
  total_graduates: number;
  created_at?: Date;
  updated_at?: Date;
}

interface ConsolidatedDataCreationAttributes extends Optional<ConsolidatedDataAttributes, 'id' | 'created_at' | 'updated_at'> {}

class ConsolidatedData
  extends Model<ConsolidatedDataAttributes, ConsolidatedDataCreationAttributes>
  implements ConsolidatedDataAttributes
{
  public id!: number;
  public academic_year_id!: number;
  public hei_type!: string;
  public uii!: string;
  public institution_name!: string;
  public street!: string;
  public municipality_city!: string;
  public province!: string;
  public faculty_count!: number;
  public degree_type!: string;
  public program_name!: string;
  public program_code!: string;
  public major_name!: string;
  public major_code!: string;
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
  public total_enrollment!: number;
  public graduates_male!: number;
  public graduates_female!: number;
  public total_graduates!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

const stringCol = (len: number) => ({ type: DataTypes.STRING(len), allowNull: true, defaultValue: '' });
const intCol = () => ({ type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 });

ConsolidatedData.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    academic_year_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'academic_years', key: 'id' },
    },
    hei_type: stringCol(50),
    uii: stringCol(50),
    institution_name: { type: DataTypes.STRING(255), allowNull: false },
    street: stringCol(255),
    municipality_city: stringCol(100),
    province: stringCol(100),
    faculty_count: intCol(),
    degree_type: stringCol(50),
    program_name: { type: DataTypes.STRING(255), allowNull: false },
    program_code: stringCol(10),
    major_name: stringCol(255),
    major_code: stringCol(10),
    new_students_male: intCol(),
    new_students_female: intCol(),
    first_year_old_male: intCol(),
    first_year_old_female: intCol(),
    second_year_male: intCol(),
    second_year_female: intCol(),
    third_year_male: intCol(),
    third_year_female: intCol(),
    fourth_year_male: intCol(),
    fourth_year_female: intCol(),
    fifth_year_male: intCol(),
    fifth_year_female: intCol(),
    sixth_year_male: intCol(),
    sixth_year_female: intCol(),
    seventh_year_male: intCol(),
    seventh_year_female: intCol(),
    subtotal_male: intCol(),
    subtotal_female: intCol(),
    total_enrollment: intCol(),
    graduates_male: intCol(),
    graduates_female: intCol(),
    total_graduates: intCol(),
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'consolidated_data',
    timestamps: true,
    underscored: true,
    indexes: [{ fields: ['academic_year_id'] }],
  }
);

export default ConsolidatedData;
