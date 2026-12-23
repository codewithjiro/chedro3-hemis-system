import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface InstitutionAttributes {
  id: number;
  uii?: string;
  institution_name: string;
  ownership?: string;
  institutional_type?: string;
  street?: string;
  municipality_city?: string;
  province?: string;
  region?: string;
  postal_code?: string;
  telephone?: string;
  fax?: string;
  head_telephone?: string;
  email?: string;
  website?: string;
  year_established?: number;
  sec_registration?: string;
  year_granted?: number;
  year_college_status?: number;
  year_university_status?: number;
  institutional_head_name?: string;
  head_title?: string;
  head_education?: string;
  x_coordinate?: number;
  y_coordinate?: number;
  academic_year_id: number;
  created_at?: Date;
  updated_at?: Date;
}

interface InstitutionCreationAttributes extends Optional<InstitutionAttributes, 'id'> {}

class Institution
  extends Model<InstitutionAttributes, InstitutionCreationAttributes>
  implements InstitutionAttributes
{
  public id!: number;
  public uii?: string;
  public institution_name!: string;
  public ownership?: string;
  public institutional_type?: string;
  public street?: string;
  public municipality_city?: string;
  public province?: string;
  public region?: string;
  public postal_code?: string;
  public telephone?: string;
  public fax?: string;
  public head_telephone?: string;
  public email?: string;
  public website?: string;
  public year_established?: number;
  public sec_registration?: string;
  public year_granted?: number;
  public year_college_status?: number;
  public year_university_status?: number;
  public institutional_head_name?: string;
  public head_title?: string;
  public head_education?: string;
  public x_coordinate?: number;
  public y_coordinate?: number;
  public academic_year_id!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Institution.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    uii: DataTypes.STRING(50),
    institution_name: { type: DataTypes.STRING(255), allowNull: false },
    ownership: DataTypes.STRING(50),
    institutional_type: DataTypes.STRING(50),
    street: DataTypes.STRING(255),
    municipality_city: DataTypes.STRING(100),
    province: DataTypes.STRING(100),
    region: DataTypes.STRING(50),
    postal_code: DataTypes.STRING(20),
    telephone: DataTypes.STRING(50),
    fax: DataTypes.STRING(50),
    head_telephone: DataTypes.STRING(50),
    email: DataTypes.STRING(100),
    website: DataTypes.STRING(255),
    year_established: DataTypes.INTEGER,
    sec_registration: DataTypes.STRING(100),
    year_granted: DataTypes.INTEGER,
    year_college_status: DataTypes.INTEGER,
    year_university_status: DataTypes.INTEGER,
    institutional_head_name: DataTypes.STRING(255),
    head_title: DataTypes.STRING(100),
    head_education: DataTypes.STRING(100),
    x_coordinate: DataTypes.DECIMAL(10, 6),
    y_coordinate: DataTypes.DECIMAL(10, 6),
    academic_year_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'academic_years', key: 'id' },
    },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'institutions',
    timestamps: true,
    underscored: true,
    indexes: [{ fields: ['institution_name'] }, { fields: ['academic_year_id'] }],
  }
);

export default Institution;
