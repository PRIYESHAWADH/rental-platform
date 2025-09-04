import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { useAuthStore } from '../store/useAuthStore'
import { FormInput, FormTextarea } from '../components/forms'
import { contactFormSchema } from '../utils/form'

// Mock property data for demonstration
const mockProperty = {
  id: '1',
  title: 'Modern Downtown Apartment',
  description: 'This beautiful modern apartment is located in the heart of downtown, offering stunning city views and easy access to restaurants, shopping, and entertainment. The apartment features high-end finishes, stainless steel appliances, and an open floor plan perfect for entertaining.',
  price: 1200,
  bedrooms: 2,
  bathrooms: 1,
  area: 850,
  images: [
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YXBhcnRtZW50fGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    'https://images.unsplash.com/photo-1493809842364-78817add7ffb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGFwYXJ0bWVudCUyMGludGVyaW9yfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60',
    'https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGFwYXJ0bWVudCUyMGtpdGNoZW58ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60'
  ],
  rating: 4.8,
  reviewCount: 24,
  propertyType: 'Apartment',
  amenities: [
    'Air Conditioning',
    'High-Speed WiFi',
    'Washer/Dryer',
    'Dishwasher',
    'Gym Access',
    'Rooftop Terrace',
    'Parking Space',
    'Security System',
    'Pet Friendly',
    'Storage Unit'
  ],
  host: {
    name: 'Sarah Johnson',
    rating: 4.9,
    responseRate: 98,
    responseTime: 'within an hour',
    joinedDate: 'January 2020',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
  },
  reviews: [
    {
      id: '101',
      user: 'Michael T.',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
      rating: 5,
      date: '2023-06-15',
      comment: 'Amazing apartment with great views! The location is perfect for exploring the city. Sarah was very responsive and helpful throughout our stay.'
    },
    {
      id: '102',
      user: 'Jessica L.',
      avatar: 'https://randomuser.me/api/portraits/women/67.jpg',
      rating: 4,
      date: '2023-05-22',
      comment: 'Clean and comfortable apartment in a great location. The building amenities were excellent. Only minor issue was some street noise at night.'
    },
    {
      id: '103',
      user: 'David R.',
      avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
      rating: 5,
      date: '2023-04-10',
      comment: 'Perfect for our weekend getaway. The apartment is exactly as pictured and the host was very accommodating with our check-in time.'
    }
  ],
  availability: {
    minStay: 30,
    maxStay: 365,
    availableFrom: '2023-08-01',
    booked: ['2023-09-15', '2023-09-16', '2023-09-17']
  },
  location: {
    address: '123 Main Street, Downtown',
    city: 'Metropolis',
    state: 'NY',
    zip: '10001',
    coordinates: {
      lat: 40.7128,
      lng: -74.0060
    },
    nearbyAttractions: [
      'Central Park (0.5 miles)',
      'Museum of Modern Art (0.8 miles)',
      'Shopping District (0.3 miles)',
      'Subway Station (0.2 miles)'
    ]
  }
}

const PropertyPage = () => {
  const [activeImage, setActiveImage] = useState(0)
  const [showContactForm, setShowContactForm] = useState(false)
  const [loading, setLoading] = useState(true)
  
  // Get property from store
  const { user } = useAuthStore()
  const property = mockProperty
  
  // Contact form
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting } 
  } = useForm({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: user?.firstName ? `${user.firstName} ${user.lastName}` : '',
      email: user?.email || '',
      phone: '',
      message: `I'm interested in this property and would like to schedule a viewing.`
    }
  })
  
  // Use mock property data
  useEffect(() => {
    setLoading(false)
  }, [])
  
  // Handle contact form submission
  const onSubmit = async (data: any) => {
    try {
      // In a real app, we would send this data to the API
      console.log('Contact form submitted:', data)
      // Show success message
      alert('Message sent successfully! The landlord will contact you soon.')
      setShowContactForm(false)
    } catch (err) {
      console.error('Error submitting contact form:', err)
      alert('Failed to send message. Please try again.')
    }
  }
  
  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-16">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
          <p className="text-lg font-medium">Loading property details...</p>
        </div>
      </div>
    )
  }
  
  // Error state
  if (!property) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold">Property not found</h2>
        <p className="mt-4">The property you're looking for doesn't exist or has been removed.</p>
        <Link to="/search" className="mt-6 inline-block rounded-md bg-primary-600 px-6 py-3 text-white hover:bg-primary-700">
          Browse other properties
        </Link>
      </div>
    )
  }
  
  // Property data is available at this point

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb navigation */}
      <div className="mb-6">
        <nav className="flex" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <Link to="/" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-primary-600">
                <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                </svg>
                Home
              </Link>
            </li>
            <li>
              <div className="flex items-center">
                <svg className="h-6 w-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                <Link to="/search" className="ml-1 text-sm font-medium text-gray-700 hover:text-primary-600 md:ml-2">Search</Link>
              </div>
            </li>
            <li aria-current="page">
              <div className="flex items-center">
                <svg className="h-6 w-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">{property.title}</span>
              </div>
            </li>
          </ol>
        </nav>
      </div>
      
      {/* Property title and basic info */}
      <div className="mb-6">
        <div className="flex flex-wrap items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{property.title}</h1>
            <p className="mt-2 text-gray-600">{property.location.address}, {property.location.city}, {property.location.state}</p>
          </div>
          <div className="mt-2 text-right md:mt-0">
            <p className="text-2xl font-bold text-primary-600">${property.price}<span className="text-lg font-normal text-gray-600">/month</span></p>
            <div className="mt-1 flex items-center justify-end">
              <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="ml-1 text-gray-600">{property.rating} ({property.reviewCount} reviews)</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Property images */}
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="md:col-span-3">
          <div className="relative h-[400px] w-full overflow-hidden rounded-lg">
            <img 
              src={property.images[activeImage]} 
              alt={`${property.title} - Image ${activeImage + 1}`} 
              className="h-full w-full object-cover"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
          {property.images.slice(0, 3).map((image, index) => (
            <div 
              key={index} 
              className={`relative h-28 cursor-pointer overflow-hidden rounded-lg ${activeImage === index ? 'ring-2 ring-primary-500' : ''}`}
              onClick={() => setActiveImage(index)}
            >
              <img 
                src={image} 
                alt={`${property.title} - Thumbnail ${index + 1}`} 
                className="h-full w-full object-cover"
              />
            </div>
          ))}
          {property.images.length > 3 && (
            <div 
              className="relative h-28 cursor-pointer overflow-hidden rounded-lg"
              onClick={() => setActiveImage(3)}
            >
              <img 
                src={property.images[3]} 
                alt={`${property.title} - Thumbnail 4`} 
                className="h-full w-full object-cover"
              />
              {property.images.length > 4 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white">
                  <span className="text-lg font-semibold">+{property.images.length - 4} more</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Property details and sidebar */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main content */}
        <div className="lg:col-span-2">
          {/* Property overview */}
          <div className="mb-8">
            <h2 className="mb-4 text-2xl font-bold">Overview</h2>
            <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg bg-gray-50 p-3 text-center">
                <p className="text-sm text-gray-500">Type</p>
                <p className="font-semibold">{property.propertyType}</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-3 text-center">
                <p className="text-sm text-gray-500">Bedrooms</p>
                <p className="font-semibold">{property.bedrooms}</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-3 text-center">
                <p className="text-sm text-gray-500">Bathrooms</p>
                <p className="font-semibold">{property.bathrooms}</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-3 text-center">
                <p className="text-sm text-gray-500">Area</p>
                <p className="font-semibold">{property.area} sq ft</p>
              </div>
            </div>
            <p className="text-gray-700">{property.description}</p>
          </div>
          
          {/* Amenities */}
          <div className="mb-8">
            <h2 className="mb-4 text-2xl font-bold">Amenities</h2>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {property.amenities.map((amenity, index) => (
                <div key={index} className="flex items-center">
                  <svg className="mr-2 h-5 w-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Location */}
          <div className="mb-8">
            <h2 className="mb-4 text-2xl font-bold">Location</h2>
            <div className="mb-4 h-64 w-full rounded-lg bg-gray-200">
              {/* Map would go here - using placeholder for now */}
              <div className="flex h-full w-full items-center justify-center">
                <p className="text-gray-500">Map view will be implemented with Google Maps API</p>
              </div>
            </div>
            <p className="mb-2">{property.location.address}, {property.location.city}, {property.location.state} {property.location.zip}</p>
            
            <h3 className="mb-2 mt-4 text-lg font-semibold">Nearby Attractions</h3>
            <ul className="list-inside list-disc space-y-1">
              {property.location.nearbyAttractions.map((attraction, index) => (
                <li key={index} className="text-gray-700">{attraction}</li>
              ))}
            </ul>
          </div>
          
          {/* Reviews */}
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Reviews</h2>
              <div className="flex items-center">
                <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="ml-1 font-semibold">{property.rating}</span>
                <span className="ml-1 text-gray-600">({property.reviewCount} reviews)</span>
              </div>
            </div>
            
            <div className="space-y-4">
              {property.reviews.map(review => (
                <div key={review.id} className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center">
                      <img 
                        src={review.avatar} 
                        alt={review.user} 
                        className="h-10 w-10 rounded-full"
                      />
                      <div className="ml-3">
                        <p className="font-semibold">{review.user}</p>
                        <p className="text-sm text-gray-500">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <svg 
                          key={i} 
                          className={`h-4 w-4 ${i < review.rating ? 'text-yellow-500' : 'text-gray-300'}`} 
                          fill="currentColor" 
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700">{review.comment}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-4 text-center">
              <button className="text-primary-600 hover:text-primary-800 hover:underline">
                See all {property.reviewCount} reviews
              </button>
            </div>
          </div>
        </div>
        
        {/* Sidebar */}
        <div>
          {/* Contact/Booking card */}
          <div className="sticky top-4 rounded-lg border border-gray-200 bg-white p-6 shadow-md">
            <h3 className="mb-4 text-xl font-semibold">Interested in this property?</h3>
            
            {!showContactForm ? (
              <button 
                onClick={() => setShowContactForm(true)}
                className="mb-4 w-full rounded-md bg-primary-600 px-6 py-3 text-center font-medium text-white hover:bg-primary-700"
              >
                Contact Landlord
              </button>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mb-4 space-y-4">
                <FormInput
                  id="name"
                  label="Your Name"
                  register={register}
                  errors={errors}
                  placeholder="John Doe"
                />
                
                <FormInput
                  id="email"
                  label="Email Address"
                  type="email"
                  register={register}
                  errors={errors}
                  placeholder="john@example.com"
                />
                
                <FormInput
                  id="phone"
                  label="Phone Number"
                  type="tel"
                  register={register}
                  errors={errors}
                  placeholder="(123) 456-7890"
                />
                
                <FormTextarea
                  id="message"
                  label="Message"
                  rows={4}
                  register={register}
                  errors={errors}
                  placeholder="I'm interested in this property and would like to schedule a viewing."
                />
                
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-md bg-primary-600 px-6 py-3 text-center font-medium text-white hover:bg-primary-700 disabled:bg-primary-400"
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
            
            <div className="mb-4 border-t border-gray-200 pt-4">
              <h4 className="mb-2 font-semibold">Availability</h4>
              <p className="text-sm text-gray-600">Available from: <span className="font-medium">{property.availability.availableFrom}</span></p>
              <p className="text-sm text-gray-600">Minimum stay: <span className="font-medium">{property.availability.minStay} days</span></p>
              <p className="text-sm text-gray-600">Maximum stay: <span className="font-medium">{property.availability.maxStay} days</span></p>
            </div>
            
            <div className="border-t border-gray-200 pt-4">
              <h4 className="mb-2 font-semibold">About the Host</h4>
              <div className="flex items-center">
                <img 
                  src={property.host.avatar} 
                  alt={property.host.name} 
                  className="h-12 w-12 rounded-full"
                />
                <div className="ml-3">
                  <p className="font-medium">{property.host.name}</p>
                  <div className="flex items-center">
                    <svg className="h-4 w-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="ml-1 text-sm">{property.host.rating}</span>
                  </div>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                <p>Response rate: {property.host.responseRate}%</p>
                <p>Response time: {property.host.responseTime}</p>
                <p>Joined: {property.host.joinedDate}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PropertyPage