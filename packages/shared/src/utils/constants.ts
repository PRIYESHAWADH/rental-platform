/**
 * Constants used across the rental platform
 */

// Property-related constants
export const PROPERTY_AMENITIES = [
  { id: 'wifi', name: 'WiFi', category: 'connectivity', icon: 'wifi' },
  { id: 'ac', name: 'Air Conditioning', category: 'comfort', icon: 'snowflake' },
  { id: 'parking', name: 'Parking', category: 'convenience', icon: 'car' },
  { id: 'gym', name: 'Gym', category: 'fitness', icon: 'dumbbell' },
  { id: 'pool', name: 'Swimming Pool', category: 'recreation', icon: 'swimming-pool' },
  { id: 'security', name: '24x7 Security', category: 'safety', icon: 'shield-alt' },
  { id: 'lift', name: 'Elevator/Lift', category: 'convenience', icon: 'elevator' },
  { id: 'power_backup', name: 'Power Backup', category: 'utility', icon: 'bolt' },
  { id: 'water_supply', name: '24x7 Water Supply', category: 'utility', icon: 'water' },
  { id: 'gated_community', name: 'Gated Community', category: 'safety', icon: 'door-closed' },
  { id: 'cctv', name: 'CCTV Surveillance', category: 'safety', icon: 'video' },
  { id: 'garden', name: 'Garden/Park', category: 'recreation', icon: 'tree' },
  { id: 'clubhouse', name: 'Clubhouse', category: 'recreation', icon: 'building' },
  { id: 'children_play_area', name: 'Children Play Area', category: 'recreation', icon: 'child' },
  { id: 'gas_pipeline', name: 'Gas Pipeline', category: 'utility', icon: 'fire' },
  { id: 'rainwater_harvesting', name: 'Rainwater Harvesting', category: 'eco', icon: 'cloud-rain' },
  { id: 'waste_disposal', name: 'Waste Disposal', category: 'utility', icon: 'trash' },
  { id: 'visitor_parking', name: 'Visitor Parking', category: 'convenience', icon: 'parking' },
  { id: 'intercom', name: 'Intercom', category: 'safety', icon: 'phone' },
  { id: 'fire_safety', name: 'Fire Safety', category: 'safety', icon: 'fire-extinguisher' },
];

// Property rules
export const COMMON_PROPERTY_RULES = [
  'No smoking inside the property',
  'No pets allowed',
  'No parties or events',
  'Quiet hours from 10 PM to 6 AM',
  'No subletting without owner permission',
  'Garbage disposal as per society rules',
  'No alterations to property without permission',
  'Tenant responsible for minor repairs',
  'Regular cleaning and maintenance required',
  'Visitors allowed with prior notice',
];

// Indian cities with high rental demand
export const MAJOR_INDIAN_CITIES = [
  { name: 'Bangalore', state: 'Karnataka' },
  { name: 'Mumbai', state: 'Maharashtra' },
  { name: 'Delhi', state: 'Delhi' },
  { name: 'Hyderabad', state: 'Telangana' },
  { name: 'Chennai', state: 'Tamil Nadu' },
  { name: 'Pune', state: 'Maharashtra' },
  { name: 'Kolkata', state: 'West Bengal' },
  { name: 'Ahmedabad', state: 'Gujarat' },
  { name: 'Gurgaon', state: 'Haryana' },
  { name: 'Noida', state: 'Uttar Pradesh' },
];

// Popular localities in Bangalore
export const BANGALORE_LOCALITIES = [
  'Whitefield',
  'Electronic City',
  'HSR Layout',
  'Koramangala',
  'Indiranagar',
  'JP Nagar',
  'Marathahalli',
  'Bannerghatta Road',
  'Sarjapur Road',
  'Hebbal',
  'Yelahanka',
  'Jayanagar',
  'BTM Layout',
  'Bellandur',
  'Banashankari',
];

// Payment-related constants
export const PAYMENT_METHODS = [
  { id: 'credit_card', name: 'Credit Card', icon: 'credit-card' },
  { id: 'debit_card', name: 'Debit Card', icon: 'credit-card' },
  { id: 'upi', name: 'UPI', icon: 'mobile-alt' },
  { id: 'net_banking', name: 'Net Banking', icon: 'university' },
  { id: 'wallet', name: 'Wallet', icon: 'wallet' },
  { id: 'emi', name: 'EMI', icon: 'calendar-alt' },
];

// Subscription plans
export const SUBSCRIPTION_PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    description: 'Essential features for landlords',
    price: 499,
    currency: 'INR',
    interval: 'monthly',
    features: [
      'List up to 3 properties',
      'Basic property analytics',
      'Email support',
      'Standard listing visibility',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Enhanced features for serious landlords',
    price: 999,
    currency: 'INR',
    interval: 'monthly',
    features: [
      'List up to 10 properties',
      'Advanced property analytics',
      'Priority email & phone support',
      'Featured listing placement',
      'Tenant screening tools',
      'Document management',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Complete solution for property management',
    price: 2499,
    currency: 'INR',
    interval: 'monthly',
    features: [
      'Unlimited property listings',
      'Comprehensive analytics & reporting',
      'Priority 24/7 support',
      'Premium listing placement',
      'Advanced tenant screening',
      'Document management & e-signing',
      'Rent collection tools',
      'Maintenance request management',
    ],
  },
];

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh-token',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
  },
  USERS: {
    ME: '/users/me',
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
    CHANGE_PASSWORD: '/users/change-password',
    KYC: '/users/kyc',
  },
  PROPERTIES: {
    LIST: '/properties',
    DETAIL: '/properties/:id',
    CREATE: '/properties',
    UPDATE: '/properties/:id',
    DELETE: '/properties/:id',
    SEARCH: '/properties/search',
    FEATURED: '/properties/featured',
    MY_PROPERTIES: '/properties/my-properties',
    UPLOAD_IMAGE: '/properties/:id/images',
    DELETE_IMAGE: '/properties/:id/images/:imageId',
    UPLOAD_DOCUMENT: '/properties/:id/documents',
    DELETE_DOCUMENT: '/properties/:id/documents/:documentId',
  },
  BOOKINGS: {
    LIST: '/bookings',
    DETAIL: '/bookings/:id',
    CREATE: '/bookings',
    UPDATE: '/bookings/:id',
    CANCEL: '/bookings/:id/cancel',
    MY_BOOKINGS: '/bookings/my-bookings',
  },
  LEASES: {
    LIST: '/leases',
    DETAIL: '/leases/:id',
    CREATE: '/leases',
    UPDATE: '/leases/:id',
    SIGN: '/leases/:id/sign',
    DOWNLOAD: '/leases/:id/download',
  },
  PAYMENTS: {
    LIST: '/payments',
    DETAIL: '/payments/:id',
    CREATE: '/payments',
    CREATE_INTENT: '/payments/create-intent',
    VERIFY: '/payments/verify',
    REFUND: '/payments/:id/refund',
    RECEIPT: '/payments/:id/receipt',
  },
  MAINTENANCE: {
    LIST: '/maintenance',
    DETAIL: '/maintenance/:id',
    CREATE: '/maintenance',
    UPDATE: '/maintenance/:id',
    RESOLVE: '/maintenance/:id/resolve',
  },
  REVIEWS: {
    LIST: '/reviews',
    DETAIL: '/reviews/:id',
    CREATE: '/reviews',
    UPDATE: '/reviews/:id',
    DELETE: '/reviews/:id',
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: '/notifications/:id/read',
    MARK_ALL_READ: '/notifications/read-all',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    PROPERTIES: '/admin/properties',
    BOOKINGS: '/admin/bookings',
    PAYMENTS: '/admin/payments',
    REPORTS: '/admin/reports',
    SETTINGS: '/admin/settings',
  },
};