/**
 * One-off script: delete consolidated data for academic year 2024-2025.
 * Run from backend folder: npx ts-node -r dotenv/config scripts/delete-consolidated-2024-2025.ts
 */
import dotenv from 'dotenv';
dotenv.config();

import sequelize from '../src/config/database';
import { AcademicYear, ConsolidatedData } from '../src/models';

async function main() {
  const yearLabel = '2024-2025';
  const ay = await AcademicYear.findOne({ where: { year_label: yearLabel } });
  if (!ay) {
    console.log(`Academic year "${yearLabel}" not found. Nothing to delete.`);
    process.exit(0);
    return;
  }
  const deleted = await ConsolidatedData.destroy({
    where: { academic_year_id: ay.id },
  });
  console.log(`Deleted ${deleted} consolidated record(s) for ${yearLabel} (academic_year_id=${ay.id}).`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
