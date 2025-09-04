import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Checking database connection...');
    
    // Try to connect to the database
    await prisma.$connect();
    
    // Run a simple query to verify connection
    const userCount = await prisma.user.count();
    console.log(`Connection successful! Found ${userCount} users in the database.`);
    
    // Check other main tables
    const propertyCount = await prisma.property.count();
    console.log(`Found ${propertyCount} properties in the database.`);
    
    const bookingCount = await prisma.booking.count();
    console.log(`Found ${bookingCount} bookings in the database.`);
    
    console.log('Database connection check completed successfully!');
  } catch (error) {
    console.error('Error connecting to the database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();