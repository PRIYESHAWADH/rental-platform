import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function main() {
  try {
    console.log('Deploying database migrations to production...');
    
    // Check if we're in production environment
    const nodeEnv = process.env.NODE_ENV || 'development';
    console.log(`Current environment: ${nodeEnv}`);
    
    if (nodeEnv !== 'production') {
      console.warn('Warning: You are not in production environment!');
      const proceed = await confirmProceed();
      if (!proceed) {
        console.log('Migration deployment cancelled.');
        process.exit(0);
      }
    }
    
    // Run prisma migrate deploy (safe for production)
    console.log('Running prisma migrate deploy...');
    const { stdout, stderr } = await execAsync('npx prisma migrate deploy');
    
    if (stderr && !stderr.includes('warning')) {
      console.error('Migration deployment error:', stderr);
    } else {
      console.log('Migration deployment output:\n', stdout);
      
      // Generate Prisma client
      console.log('\nGenerating Prisma client...');
      const { stdout: genStdout, stderr: genStderr } = await execAsync('npx prisma generate');
      
      if (genStderr && !genStderr.includes('warning')) {
        console.error('Client generation error:', genStderr);
      } else {
        console.log('Client generation output:\n', genStdout);
      }
      
      console.log('\nMigration deployment completed successfully!');
    }
    
  } catch (error) {
    console.error('Error deploying migrations:', error);
    process.exit(1);
  }
}

// Helper function to confirm proceeding with deployment
async function confirmProceed(): Promise<boolean> {
  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  return new Promise((resolve) => {
    readline.question('Do you want to proceed with deployment? (y/N): ', (answer: string) => {
      readline.close();
      resolve(answer.toLowerCase() === 'y');
    });
  });
}

main();