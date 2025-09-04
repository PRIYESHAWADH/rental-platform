import { Link } from 'react-router-dom'

export interface PropertyCardProps {
  id: string
  title: string
  location: string
  price: number
  imageUrl: string
  bedrooms?: number
  bathrooms?: number
  size?: number
  propertyType?: string
  isFavorite?: boolean
  onToggleFavorite?: (id: string) => void
}

const PropertyCard = ({
  id,
  title,
  location,
  price,
  imageUrl,
  bedrooms,
  bathrooms,
  size,
  propertyType,
  isFavorite = false,
  onToggleFavorite
}: PropertyCardProps) => {
  return (
    <div className="property-card group">
      <div className="property-card-image">
        <Link to={`/properties/${id}`}>
          <img 
            src={imageUrl} 
            alt={title} 
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" 
          />
        </Link>
        
        <div className="property-card-overlay"></div>
        
        {propertyType && (
          <div className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-1 text-xs font-semibold text-white shadow-lg">
            {propertyType}
          </div>
        )}
        
        {onToggleFavorite && (
          <button 
            onClick={() => onToggleFavorite(id)}
            className="absolute right-4 top-4 rounded-full bg-white/90 p-2 shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-white hover:scale-110"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <svg 
              className={`h-5 w-5 ${isFavorite ? 'text-red-500' : 'text-slate-600'}`} 
              fill={isFavorite ? 'currentColor' : 'none'} 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="2" 
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
              />
            </svg>
          </button>
        )}
        
        <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-slate-800 shadow-lg backdrop-blur-sm">
          ${price.toLocaleString()}/mo
        </div>
      </div>
      
      <div className="property-card-content">
        <Link to={`/properties/${id}`} className="group">
          <h3 className="mb-2 text-xl font-bold text-slate-900 transition-colors group-hover:text-blue-600">
            {title}
          </h3>
        </Link>
        
        <p className="property-location mb-4">
          📍 {location}
        </p>
        
        {(bedrooms !== undefined || bathrooms !== undefined || size !== undefined) && (
          <div className="mb-4 flex items-center gap-6 text-sm text-slate-600">
            {bedrooms !== undefined && (
              <span className="flex items-center gap-1">
                🛏️ {bedrooms} {bedrooms === 1 ? 'bed' : 'beds'}
              </span>
            )}
            
            {bathrooms !== undefined && (
              <span className="flex items-center gap-1">
                🚿 {bathrooms} {bathrooms === 1 ? 'bath' : 'baths'}
              </span>
            )}
            
            {size !== undefined && (
              <span className="flex items-center gap-1">
                📏 {size} sq ft
              </span>
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div className="property-price">
            ${price.toLocaleString()}/mo
          </div>
          
          <Link 
            to={`/properties/${id}`}
            className="btn btn-primary"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  )
}

export default PropertyCard