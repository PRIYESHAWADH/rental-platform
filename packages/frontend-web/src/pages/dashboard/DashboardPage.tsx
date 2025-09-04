import { useState } from 'react'
import { Link } from 'react-router-dom'

// Mock user data - will be replaced with actual user data from API/state
const MOCK_USER = {
  id: 'user123',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '+1 (555) 123-4567',
  avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  memberSince: 'January 2023',
  role: 'tenant' // or 'landlord'
}

// Mock properties data - will be replaced with API data
const MOCK_PROPERTIES = [
  {
    id: '1',
    title: 'Modern Downtown Apartment',
    location: 'Downtown, City Center',
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YXBhcnRtZW50fGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60',
    price: 1200,
    leaseEnd: '2023-12-31',
    propertyType: 'Apartment'
  },
  {
    id: '2',
    title: 'Cozy Suburban House',
    location: 'Pleasant Valley, Suburbia',
    status: 'pending',
    imageUrl: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8aG91c2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    price: 1800,
    leaseEnd: '2024-06-30',
    propertyType: 'House'
  }
]

// Mock bookmarks data
const MOCK_BOOKMARKS = [
  {
    id: '3',
    title: 'Luxury Beachfront Villa',
    location: 'Oceanview Drive, Beachside',
    imageUrl: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dmlsbGF8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    price: 3500,
    propertyType: 'Villa'
  },
  {
    id: '4',
    title: 'Charming Studio in Arts District',
    location: 'Arts District, Downtown',
    imageUrl: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8c3R1ZGlvJTIwYXBhcnRtZW50fGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60',
    price: 950,
    propertyType: 'Studio'
  }
]

// Mock payment history
const MOCK_PAYMENTS = [
  {
    id: 'pay1',
    date: '2023-07-01',
    amount: 1200,
    status: 'completed',
    property: 'Modern Downtown Apartment',
    paymentMethod: 'Credit Card (****4567)'
  },
  {
    id: 'pay2',
    date: '2023-06-01',
    amount: 1200,
    status: 'completed',
    property: 'Modern Downtown Apartment',
    paymentMethod: 'Credit Card (****4567)'
  },
  {
    id: 'pay3',
    date: '2023-05-01',
    amount: 1200,
    status: 'completed',
    property: 'Modern Downtown Apartment',
    paymentMethod: 'Bank Transfer'
  }
]

// Dashboard tabs
type TabType = 'overview' | 'properties' | 'bookmarks' | 'payments' | 'settings'

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [user] = useState(MOCK_USER)
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">My Dashboard</h1>
      
      {/* Dashboard navigation */}
      <div className="mb-8 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${activeTab === 'overview' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('properties')}
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${activeTab === 'properties' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
          >
            My Properties
          </button>
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${activeTab === 'bookmarks' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
          >
            Saved Properties
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${activeTab === 'payments' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
          >
            Payment History
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${activeTab === 'settings' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
          >
            Account Settings
          </button>
        </nav>
      </div>
      
      {/* Tab content */}
      <div>
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {/* User profile summary */}
            <div className="mb-8 rounded-lg bg-white p-6 shadow-md">
              <div className="flex flex-col items-center sm:flex-row sm:items-start">
                <div className="mb-4 sm:mb-0 sm:mr-6">
                  <img 
                    src={user.avatar} 
                    alt={`${user.firstName} ${user.lastName}`} 
                    className="h-24 w-24 rounded-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{user.firstName} {user.lastName}</h2>
                  <p className="text-gray-600">{user.email}</p>
                  <p className="text-gray-600">{user.phone}</p>
                  <p className="mt-2 text-sm text-gray-500">Member since {user.memberSince}</p>
                  <div className="mt-4">
                    <button className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
                      Edit Profile
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Quick stats */}
            <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg bg-white p-6 shadow-md">
                <h3 className="text-lg font-semibold">Active Rentals</h3>
                <p className="mt-2 text-3xl font-bold text-primary-600">1</p>
                <p className="mt-1 text-sm text-gray-500">Current active rental properties</p>
              </div>
              
              <div className="rounded-lg bg-white p-6 shadow-md">
                <h3 className="text-lg font-semibold">Saved Properties</h3>
                <p className="mt-2 text-3xl font-bold text-primary-600">2</p>
                <p className="mt-1 text-sm text-gray-500">Properties you've bookmarked</p>
              </div>
              
              <div className="rounded-lg bg-white p-6 shadow-md">
                <h3 className="text-lg font-semibold">Next Payment</h3>
                <p className="mt-2 text-3xl font-bold text-primary-600">$1,200</p>
                <p className="mt-1 text-sm text-gray-500">Due on August 1, 2023</p>
              </div>
              
              <div className="rounded-lg bg-white p-6 shadow-md">
                <h3 className="text-lg font-semibold">Notifications</h3>
                <p className="mt-2 text-3xl font-bold text-primary-600">3</p>
                <p className="mt-1 text-sm text-gray-500">Unread notifications</p>
              </div>
            </div>
            
            {/* Recent activity */}
            <div className="rounded-lg bg-white p-6 shadow-md">
              <h3 className="mb-4 text-lg font-semibold">Recent Activity</h3>
              <div className="space-y-4">
                <div className="flex items-center border-l-4 border-green-500 bg-green-50 p-4">
                  <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-500">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium">Payment Successful</p>
                    <p className="text-sm text-gray-600">Your rent payment of $1,200 was processed successfully.</p>
                    <p className="text-xs text-gray-500">July 1, 2023</p>
                  </div>
                </div>
                
                <div className="flex items-center border-l-4 border-blue-500 bg-blue-50 p-4">
                  <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-500">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium">Maintenance Request Update</p>
                    <p className="text-sm text-gray-600">Your maintenance request has been scheduled for July 15.</p>
                    <p className="text-xs text-gray-500">June 28, 2023</p>
                  </div>
                </div>
                
                <div className="flex items-center border-l-4 border-yellow-500 bg-yellow-50 p-4">
                  <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100 text-yellow-500">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium">Lease Renewal Reminder</p>
                    <p className="text-sm text-gray-600">Your lease expires in 90 days. Consider renewal options.</p>
                    <p className="text-xs text-gray-500">June 20, 2023</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Properties Tab */}
        {activeTab === 'properties' && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">My Properties</h2>
              {user.role === 'landlord' && (
                <Link 
                  to="/dashboard/add-property"
                  className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Add New Property
                </Link>
              )}
            </div>
            
            {MOCK_PROPERTIES.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {MOCK_PROPERTIES.map(property => (
                  <div key={property.id} className="overflow-hidden rounded-lg bg-white shadow-md">
                    <div className="relative h-48 w-full overflow-hidden">
                      <img 
                        src={property.imageUrl} 
                        alt={property.title} 
                        className="h-full w-full object-cover"
                      />
                      <div className={`absolute right-2 top-2 rounded-full px-2 py-1 text-xs font-semibold ${property.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {property.status === 'active' ? 'Active' : 'Pending'}
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="mb-1 text-xl font-semibold">{property.title}</h3>
                      <p className="mb-2 text-sm text-gray-600">{property.location}</p>
                      <p className="mb-4 text-lg font-bold text-primary-700">${property.price}/month</p>
                      
                      <div className="mb-4 text-sm text-gray-600">
                        <p>Lease ends: {property.leaseEnd}</p>
                        <p>Type: {property.propertyType}</p>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Link 
                          to={`/property/${property.id}`}
                          className="flex-1 rounded-md bg-primary-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-primary-700"
                        >
                          View Details
                        </Link>
                        {user.role === 'tenant' && (
                          <button className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                            Contact Landlord
                          </button>
                        )}
                        {user.role === 'landlord' && (
                          <button className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                            Edit
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-gray-50 p-8 text-center">
                <h3 className="mb-2 text-xl font-semibold">No properties found</h3>
                <p className="mb-4 text-gray-600">You don't have any active properties at the moment.</p>
                <Link 
                  to="/search"
                  className="rounded-md bg-primary-600 px-6 py-3 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Browse Properties
                </Link>
              </div>
            )}
          </div>
        )}
        
        {/* Bookmarks Tab */}
        {activeTab === 'bookmarks' && (
          <div>
            <h2 className="mb-6 text-2xl font-bold">Saved Properties</h2>
            
            {MOCK_BOOKMARKS.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {MOCK_BOOKMARKS.map(property => (
                  <div key={property.id} className="overflow-hidden rounded-lg bg-white shadow-md">
                    <div className="relative h-48 w-full overflow-hidden">
                      <img 
                        src={property.imageUrl} 
                        alt={property.title} 
                        className="h-full w-full object-cover"
                      />
                      <button className="absolute right-2 top-2 rounded-full bg-white p-1 text-red-500 hover:text-red-700">
                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="mb-1 text-xl font-semibold">{property.title}</h3>
                      <p className="mb-2 text-sm text-gray-600">{property.location}</p>
                      <p className="mb-4 text-lg font-bold text-primary-700">${property.price}/month</p>
                      <p className="mb-4 text-sm text-gray-600">Type: {property.propertyType}</p>
                      
                      <div className="flex space-x-2">
                        <Link 
                          to={`/property/${property.id}`}
                          className="flex-1 rounded-md bg-primary-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-primary-700"
                        >
                          View Details
                        </Link>
                        <button className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                          Contact Landlord
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-gray-50 p-8 text-center">
                <h3 className="mb-2 text-xl font-semibold">No saved properties</h3>
                <p className="mb-4 text-gray-600">You haven't saved any properties yet.</p>
                <Link 
                  to="/search"
                  className="rounded-md bg-primary-600 px-6 py-3 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Browse Properties
                </Link>
              </div>
            )}
          </div>
        )}
        
        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div>
            <h2 className="mb-6 text-2xl font-bold">Payment History</h2>
            
            <div className="mb-6 overflow-hidden rounded-lg bg-white shadow">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Property
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Amount
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Payment Method
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {MOCK_PAYMENTS.map(payment => (
                    <tr key={payment.id}>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm text-gray-900">{payment.date}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm text-gray-900">{payment.property}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">${payment.amount}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm text-gray-900">{payment.paymentMethod}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="rounded-lg bg-white p-6 shadow-md">
              <h3 className="mb-4 text-lg font-semibold">Make a Payment</h3>
              <div className="mb-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="property" className="mb-1 block text-sm font-medium text-gray-700">
                    Property
                  </label>
                  <select
                    id="property"
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  >
                    <option>Modern Downtown Apartment</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="amount" className="mb-1 block text-sm font-medium text-gray-700">
                    Amount
                  </label>
                  <input
                    type="text"
                    id="amount"
                    defaultValue="1,200.00"
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="mb-4">
                <label htmlFor="paymentMethod" className="mb-1 block text-sm font-medium text-gray-700">
                  Payment Method
                </label>
                <select
                  id="paymentMethod"
                  className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option>Credit Card (****4567)</option>
                  <option>Add New Payment Method</option>
                </select>
              </div>
              <button className="rounded-md bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700">
                Make Payment
              </button>
            </div>
          </div>
        )}
        
        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div>
            <h2 className="mb-6 text-2xl font-bold">Account Settings</h2>
            
            <div className="mb-8 rounded-lg bg-white p-6 shadow-md">
              <h3 className="mb-4 text-lg font-semibold">Personal Information</h3>
              <form className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="firstName" className="mb-1 block text-sm font-medium text-gray-700">
                      First Name
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      defaultValue={user.firstName}
                      className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="mb-1 block text-sm font-medium text-gray-700">
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      defaultValue={user.lastName}
                      className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    defaultValue={user.email}
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="mb-1 block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    defaultValue={user.phone}
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <button type="submit" className="rounded-md bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
            
            <div className="mb-8 rounded-lg bg-white p-6 shadow-md">
              <h3 className="mb-4 text-lg font-semibold">Change Password</h3>
              <form className="space-y-4">
                <div>
                  <label htmlFor="currentPassword" className="mb-1 block text-sm font-medium text-gray-700">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label htmlFor="newPassword" className="mb-1 block text-sm font-medium text-gray-700">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium text-gray-700">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <button type="submit" className="rounded-md bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700">
                    Update Password
                  </button>
                </div>
              </form>
            </div>
            
            <div className="mb-8 rounded-lg bg-white p-6 shadow-md">
              <h3 className="mb-4 text-lg font-semibold">Notification Preferences</h3>
              <form className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-gray-500">Receive emails about your account activity</p>
                  </div>
                  <div className="relative inline-block w-10 select-none align-middle">
                    <input type="checkbox" name="emailNotifications" id="emailNotifications" defaultChecked className="sr-only" />
                    <label htmlFor="emailNotifications" className="block h-6 cursor-pointer overflow-hidden rounded-full bg-gray-300">
                      <span className="block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200 ease-in-out"></span>
                    </label>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">SMS Notifications</p>
                    <p className="text-sm text-gray-500">Receive text messages for important updates</p>
                  </div>
                  <div className="relative inline-block w-10 select-none align-middle">
                    <input type="checkbox" name="smsNotifications" id="smsNotifications" className="sr-only" />
                    <label htmlFor="smsNotifications" className="block h-6 cursor-pointer overflow-hidden rounded-full bg-gray-300">
                      <span className="block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200 ease-in-out"></span>
                    </label>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Marketing Communications</p>
                    <p className="text-sm text-gray-500">Receive emails about new features and offers</p>
                  </div>
                  <div className="relative inline-block w-10 select-none align-middle">
                    <input type="checkbox" name="marketingNotifications" id="marketingNotifications" defaultChecked className="sr-only" />
                    <label htmlFor="marketingNotifications" className="block h-6 cursor-pointer overflow-hidden rounded-full bg-gray-300">
                      <span className="block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200 ease-in-out"></span>
                    </label>
                  </div>
                </div>
                <div>
                  <button type="submit" className="rounded-md bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700">
                    Save Preferences
                  </button>
                </div>
              </form>
            </div>
            
            <div className="rounded-lg bg-white p-6 shadow-md">
              <h3 className="mb-4 text-lg font-semibold text-red-600">Danger Zone</h3>
              <p className="mb-4 text-gray-600">Once you delete your account, there is no going back. Please be certain.</p>
              <button className="rounded-md border border-red-600 bg-white px-6 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                Delete Account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage