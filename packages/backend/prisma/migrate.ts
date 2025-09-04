import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Running Prisma migrations...');
    
    // Run Prisma migrations
    const { stdout: migrateStdout, stderr: migrateStderr } = await execAsync('npx prisma migrate dev --name init');
    
    if (migrateStderr) {
      console.error('Migration error:', migrateStderr);
    } else {
      console.log('Migration output:', migrateStdout);
    }
    
    console.log('Generating Prisma client...');
    
    // Generate Prisma client
    const { stdout: generateStdout, stderr: generateStderr } = await execAsync('npx prisma generate');
    
    if (generateStderr) {
      console.error('Client generation error:', generateStderr);
    } else {
      console.log('Client generation output:', generateStdout);
    }
    
    console.log('Database setup completed successfully!');
  } catch (error) {
    console.error('Error setting up database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();