import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { usePropertiesStore } from '../store/usePropertiesStore';

const HomePage = () => {
  const { properties, fetchProperties } = usePropertiesStore();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadProperties = async () => {
      await fetchProperties();
      setIsLoaded(true);
    };
    loadProperties();
  }, [fetchProperties]);

  const featuredProperties = properties.slice(0, 6);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/90 via-indigo-700/90 to-purple-800/90"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center bg-no-repeat opacity-20"></div>
        
        <div className="container relative z-10 mx-auto px-4 py-20 lg:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Hero Content */}
            <div className="text-center lg:text-left">
              <h1 className="mb-6 text-5xl font-bold leading-tight text-white lg:text-6xl xl:text-7xl">
                Find Your Perfect
                <span className="block bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  Dream Home
                </span>
              </h1>
              <p className="mb-8 text-xl text-blue-100 lg:text-2xl">
                Discover thousands of verified rental properties with stunning visuals, virtual tours, and seamless booking experience.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <Link
                  to="/search"
                  className="btn btn-primary text-lg px-8 py-4"
                >
                  🏠 Find Your Home
                </Link>
                <Link
                  to="/dashboard"
                  className="btn btn-outline text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-blue-600"
                >
                  📋 List Property
                </Link>
              </div>
            </div>

            {/* Hero Search Form */}
            <div className="mx-auto w-full max-w-md lg:mx-0">
              <div className="glass rounded-3xl p-8 shadow-2xl">
                <h2 className="mb-6 text-2xl font-bold text-white">Quick Search</h2>
                <form className="space-y-4">
                  <div>
                    <label className="form-label text-white">Location</label>
                    <input
                      type="text"
                      placeholder="City, neighborhood, or landmark..."
                      className="form-input bg-white/90 backdrop-blur-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label text-white">Property Type</label>
                      <select className="form-input bg-white/90 backdrop-blur-sm">
                        <option value="">Any Type</option>
                        <option value="apartment">Apartment</option>
                        <option value="house">House</option>
                        <option value="villa">Villa</option>
                        <option value="studio">Studio</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label text-white">Budget</label>
                      <select className="form-input bg-white/90 backdrop-blur-sm">
                        <option value="">Any Budget</option>
                        <option value="0-1000">Under $1,000</option>
                        <option value="1000-2000">$1,000 - $2,000</option>
                        <option value="2000-3000">$2,000 - $3,000</option>
                        <option value="3000+">$3,000+</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary w-full"
                  >
                    🔍 Search Properties
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute left-10 top-20 h-20 w-20 animate-bounce rounded-full bg-yellow-400/20 blur-xl"></div>
        <div className="absolute right-20 top-40 h-32 w-32 animate-pulse rounded-full bg-pink-400/20 blur-xl"></div>
        <div className="absolute bottom-20 left-1/4 h-16 w-16 animate-spin rounded-full bg-blue-400/20 blur-xl"></div>
      </section>

      {/* Stats Section */}
      <section className="section bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="mb-2 text-4xl font-bold text-blue-600">10K+</div>
              <div className="text-slate-600">Properties Listed</div>
            </div>
            <div className="text-center">
              <div className="mb-2 text-4xl font-bold text-green-600">5K+</div>
              <div className="text-slate-600">Happy Tenants</div>
            </div>
            <div className="text-center">
              <div className="mb-2 text-4xl font-bold text-purple-600">500+</div>
              <div className="text-slate-600">Cities Covered</div>
            </div>
            <div className="text-center">
              <div className="mb-2 text-4xl font-bold text-orange-600">99%</div>
              <div className="text-slate-600">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties Section */}
      <section className="section bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold gradient-text">
              Featured Properties
            </h2>
            <p className="text-xl text-slate-600">
              Handpicked properties that match your lifestyle and budget
            </p>
          </div>

          {isLoaded && featuredProperties.length > 0 ? (
            <div className="properties-grid">
              {featuredProperties.map((property) => (
                <div key={property.id} className="property-card group">
                  <div className="property-card-image">
                    <img
                      src={property.imageUrl || property.images?.[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=2070&q=80'}
                      alt={property.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="property-card-overlay"></div>
                    <div className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-1 text-xs font-semibold text-white">
                      Featured
                    </div>
                    <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-slate-800">
                      ${property.price}/mo
                    </div>
                  </div>
                  <div className="property-card-content">
                    <h3 className="mb-2 text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {property.title}
                    </h3>
                    <p className="property-location mb-4">
                      📍 {property.location}
                    </p>
                    <div className="mb-4 flex items-center gap-6 text-sm text-slate-600">
                      <span className="flex items-center gap-1">
                        🛏️ {property.bedrooms} beds
                      </span>
                      <span className="flex items-center gap-1">
                        🚿 {property.bathrooms} baths
                      </span>
                      <span className="flex items-center gap-1">
                        📏 {property.size} sq ft
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="property-price">
                        ${property.price.toLocaleString()}/mo
                      </div>
                      <Link
                        to={`/properties/${property.id}`}
                        className="btn btn-primary"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-20">
              <div className="loading-spinner text-blue-600"></div>
              <span className="ml-3 text-lg text-slate-600">Loading properties...</span>
            </div>
          )}

          <div className="mt-16 text-center">
            <Link
              to="/search"
              className="btn btn-outline text-lg px-8 py-4"
            >
              View All Properties →
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="section bg-white">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold gradient-text">
              How It Works
            </h2>
            <p className="text-xl text-slate-600">
              Get your dream home in just 3 simple steps
            </p>
          </div>

          <div className="grid gap-12 md:grid-cols-3">
            {/* Step 1 */}
            <div className="group text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg transition-transform group-hover:scale-110">
                <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-slate-900">Search & Discover</h3>
              <p className="text-slate-600 leading-relaxed">
                Browse thousands of verified listings with high-quality photos, virtual tours, and detailed information about each property.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg transition-transform group-hover:scale-110">
                <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-slate-900">Schedule Visit</h3>
              <p className="text-slate-600 leading-relaxed">
                Book property visits at your convenience or take virtual tours from anywhere. Our smart scheduling system makes it easy.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-lg transition-transform group-hover:scale-110">
                <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-slate-900">Secure & Move In</h3>
              <p className="text-slate-600 leading-relaxed">
                Complete the rental process online with secure payments, digital agreements, and hassle-free move-in experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 text-white">
        <div className="container mx-auto px-4">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="mb-6 text-4xl font-bold lg:text-5xl">
                Ready to List Your Property?
              </h2>
              <p className="mb-8 text-xl text-blue-100 leading-relaxed">
                Join thousands of landlords who trust our platform. Get verified tenants, secure payments, and comprehensive property management tools.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link
                  to="/dashboard"
                  className="btn bg-white text-blue-600 hover:bg-blue-50 text-lg px-8 py-4"
                >
                  🏠 List Your Property
                </Link>
                <Link
                  to="/search"
                  className="btn btn-outline border-white text-white hover:bg-white hover:text-blue-600 text-lg px-8 py-4"
                >
                  🔍 Browse Properties
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="glass rounded-3xl p-8 text-center">
                <div className="mb-4 text-6xl">📈</div>
                <h3 className="mb-2 text-2xl font-bold">Earn More</h3>
                <p className="text-blue-100">
                  Properties listed on our platform get 40% more views and rent 25% faster than average.
                </p>
              </div>
              <div className="absolute -top-4 -right-4 h-8 w-8 animate-bounce rounded-full bg-yellow-400"></div>
              <div className="absolute -bottom-4 -left-4 h-6 w-6 animate-pulse rounded-full bg-pink-400"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Action Button */}
      <Link to="/search" className="fab">
        🔍
      </Link>
    </div>
  );
};

export default HomePage;