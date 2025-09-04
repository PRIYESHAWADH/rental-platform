import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuthStore, usePropertiesStore, useBookingsStore } from '../stores'

const DashboardPage = () => {
  const navigate = useNavigate()
  
  // Get state and actions from stores
  const { user, isAuthenticated, logout, checkAuth } = useAuthStore()
  const { properties, loading: propertiesLoading, error: propertiesError, fetchUserProperties, toggleFavorite } = usePropertiesStore()
  const { bookings, loading: bookingsLoading, error: bookingsError, fetchUserBookings, cancelBooking } = useBookingsStore()
  
  const [activeTab, setActiveTab] = useState('properties')
  
  // Derived loading and error states
  const loading = propertiesLoading || bookingsLoading
  const error = propertiesError || bookingsError
  
  // Check if user is authenticated
  useEffect(() => {
    const verifyAuth = async () => {
      const isAuthed = await checkAuth()
      if (!isAuthed) {
        navigate('/login', { replace: true })
      }
    }
    
    verifyAuth()
  }, [checkAuth, navigate])
  
  // Fetch user properties
  useEffect(() => {
    if (isAuthenticated && activeTab === 'properties') {
      fetchUserProperties()
    }
  }, [isAuthenticated, activeTab, fetchUserProperties])
  
  // Fetch user bookings
  useEffect(() => {
    if (isAuthenticated && activeTab === 'bookings') {
      fetchUserBookings()
    }
  }, [isAuthenticated, activeTab, fetchUserBookings])
  
  // Handle logout
  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }
  
  const handleCancelBooking = async (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      await cancelBooking(bookingId)
    }
  }
  
  const handleRemoveFavorite = async (propertyId: string) => {
    await toggleFavorite(propertyId)
  }
  
  // If not authenticated and still checking, show loading
  if (!isAuthenticated && loading) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
          <span className="ml-2">Loading your dashboard...</span>
        </div>
      </div>
    )
  }
  
  // If there's an error, show it but don't block the entire dashboard
  const ErrorAlert = () => {
    if (!error) return null;
    
    return (
      <div className="mb-6 rounded-md bg-red-50 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Show error alert if there's an error */}
      <ErrorAlert />
      
      {/* User profile header */}
      <div className="mb-8 flex flex-col items-center justify-between rounded-lg bg-white p-6 shadow-md md:flex-row">
        <div className="flex items-center">
          <div className="mr-4 h-16 w-16 overflow-hidden rounded-full bg-gray-200">
            {user?.avatar ? (
                              <img src={user.avatar} alt={`${user.firstName} ${user.lastName}`} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-primary-100 text-xl font-bold text-primary-600">
                {user?.firstName?.charAt(0) || 'U'}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user?.firstName ? `${user.firstName} ${user.lastName}` : 'User'}</h1>
            <p className="text-gray-600">{user?.email}</p>
          </div>
        </div>
        
        <div className="mt-4 flex space-x-2 md:mt-0">
          <Link 
            to="/profile/edit"
            className="rounded-md border border-primary-600 px-4 py-2 text-primary-600 hover:bg-primary-50"
          >
            Edit Profile
          </Link>
          <button
            onClick={handleLogout}
            className="rounded-md bg-gray-100 px-4 py-2 text-gray-700 hover:bg-gray-200"
          >
            Logout
          </button>
        </div>
      </div>
      
      {/* Dashboard tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('properties')}
            className={`pb-4 font-medium ${activeTab === 'properties' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:border-b-2 hover:border-gray-300 hover:text-gray-700'}`}
          >
            My Properties
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`pb-4 font-medium ${activeTab === 'bookings' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:border-b-2 hover:border-gray-300 hover:text-gray-700'}`}
          >
            My Bookings
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`pb-4 font-medium ${activeTab === 'favorites' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:border-b-2 hover:border-gray-300 hover:text-gray-700'}`}
          >
            Favorites
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`pb-4 font-medium ${activeTab === 'payments' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:border-b-2 hover:border-gray-300 hover:text-gray-700'}`}
          >
            Payment History
          </button>
        </nav>
      </div>
      
      {/* Tab content */}
      <div>
        {/* Properties tab */}
        {activeTab === 'properties' && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">My Properties</h2>
              <Link 
                to="/properties/new"
                className="rounded-md bg-primary-600 px-4 py-2 text-white hover:bg-primary-700"
              >
                Add New Property
              </Link>
            </div>
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
                <span className="ml-2">Loading your properties...</span>
              </div>
            ) : properties.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {properties.map(property => (
                  <div key={property.id} className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
                    <div className="relative h-48 w-full overflow-hidden">
                      <img 
                        src={property.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'} 
                        alt={property.title} 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="mb-1 text-lg font-semibold">{property.title}</h3>
                      <p className="mb-2 text-gray-600">{property.location}</p>
                      <p className="mb-4 font-bold text-primary-600">${property.price}/month</p>
                      
                      <div className="flex space-x-2">
                        <Link 
                          to={`/properties/${property.id}`}
                          className="flex-1 rounded-md bg-primary-600 px-3 py-2 text-center text-white hover:bg-primary-700"
                        >
                          View
                        </Link>
                        <Link 
                          to={`/properties/${property.id}/edit`}
                          className="flex-1 rounded-md border border-primary-600 px-3 py-2 text-center text-primary-600 hover:bg-primary-50"
                        >
                          Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-gray-50 p-8 text-center">
                <h3 className="mb-2 text-xl font-semibold">No properties listed yet</h3>
                <p className="mb-4 text-gray-600">Start listing your properties to earn rental income</p>
                <Link 
                  to="/properties/new"
                  className="inline-block rounded-md bg-primary-600 px-6 py-3 text-white hover:bg-primary-700"
                >
                  Add Your First Property
                </Link>
              </div>
            )}
          </div>
        )}
        
        {/* Bookings tab */}
        {activeTab === 'bookings' && (
          <div>
            <h2 className="mb-4 text-xl font-bold">My Bookings</h2>
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
                <span className="ml-2">Loading your bookings...</span>
              </div>
            ) : bookings.length > 0 ? (
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Property
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Dates
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Total
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {bookings.map(booking => (
                      <tr key={booking.id}>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-md">
                              <img 
                                src={booking.property.imageUrl || 'https://via.placeholder.com/40?text=No+Image'} 
                                alt={booking.property.title} 
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{booking.property.title}</div>
                              <div className="text-sm text-gray-500">{booking.property.location}</div>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="text-sm text-gray-900">{booking.checkIn} to {booking.checkOut}</div>
                          <div className="text-sm text-gray-500">{booking.nights} nights</div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' : booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                          ${booking.totalPrice}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                          <Link to={`/bookings/${booking.id}`} className="text-primary-600 hover:text-primary-900">
                            View
                          </Link>
                          {booking.status !== 'cancelled' && (
                            <button 
                              className="ml-4 text-red-600 hover:text-red-900"
                              onClick={() => handleCancelBooking(booking.id)}
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-lg bg-gray-50 p-8 text-center">
                <h3 className="mb-2 text-xl font-semibold">No bookings yet</h3>
                <p className="mb-4 text-gray-600">You haven't made any bookings yet</p>
                <Link 
                  to="/search"
                  className="inline-block rounded-md bg-primary-600 px-6 py-3 text-white hover:bg-primary-700"
                >
                  Find Properties to Book
                </Link>
              </div>
            )}
          </div>
        )}
        
        {/* Favorites tab */}
        {activeTab === 'favorites' && (
          <div>
            <h2 className="mb-4 text-xl font-bold">Favorite Properties</h2>
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
                <span className="ml-2">Loading your favorites...</span>
              </div>
            ) : properties.filter(p => p.isFavorite).length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {properties.filter(p => p.isFavorite).map(property => (
                  <div key={property.id} className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
                    <div className="relative h-48 w-full overflow-hidden">
                      <img 
                        src={property.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'} 
                        alt={property.title} 
                        className="h-full w-full object-cover"
                      />
                      <button 
                        className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-500 shadow-md hover:bg-gray-100"
                        onClick={() => handleRemoveFavorite(property.id)}
                      >
                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    <div className="p-4">
                      <h3 className="mb-1 text-lg font-semibold">{property.title}</h3>
                      <p className="mb-2 text-gray-600">{property.location}</p>
                      <p className="mb-4 font-bold text-primary-600">${property.price}/month</p>
                      
                      <Link 
                        to={`/properties/${property.id}`}
                        className="block w-full rounded-md bg-primary-600 px-4 py-2 text-center text-white hover:bg-primary-700"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-gray-50 p-8 text-center">
                <h3 className="mb-2 text-xl font-semibold">No favorite properties</h3>
                <p className="mb-4 text-gray-600">Save properties you like to find them easily later</p>
                <Link 
                  to="/search"
                  className="inline-block rounded-md bg-primary-600 px-6 py-3 text-white hover:bg-primary-700"
                >
                  Browse Properties
                </Link>
              </div>
            )}
          </div>
        )}
        
        {/* Payments tab */}
        {activeTab === 'payments' && (
          <div>
            <h2 className="mb-4 text-xl font-bold">Payment History</h2>
            
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Description
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Amount
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {/* Mock payment data - would be replaced with API data */}
                  {[
                    { id: 1, date: '2023-07-15', description: 'Booking #12345 - Downtown Apartment', amount: 1200, status: 'completed' },
                    { id: 2, date: '2023-06-01', description: 'Booking #12340 - Beachfront Villa', amount: 2500, status: 'completed' },
                    { id: 3, date: '2023-05-20', description: 'Booking #12335 - Mountain Cabin', amount: 800, status: 'completed' }
                  ].map(payment => (
                    <tr key={payment.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {payment.date}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {payment.description}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        ${payment.amount}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage