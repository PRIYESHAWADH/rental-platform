import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Resetting database...');
    
    // Confirm reset in production environments
    if (process.env.NODE_ENV === 'production') {
      console.error('ERROR: Cannot reset database in production environment!');
      process.exit(1);
    }
    
    // Drop the database schema
    console.log('Dropping database schema...');
    await prisma.$executeRawUnsafe(`DROP SCHEMA public CASCADE;`);
    await prisma.$executeRawUnsafe(`CREATE SCHEMA public;`);
    
    // Run migrations to recreate the schema
    console.log('Recreating database schema...');
    const { stdout: migrateStdout, stderr: migrateStderr } = await execAsync('npx prisma migrate deploy');
    
    if (migrateStderr) {
      console.error('Migration error:', migrateStderr);
    } else {
      console.log('Migration output:', migrateStdout);
    }
    
    // Seed the database
    console.log('Seeding database...');
    const { stdout: seedStdout, stderr: seedStderr } = await execAsync('npm run db:seed');
    
    if (seedStderr) {
      console.error('Seeding error:', seedStderr);
    } else {
      console.log('Seeding output:', seedStdout);
    }
    
    console.log('Database reset completed successfully!');
  } catch (error) {
    console.error('Error resetting database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();