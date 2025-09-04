import { exec } from 'child_process';
import { promisify } from 'util';
import * as readline from 'readline';

const execAsync = promisify(exec);

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Promisify readline question
const question = (query: string): Promise<string> => {
  return new Promise((resolve) => {
    rl.question(query, (answer) => {
      resolve(answer);
    });
  });
};

async function main() {
  try {
    console.log('Pull database schema from existing database');
    console.log('=========================================');
    
    // Get database URL from environment or user input
    let databaseUrl = process.env.DATABASE_URL;
    
    if (!databaseUrl) {
      databaseUrl = await question('Enter database URL (postgresql://username:password@localhost:5432/database): ');
      
      if (!databaseUrl) {
        console.error('Database URL is required!');
        process.exit(1);
      }
    }
    
    // Ask if user wants to overwrite existing schema
    const overwrite = await question('This will overwrite your existing schema.prisma file. Continue? (y/N): ');
    
    if (overwrite.toLowerCase() !== 'y') {
      console.log('Operation cancelled.');
      process.exit(0);
    }
    
    console.log('\nPulling database schema...');
    
    // Run prisma db pull to generate schema from database
    const { stdout, stderr } = await execAsync(`npx prisma db pull`);
    
    if (stderr && !stderr.includes('warning')) {
      console.error('Schema pull error:', stderr);
    } else {
      console.log('Schema pull output:\n', stdout);
      
      // Generate Prisma client
      console.log('\nGenerating Prisma client...');
      const { stdout: genStdout, stderr: genStderr } = await execAsync('npx prisma generate');
      
      if (genStderr && !genStderr.includes('warning')) {
        console.error('Client generation error:', genStderr);
      } else {
        console.log('Client generation output:\n', genStdout);
      }
      
      console.log('\nSchema pull completed successfully!');
    }
    
  } catch (error) {
    console.error('Error pulling schema:', error);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();