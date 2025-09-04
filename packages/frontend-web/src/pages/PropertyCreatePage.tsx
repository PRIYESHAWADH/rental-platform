import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput, FormTextarea, FormSelect } from '../components/forms';
import { usePropertiesStore } from '../stores';

// Form validation schema
const propertySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Price must be a positive number',
  }),
  bedrooms: z.string().refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
    message: 'Bedrooms must be a non-negative number',
  }),
  bathrooms: z.string().refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
    message: 'Bathrooms must be a non-negative number',
  }),
  propertyType: z.string().min(1, 'Property type is required'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  city: z.string().min(2, 'City must be at least 2 characters'),
  state: z.string().min(2, 'State must be at least 2 characters'),
  zipCode: z.string().min(3, 'Zip code must be at least 3 characters'),
  country: z.string().min(2, 'Country must be at least 2 characters'),
});

type PropertyFormValues = z.infer<typeof propertySchema>;

const PropertyCreatePage = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const navigate = useNavigate();
  const { createProperty, loading } = usePropertiesStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: '',
      description: '',
      price: '',
      bedrooms: '',
      bathrooms: '',
      propertyType: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileArray = Array.from(e.target.files);
      setImages((prevImages) => [...prevImages, ...fileArray]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: PropertyFormValues) => {
    setServerError(null);
    try {
      const formData = new FormData();
      
      // Add form fields to FormData
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value);
      });
      
      // Add images to FormData
      images.forEach((image) => {
        formData.append('images', image);
      });
      
      const propertyId = await createProperty(formData);
      if (propertyId) {
        navigate(`/properties/${propertyId}`);
      }
    } catch (error: any) {
      setServerError(error.message || 'Failed to create property. Please try again.');
    }
  };

  const propertyTypes = [
    { value: 'apartment', label: 'Apartment' },
    { value: 'house', label: 'House' },
    { value: 'condo', label: 'Condo' },
    { value: 'townhouse', label: 'Townhouse' },
    { value: 'studio', label: 'Studio' },
    { value: 'villa', label: 'Villa' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold">Create New Property Listing</h1>
        
        {serverError && (
          <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
            {serverError}
          </div>
        )}
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 rounded-lg bg-white p-6 shadow-md">
          <div>
            <h2 className="mb-4 text-xl font-semibold">Basic Information</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormInput
                id="title"
                label="Title"
                type="text"
                register={register}
                errors={errors}
                placeholder="Cozy 2-bedroom apartment in downtown"
              />
              
              <FormSelect
                id="propertyType"
                label="Property Type"
                options={propertyTypes}
                register={register}
                errors={errors}
              />
              
              <FormInput
                id="price"
                label="Price per night ($)"
                type="number"
                min="0"
                step="0.01"
                register={register}
                errors={errors}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  id="bedrooms"
                  label="Bedrooms"
                  type="number"
                  min="0"
                  register={register}
                  errors={errors}
                />
                
                <FormInput
                  id="bathrooms"
                  label="Bathrooms"
                  type="number"
                  min="0"
                  step="0.5"
                  register={register}
                  errors={errors}
                />
              </div>
            </div>
          </div>
          
          <div>
            <h2 className="mb-4 text-xl font-semibold">Description</h2>
            <FormTextarea
              id="description"
              label="Property Description"
              rows={6}
              register={register}
              errors={errors}
              placeholder="Describe your property, amenities, nearby attractions, etc."
            />
          </div>
          
          <div>
            <h2 className="mb-4 text-xl font-semibold">Location</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormInput
                id="address"
                label="Address"
                type="text"
                register={register}
                errors={errors}
              />
              
              <FormInput
                id="city"
                label="City"
                type="text"
                register={register}
                errors={errors}
              />
              
              <FormInput
                id="state"
                label="State/Province"
                type="text"
                register={register}
                errors={errors}
              />
              
              <FormInput
                id="zipCode"
                label="Zip/Postal Code"
                type="text"
                register={register}
                errors={errors}
              />
              
              <FormInput
                id="country"
                label="Country"
                type="text"
                register={register}
                errors={errors}
              />
            </div>
          </div>
          
          <div>
            <h2 className="mb-4 text-xl font-semibold">Images</h2>
            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Upload Property Images
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                You can upload multiple images. Recommended size: 1200x800 pixels.
              </p>
            </div>
            
            {images.length > 0 && (
              <div className="mt-4">
                <h3 className="mb-2 text-sm font-medium text-gray-700">Selected Images:</h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Property image ${index + 1}`}
                        className="h-24 w-full rounded-md object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 focus:outline-none"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-70"
            >
              {loading ? 'Creating...' : 'Create Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyCreatePage;