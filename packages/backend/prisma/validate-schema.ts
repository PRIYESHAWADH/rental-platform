import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function main() {
  try {
    console.log('Validating Prisma schema...');
    
    // Run prisma validate to check schema for errors
    const { stdout, stderr } = await execAsync('npx prisma validate');
    
    if (stderr && !stderr.includes('warning')) {
      console.error('Validation error:', stderr);
      process.exit(1);
    } else {
      console.log('Validation output:\n', stdout);
      console.log('\nSchema validation completed successfully!');
      
      // Check for potential issues and best practices
      await checkBestPractices();
    }
    
  } catch (error) {
    console.error('Error validating schema:', error);
    process.exit(1);
  }
}

async function checkBestPractices() {
  try {
    console.log('\nChecking schema for best practices...');
    
    // Read schema file
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, 'schema.prisma');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Check for common issues
    const issues = [];
    
    // Check for models without IDs
    const modelMatches = schema.match(/model\s+\w+\s+\{[^\}]+\}/g) || [];
    for (const modelMatch of modelMatches) {
      const modelName = modelMatch.match(/model\s+(\w+)/)![1];
      if (!modelMatch.includes('@id') && !modelMatch.includes('@@id')) {
        issues.push(`Model '${modelName}' doesn't have an ID field (@id or @@id).`);
      }
    }
    
    // Check for missing relations
    const relationMatches = schema.match(/@relation\([^\)]+\)/g) || [];
    for (const relationMatch of relationMatches) {
      if (!relationMatch.includes('references:')) {
        issues.push(`Relation ${relationMatch} doesn't explicitly specify 'references:'.`);
      }
    }
    
    // Check for missing onDelete/onUpdate
    for (const relationMatch of relationMatches) {
      if (!relationMatch.includes('onDelete:') && !relationMatch.includes('onUpdate:')) {
        issues.push(`Relation ${relationMatch} doesn't specify 'onDelete:' or 'onUpdate:' behavior.`);
      }
    }
    
    // Check for missing indexes on foreign keys
    const foreignKeyMatches = schema.match(/\w+\s+\w+\s+@relation\([^\)]+\)/g) || [];
    for (const fkMatch of foreignKeyMatches) {
      const fieldName = fkMatch.match(/\w+\s+(\w+)\s+@relation/)![1];
      if (!schema.includes(`@@index([${fieldName}])`)) {
        issues.push(`Foreign key field '${fieldName}' doesn't have an index.`);
      }
    }
    
    // Report issues
    if (issues.length > 0) {
      console.log('\nPotential issues found:');
      issues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });
      console.log('\nThese are suggestions for best practices and may not be errors.');
    } else {
      console.log('No potential issues found. Schema follows best practices!');
    }
    
  } catch (error) {
    console.error('Error checking best practices:', error);
  }
}

main();