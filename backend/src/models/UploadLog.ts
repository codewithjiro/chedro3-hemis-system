import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface UploadLogAttributes {
  id: number;
  institution_id?: number;
  academic_year_id: number;
  form_type: string;
  file_name?: string;
  upload_status?: string;
  records_processed: number;
  error_message?: string;
  uploaded_by?: string;
  uploaded_at?: Date;
}

interface UploadLogCreationAttributes extends Optional<UploadLogAttributes, 'id'> {}

class UploadLog
  extends Model<UploadLogAttributes, UploadLogCreationAttributes>
  implements UploadLogAttributes
{
  public id!: number;
  public institution_id?: number;
  public academic_year_id!: number;
  public form_type!: string;
  public file_name?: string;
  public upload_status?: string;
  public records_processed!: number;
  public error_message?: string;
  public uploaded_by?: string;
  public readonly uploaded_at!: Date;
}

UploadLog.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    institution_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'institutions', key: 'id' },
    },
    academic_year_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'academic_years', key: 'id' },
    },
    form_type: { type: DataTypes.STRING(50), allowNull: false },
    file_name: DataTypes.STRING(255),
    upload_status: DataTypes.STRING(50),
    records_processed: { type: DataTypes.INTEGER, defaultValue: 0 },
    error_message: DataTypes.TEXT,
    uploaded_by: DataTypes.STRING(100),
    uploaded_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'upload_logs',
    timestamps: false,
    indexes: [{ fields: ['uploaded_at'] }, { fields: ['form_type'] }],
  }
);

export default UploadLog;
