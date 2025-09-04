import { PrismaClient, UserRole, UserStatus, KYCStatus, PropertyType, PropertyStatus, ListingType, BookingStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean up existing data
  await cleanDatabase();

  // Create admin user
  const adminUser = await createAdminUser();
  
  // Create landlord users
  const landlords = await createLandlords(3);
  
  // Create tenant users
  const tenants = await createTenants(5);
  
  // Create properties for landlords
  const properties = await createProperties(landlords);
  
  // Create bookings for properties
  await createBookings(properties, tenants);
  
  // Create subscription plans
  await createSubscriptionPlans();
  
  console.log('Seeding completed successfully!');
}

async function cleanDatabase() {
  // Delete all records in reverse order of dependencies
  await prisma.auditLog.deleteMany({});
  await prisma.consentLog.deleteMany({});
  await prisma.maintenanceRequest.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.subscription.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.rentalApplication.deleteMany({});
  await prisma.lease.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.propertyDocument.deleteMany({});
  await prisma.propertyImage.deleteMany({});
  await prisma.property.deleteMany({});
  await prisma.propertyLocation.deleteMany({});
  await prisma.supportProfile.deleteMany({});
  await prisma.adminProfile.deleteMany({});
  await prisma.landlordProfile.deleteMany({});
  await prisma.tenantProfile.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.subscriptionPlan.deleteMany({});
}

async function createAdminUser() {
  const passwordHash = await bcrypt.hash('Admin@123', 10);
  
  const admin = await prisma.user.create({
    data: {
      email: 'admin@rentalplatform.com',
      passwordHash,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      firstName: 'System',
      lastName: 'Admin',
      phone: '+919876543210',
      emailVerified: true,
      phoneVerified: true,
      kycStatus: KYCStatus.VERIFIED,
      admin: {
        create: {
          department: 'Administration',
          designation: 'System Administrator',
          permissions: ['ALL_PERMISSIONS']
        }
      }
    },
    include: {
      admin: true
    }
  });
  
  console.log(`Created admin user: ${admin.email}`);
  return admin;
}

async function createLandlords(count: number) {
  const landlords = [];
  const passwordHash = await bcrypt.hash('Landlord@123', 10);
  
  for (let i = 1; i <= count; i++) {
    const landlord = await prisma.user.create({
      data: {
        email: `landlord${i}@example.com`,
        passwordHash,
        role: UserRole.LANDLORD,
        status: UserStatus.ACTIVE,
        firstName: `Landlord`,
        lastName: `${i}`,
        phone: `+9198765432${i}`,
        emailVerified: true,
        phoneVerified: true,
        kycStatus: KYCStatus.VERIFIED,
        landlord: {
          create: {
            companyName: i % 2 === 0 ? `Property Solutions ${i}` : null,
            panNumber: `ABCDE${i}234F`,
            bankName: 'HDFC Bank',
            accountNumber: `9876543210${i}`,
            ifscCode: 'HDFC0001234',
            accountHolderName: `Landlord ${i}`,
            verificationStatus: KYCStatus.VERIFIED
          }
        }
      },
      include: {
        landlord: true
      }
    });
    
    landlords.push(landlord);
    console.log(`Created landlord: ${landlord.email}`);
  }
  
  return landlords;
}

async function createTenants(count: number) {
  const tenants = [];
  const passwordHash = await bcrypt.hash('Tenant@123', 10);
  
  for (let i = 1; i <= count; i++) {
    const tenant = await prisma.user.create({
      data: {
        email: `tenant${i}@example.com`,
        passwordHash,
        role: UserRole.TENANT,
        status: UserStatus.ACTIVE,
        firstName: `Tenant`,
        lastName: `${i}`,
        phone: `+9199876543${i}`,
        emailVerified: true,
        phoneVerified: true,
        kycStatus: i <= 3 ? KYCStatus.VERIFIED : KYCStatus.PENDING,
        tenant: {
          create: {
            employmentStatus: ['Employed', 'Self-employed', 'Student'][i % 3],
            employerName: i % 3 === 0 ? null : `Company ${i}`,
            monthlyIncome: i % 3 === 2 ? null : 50000 + (i * 10000),
            preferredLocations: ['Koramangala', 'Indiranagar', 'HSR Layout'],
            preferredPropertyTypes: ['APARTMENT', 'VILLA'],
            budgetMin: 15000,
            budgetMax: 40000,
            moveInDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
            leaseTermPreference: '12 months'
          }
        }
      },
      include: {
        tenant: true
      }
    });
    
    tenants.push(tenant);
    console.log(`Created tenant: ${tenant.email}`);
  }
  
  return tenants;
}

async function createProperties(landlords: any[]) {
  const properties = [];
  const cities = ['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai'];
  const localities = {
    'Bangalore': ['Koramangala', 'Indiranagar', 'HSR Layout', 'Whitefield', 'Electronic City'],
    'Mumbai': ['Andheri', 'Bandra', 'Powai', 'Worli', 'Juhu'],
    'Delhi': ['Connaught Place', 'Hauz Khas', 'Dwarka', 'Saket', 'Rohini'],
    'Hyderabad': ['Hitech City', 'Gachibowli', 'Banjara Hills', 'Jubilee Hills', 'Madhapur'],
    'Chennai': ['T Nagar', 'Adyar', 'Anna Nagar', 'Velachery', 'Porur']
  };
  
  const propertyTypes = [PropertyType.APARTMENT, PropertyType.HOUSE, PropertyType.VILLA, PropertyType.STUDIO];
  const listingTypes = [ListingType.RENT, ListingType.LEASE];
  
  for (let i = 0; i < 10; i++) {
    const landlord = landlords[i % landlords.length];
    const city = cities[i % cities.length];
    const locality = localities[city][i % localities[city].length];
    const propertyType = propertyTypes[i % propertyTypes.length];
    const listingType = listingTypes[i % listingTypes.length];
    const bedrooms = propertyType === PropertyType.STUDIO ? 0 : 1 + (i % 4);
    const bathrooms = Math.max(1, Math.floor(bedrooms / 2));
    
    // Create property location
    const location = await prisma.propertyLocation.create({
      data: {
        address: `${123 + i}, ${locality} Main Road`,
        locality,
        city,
        state: city === 'Bangalore' ? 'Karnataka' : 
               city === 'Mumbai' ? 'Maharashtra' : 
               city === 'Delhi' ? 'Delhi' : 
               city === 'Hyderabad' ? 'Telangana' : 'Tamil Nadu',
        country: 'India',
        postalCode: `${560000 + i}`,
        latitude: 12.9716 + (i * 0.01),
        longitude: 77.5946 + (i * 0.01),
        landmark: `Near ${locality} Park`
      }
    });
    
    // Create property
    const property = await prisma.property.create({
      data: {
        ownerId: landlord.id,
        title: `${bedrooms}BHK ${propertyType} in ${locality}, ${city}`,
        description: `Beautiful ${bedrooms}BHK ${propertyType.toLowerCase()} available for ${listingType.toLowerCase()} in ${locality}, ${city}. The property is well-maintained and has all modern amenities.`,
        propertyType,
        listingType,
        status: PropertyStatus.PUBLISHED,
        price: 15000 + (bedrooms * 5000) + (i * 1000),
        securityDeposit: (15000 + (bedrooms * 5000) + (i * 1000)) * 2, // 2 months rent
        maintenanceFee: 2000 + (i * 200),
        availableFrom: new Date(Date.now() + (i * 2 * 24 * 60 * 60 * 1000)), // Staggered availability
        minLeaseDuration: 11,
        maxLeaseDuration: 24,
        furnished: i % 3 === 0,
        furnishingDetails: i % 3 === 0 ? 'Fully furnished with sofa, bed, wardrobe, refrigerator, washing machine, and TV.' : null,
        builtUpArea: 800 + (bedrooms * 200) + (i * 50),
        carpetArea: (800 + (bedrooms * 200) + (i * 50)) * 0.8,
        bedrooms,
        bathrooms,
        balconies: i % 3,
        floors: 1 + (i % 10),
        floorNumber: i % 5,
        carParking: i % 2,
        twoWheelerParking: 1,
        petFriendly: i % 4 === 0,
        nonVegAllowed: i % 5 !== 0,
        bachelorsAllowed: i % 3 !== 0,
        familiesAllowed: true,
        preferredTenants: i % 3 === 0 ? 'Families only' : i % 3 === 1 ? 'Working professionals' : null,
        amenities: [
          'WATER_SUPPLY',
          'POWER_BACKUP',
          'LIFT',
          'SECURITY',
          'PARKING',
          ...(i % 2 === 0 ? ['SWIMMING_POOL', 'GYM'] : []),
          ...(i % 3 === 0 ? ['CLUBHOUSE', 'CHILDREN_PLAY_AREA'] : [])
        ],
        rules: [
          'NO_SMOKING',
          'NO_LOUD_MUSIC_AFTER_10PM',
          ...(i % 2 === 0 ? ['NO_OVERNIGHT_GUESTS'] : [])
        ],
        nearbyPlaces: [
          `${locality} Metro Station - 1km`,
          `${locality} Market - 0.5km`,
          `City Hospital - 2km`,
          `International School - 1.5km`
        ],
        locationId: location.id
      }
    });
    
    // Create property images
    const imageCount = 3 + (i % 3); // 3-5 images per property
    for (let j = 0; j < imageCount; j++) {
      await prisma.propertyImage.create({
        data: {
          propertyId: property.id,
          url: `https://example.com/properties/${property.id}/image${j + 1}.jpg`,
          caption: j === 0 ? 'Exterior View' : 
                  j === 1 ? 'Living Room' : 
                  j === 2 ? 'Kitchen' : 
                  j === 3 ? 'Master Bedroom' : 'Bathroom',
          isPrimary: j === 0,
          order: j
        }
      });
    }
    
    // Create property documents
    await prisma.propertyDocument.create({
      data: {
        propertyId: property.id,
        documentType: 'ownership_proof',
        url: `https://example.com/properties/${property.id}/ownership_proof.pdf`,
        name: 'Ownership Proof',
        description: 'Property ownership document',
        verificationStatus: 'VERIFIED'
      }
    });
    
    properties.push(property);
    console.log(`Created property: ${property.title}`);
  }
  
  return properties;
}

async function createBookings(properties: any[], tenants: any[]) {
  // Create bookings for some properties
  for (let i = 0; i < 5; i++) {
    const property = properties[i];
    const tenant = tenants[i % tenants.length];
    const moveInDate = new Date(Date.now() + (i * 5 * 24 * 60 * 60 * 1000)); // Staggered move-in dates
    const duration = 11 + (i % 2); // 11 or 12 months
    const moveOutDate = new Date(moveInDate);
    moveOutDate.setMonth(moveOutDate.getMonth() + duration);
    
    const booking = await prisma.booking.create({
      data: {
        propertyId: property.id,
        tenantId: tenant.id,
        status: i < 3 ? BookingStatus.CONFIRMED : BookingStatus.PENDING,
        moveInDate,
        moveOutDate,
        duration,
        totalAmount: property.price * duration,
        securityDeposit: property.securityDeposit,
        paymentStatus: i < 2 ? 'COMPLETED' : i < 4 ? 'PARTIAL' : 'PENDING',
        notes: i % 2 === 0 ? 'Special request: Deep cleaning before move-in' : null
      }
    });
    
    // Create lease for confirmed bookings
    if (i < 3) {
      await prisma.lease.create({
        data: {
          bookingId: booking.id,
          leaseNumber: `LEASE-${100000 + i}`,
          status: 'ACTIVE',
          startDate: moveInDate,
          endDate: moveOutDate,
          monthlyRent: property.price,
          securityDeposit: property.securityDeposit,
          maintenanceFee: property.maintenanceFee || 0,
          rentDueDay: 5, // 5th of every month
          noticePeriod: 60, // 60 days
          terms: 'Standard lease terms apply. Rent to be paid by 5th of every month. Security deposit will be refunded after deducting any damages.',
          documentUrl: `https://example.com/leases/lease-${100000 + i}.pdf`,
          signedByTenant: true,
          signedByLandlord: true
        }
      });
    }
    
    // Create rental application
    await prisma.rentalApplication.create({
      data: {
        bookingId: booking.id,
        tenantProfileId: tenant.tenant.id,
        status: i < 3 ? 'APPROVED' : i < 4 ? 'PENDING' : 'REJECTED',
        reviewDate: i < 4 ? new Date() : null,
        reviewedBy: i < 4 ? 'admin@rentalplatform.com' : null,
        rejectionReason: i === 4 ? 'Incomplete documentation' : null,
        notes: i % 2 === 0 ? 'Good tenant profile with stable income' : null,
        employmentDetails: JSON.stringify({
          company: tenant.tenant.employerName || 'Self-employed',
          position: 'Senior Professional',
          income: tenant.tenant.monthlyIncome || 40000
        }),
        incomeProofUrl: `https://example.com/applications/${booking.id}/income_proof.pdf`,
        identityProofUrl: `https://example.com/applications/${booking.id}/identity_proof.pdf`,
        additionalDocuments: [
          `https://example.com/applications/${booking.id}/additional1.pdf`,
          `https://example.com/applications/${booking.id}/additional2.pdf`
        ]
      }
    });
    
    // Create payments for bookings
    if (i < 4) { // Create payments for all except rejected applications
      const paymentCount = i < 2 ? 2 : 1; // Complete payments have 2 transactions, partial have 1
      
      for (let j = 0; j < paymentCount; j++) {
        await prisma.payment.create({
          data: {
            bookingId: booking.id,
            userId: tenant.id,
            amount: j === 0 ? property.securityDeposit : property.price,
            status: 'COMPLETED',
            paymentType: j === 0 ? 'SECURITY_DEPOSIT' : 'RENT',
            paymentMethod: 'UPI',
            paymentGateway: 'RAZORPAY',
            transactionId: `TXN-${100000 + i}-${j}`,
            gatewayPaymentId: `pay_${Date.now()}${i}${j}`,
            gatewayOrderId: `order_${Date.now()}${i}${j}`,
            receiptUrl: `https://example.com/receipts/receipt-${100000 + i}-${j}.pdf`,
            paidDate: new Date()
          }
        });
      }
    }
    
    console.log(`Created booking for property: ${property.title} by tenant: ${tenant.email}`);
  }
}

async function createSubscriptionPlans() {
  const plans = [
    {
      name: 'Basic Landlord',
      description: 'Essential features for individual landlords',
      price: 499,
      duration: 30, // 1 month
      features: [
        'List up to 3 properties',
        'Basic tenant screening',
        'Standard lease templates',
        'Email support'
      ],
      userRole: UserRole.LANDLORD
    },
    {
      name: 'Premium Landlord',
      description: 'Advanced features for professional landlords',
      price: 999,
      duration: 30, // 1 month
      features: [
        'Unlimited property listings',
        'Advanced tenant screening',
        'Custom lease templates',
        'Priority support',
        'Rent collection tools',
        'Property analytics'
      ],
      userRole: UserRole.LANDLORD
    },
    {
      name: 'Basic Tenant',
      description: 'Essential features for tenants',
      price: 199,
      duration: 30, // 1 month
      features: [
        'Verified property access',
        'Direct landlord contact',
        'Rental application tracking',
        'Email support'
      ],
      userRole: UserRole.TENANT
    },
    {
      name: 'Premium Tenant',
      description: 'Advanced features for serious tenants',
      price: 499,
      duration: 30, // 1 month
      features: [
        'Priority property access',
        'Background check included',
        'Rental application tracking',
        'Priority support',
        'Rent payment tools',
        'Moving assistance'
      ],
      userRole: UserRole.TENANT
    }
  ];
  
  for (const plan of plans) {
    await prisma.subscriptionPlan.create({
      data: plan
    });
    console.log(`Created subscription plan: ${plan.name}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });