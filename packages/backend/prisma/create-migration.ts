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
    console.log('Create a new database migration');
    console.log('==============================');
    
    // Get migration name from user
    const migrationName = await question('Enter migration name (e.g., add_user_fields): ');
    
    if (!migrationName) {
      console.error('Migration name is required!');
      process.exit(1);
    }
    
    // Format migration name (replace spaces with underscores, lowercase)
    const formattedName = migrationName.toLowerCase().replace(/\s+/g, '_');
    
    console.log(`\nCreating migration: ${formattedName}...`);
    
    // Run prisma migrate dev with the migration name
    const { stdout, stderr } = await execAsync(`npx prisma migrate dev --name ${formattedName}`);
    
    if (stderr && !stderr.includes('warning')) {
      console.error('Migration error:', stderr);
    } else {
      console.log('Migration output:\n', stdout);
      console.log('\nMigration created successfully!');
    }
    
  } catch (error) {
    console.error('Error creating migration:', error);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();