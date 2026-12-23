import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface GraduateAttributes {
  id: number;
  program_id: number;
  male: number;
  female: number;
  total: number;
  created_at?: Date;
  updated_at?: Date;
}

interface GraduateCreationAttributes extends Optional<GraduateAttributes, 'id'> {}

class Graduate
  extends Model<GraduateAttributes, GraduateCreationAttributes>
  implements GraduateAttributes
{
  public id!: number;
  public program_id!: number;
  public male!: number;
  public female!: number;
  public total!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Graduate.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    program_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'programs', key: 'id' },
    },
    male: { type: DataTypes.INTEGER, defaultValue: 0 },
    female: { type: DataTypes.INTEGER, defaultValue: 0 },
    total: { type: DataTypes.INTEGER, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'graduates',
    timestamps: true,
    underscored: true,
    indexes: [{ unique: true, fields: ['program_id'] }],
  }
);

export default Graduate;
