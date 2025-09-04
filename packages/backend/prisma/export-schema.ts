import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);
const writeFileAsync = promisify(fs.writeFile);

async function main() {
  try {
    console.log('Exporting database schema...');
    
    // Create exports directory if it doesn't exist
    const exportsDir = path.join(__dirname, 'exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir);
    }
    
    // Get database URL from environment
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    
    // Parse database URL to get connection details
    const url = new URL(databaseUrl.replace('postgresql://', 'http://'));
    const host = url.hostname;
    const port = url.port || '5432';
    const database = url.pathname.substring(1);
    const username = url.username;
    const password = url.password;
    
    // Generate timestamp for filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const schemaFilePath = path.join(exportsDir, `schema-${timestamp}.sql`);
    
    // Export schema using pg_dump
    console.log('Running pg_dump...');
    const pgDumpCommand = `pg_dump -h ${host} -p ${port} -U ${username} -d ${database} --schema-only -f "${schemaFilePath}"`;
    
    // Set PGPASSWORD environment variable for pg_dump
    const env = { ...process.env, PGPASSWORD: password };
    
    const { stdout, stderr } = await execAsync(pgDumpCommand, { env });
    
    if (stderr && !stderr.includes('warning')) {
      console.error('pg_dump error:', stderr);
    } else {
      console.log(`Schema exported successfully to ${schemaFilePath}`);
      
      // Also export Prisma schema as markdown for documentation
      const prismaSchemaPath = path.join(__dirname, 'schema.prisma');
      const prismaSchema = fs.readFileSync(prismaSchemaPath, 'utf8');
      
      const markdownPath = path.join(exportsDir, `schema-${timestamp}.md`);
      await writeFileAsync(markdownPath, `# Database Schema Documentation\n\n\`\`\`prisma\n${prismaSchema}\n\`\`\``);
      
      console.log(`Prisma schema exported as markdown to ${markdownPath}`);
    }
    
    console.log('Schema export completed!');
  } catch (error) {
    console.error('Error exporting schema:', error);
    process.exit(1);
  }
}

main();