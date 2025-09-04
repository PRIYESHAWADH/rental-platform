import client from './client';
import * as propertiesApi from './properties';
import * as bookingsApi from './bookings';
import * as usersApi from './users';

// Export all API modules
export {
  client as apiClient,
  propertiesApi,
  bookingsApi,
  usersApi,
};

// Export types
export type { User } from './users';