import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface InstitutionFormerNameAttributes {
  id: number;
  institution_id: number;
  former_name: string;
  year_used?: number;
}

interface InstitutionFormerNameCreation extends Optional<InstitutionFormerNameAttributes, 'id'> {}

class InstitutionFormerName
  extends Model<InstitutionFormerNameAttributes, InstitutionFormerNameCreation>
  implements InstitutionFormerNameAttributes
{
  public id!: number;
  public institution_id!: number;
  public former_name!: string;
  public year_used?: number;
}

InstitutionFormerName.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    institution_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'institutions', key: 'id' },
    },
    former_name: { type: DataTypes.STRING(255), allowNull: false },
    year_used: DataTypes.INTEGER,
  },
  { sequelize, tableName: 'institution_former_names', timestamps: false }
);

export default InstitutionFormerName;
