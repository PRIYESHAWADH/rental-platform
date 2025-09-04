import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import PropertyCard from '../components/ui/PropertyCard'
import { FormInput, FormSelect } from '../components/forms'

import { usePropertiesStore } from '../store/usePropertiesStore'
import { propertySearchSchema } from '../utils/form'

// Filter options
const PROPERTY_TYPES = ['All Types', 'Apartment', 'House', 'Villa', 'Studio', 'Cabin', 'Loft']

const BEDROOM_OPTIONS = ['Any', '1', '2', '3', '4+']

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { properties, fetchProperties } = usePropertiesStore()
  
  // Set up form with Zod validation
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: zodResolver(propertySearchSchema),
    defaultValues: {
      query: searchParams.get('query') || '',
      propertyType: searchParams.get('propertyType') || 'All Types',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      bedrooms: searchParams.get('bedrooms') || 'Any',
      bathrooms: searchParams.get('bathrooms') || 'Any'
    }
  })

  // Watch form values for real-time search
  const watchedValues = watch()

  // Update URL when form values change
  useEffect(() => {
    const params = new URLSearchParams()
    
    if (watchedValues.query) params.set('query', watchedValues.query)
    if (watchedValues.propertyType && watchedValues.propertyType !== 'All Types') {
      params.set('propertyType', watchedValues.propertyType)
    }
    if (watchedValues.minPrice) params.set('minPrice', watchedValues.minPrice)
    if (watchedValues.maxPrice) params.set('maxPrice', watchedValues.maxPrice)
    if (watchedValues.bedrooms && watchedValues.bedrooms !== 'Any') {
      params.set('bedrooms', watchedValues.bedrooms)
    }
    if (watchedValues.bathrooms && watchedValues.bathrooms !== 'Any') {
      params.set('bathrooms', watchedValues.bathrooms)
    }
    
    setSearchParams(params)
  }, [watchedValues, setSearchParams])

  // Fetch properties when component mounts or search params change
  useEffect(() => {
    const performSearch = async () => {
      setIsLoading(true)
      setError(null)
      
      try {
        const filters = {
          query: searchParams.get('query') || '',
          propertyType: searchParams.get('propertyType') || 'All Types',
          minPrice: searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : undefined,
          maxPrice: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : undefined,
          bedrooms: searchParams.get('bedrooms') || 'Any',
          bathrooms: searchParams.get('bathrooms') || 'Any'
        }
        
        await fetchProperties(filters)
      } catch (err) {
        setError('Failed to fetch properties. Please try again.')
        console.error('Search error:', err)
      } finally {
        setIsLoading(false)
      }
    }
    
    performSearch()
  }, [searchParams, fetchProperties])

  const handleSearch = async (data: any) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const filters = {
        query: data.query || '',
        propertyType: data.propertyType || 'All Types',
        minPrice: data.minPrice ? parseInt(data.minPrice) : undefined,
        maxPrice: data.maxPrice ? parseInt(data.maxPrice) : undefined,
        bedrooms: data.bedrooms || 'Any',
        bathrooms: data.bathrooms || 'Any'
      }
      
      await fetchProperties(filters)
    } catch (err) {
      setError('Failed to search properties. Please try again.')
      console.error('Search error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const clearFilters = () => {
    setSearchParams({})
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-12">
        {/* Search Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-5xl font-bold gradient-text">
            Find Your Perfect Home
          </h1>
          <p className="text-xl text-slate-600">
            Search through thousands of properties to find your ideal rental
          </p>
        </div>

        {/* Search Form */}
        <div className="search-form mb-12">
          <form onSubmit={handleSubmit(handleSearch)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <FormInput
                id="query"
                label="Search"
                type="text"
                placeholder="Location, property type, or keywords..."
                register={register}
                errors={errors}
              />
              
              <FormSelect
                id="propertyType"
                label="Property Type"
                options={PROPERTY_TYPES.map(type => ({ value: type, label: type }))}
                register={register}
                errors={errors}
              />
              
              <FormInput
                id="minPrice"
                label="Min Price"
                type="number"
                min="0"
                placeholder="0"
                register={register}
                errors={errors}
              />
              
              <FormInput
                id="maxPrice"
                label="Max Price"
                type="number"
                min="0"
                placeholder="10000"
                register={register}
                errors={errors}
              />
              
              <FormSelect
                id="bedrooms"
                label="Bedrooms"
                options={BEDROOM_OPTIONS.map(option => ({ value: option, label: option }))}
                register={register}
                errors={errors}
              />
              
              <FormSelect
                id="bathrooms"
                label="Bathrooms"
                options={['Any', '1', '2', '3+'].map(option => ({ value: option, label: option }))}
                register={register}
                errors={errors}
              />
            </div>
            
            <div className="flex flex-col gap-4 sm:flex-row">
              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary flex-1 text-lg"
              >
                {isLoading ? (
                  <>
                    <div className="loading-spinner mr-2"></div>
                    Searching...
                  </>
                ) : (
                  '🔍 Search Properties'
                )}
              </button>
              
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-secondary px-8 py-4 text-lg"
              >
                🗑️ Clear Filters
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        <div className="space-y-8">
          {/* Results Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-slate-900">
              {isLoading ? 'Searching...' : `${properties.length} Properties Found`}
            </h2>
            
            {properties.length > 0 && (
              <div className="text-lg text-slate-600">
                Showing {properties.length} results
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="card bg-red-50 border-red-200">
              <div className="card-body">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-6 w-6 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-red-800">Error</h3>
                    <div className="mt-2 text-red-700">
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <div className="loading-spinner text-blue-600 text-4xl"></div>
              <span className="ml-4 text-xl text-slate-600">Searching properties...</span>
            </div>
          )}

          {/* No Results */}
          {!isLoading && !error && properties.length === 0 && (
            <div className="text-center py-20">
              <div className="mx-auto mb-6 h-24 w-24 text-slate-400">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2-2H5a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="mb-2 text-2xl font-bold text-slate-900">No properties found</h3>
              <p className="text-lg text-slate-600">Try adjusting your search criteria or browse all properties.</p>
            </div>
          )}

          {/* Properties Grid */}
          {!isLoading && !error && properties.length > 0 && (
            <div className="properties-grid">
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  id={property.id}
                  title={property.title}
                  location={property.location}
                  price={property.price}
                  imageUrl={property.imageUrl || property.images?.[0] || ''}
                  propertyType={property.propertyType}
                  bedrooms={property.bedrooms}
                  bathrooms={property.bathrooms}
                  size={property.size}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchPage
