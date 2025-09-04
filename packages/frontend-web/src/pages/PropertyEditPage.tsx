import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput, FormTextarea, FormSelect } from '../components/forms';
import { usePropertiesStore } from '../stores';
import type { Property } from '../types';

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

const PropertyEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const navigate = useNavigate();
  const { fetchPropertyById, updateProperty, loading } = usePropertiesStore();
  const [property, setProperty] = useState<Property | null>(null);

  const {
    register,
    handleSubmit,
    reset,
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

  useEffect(() => {
    const fetchProperty = async () => {
      if (id) {
        try {
          const propertyData = await fetchPropertyById(id);
          if (propertyData) {
            setProperty(propertyData);
            reset({
              title: propertyData.title,
              description: propertyData.description,
              price: propertyData.price.toString(),
              bedrooms: propertyData.bedrooms.toString(),
              bathrooms: propertyData.bathrooms.toString(),
              propertyType: propertyData.propertyType,
              address: propertyData.address,
              city: propertyData.city,
              state: propertyData.state,
              zipCode: (propertyData as any).zipCode || '',
              country: propertyData.country,
            });
            setExistingImages(propertyData.images || []);
          }
        } catch (error: any) {
          setServerError(error.message || 'Failed to fetch property details');
        }
      }
    };

    fetchProperty();
  }, [id, fetchPropertyById, reset]);

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileArray = Array.from(e.target.files);
      setNewImages((prevImages) => [...prevImages, ...fileArray]);
    }
  };

  const removeNewImage = (index: number) => {
    setNewImages((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  const removeExistingImage = (imageUrl: string) => {
    setExistingImages((prevImages) => prevImages.filter((img) => img !== imageUrl));
    setImagesToDelete((prevImages) => [...prevImages, imageUrl]);
  };

  const onSubmit = async (data: PropertyFormValues) => {
    if (!id) return;
    
    setServerError(null);
    setSuccessMessage(null);
    
    try {
      const formData = new FormData();
      
      // Add form fields to FormData
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value);
      });
      
      // Add new images to FormData
      newImages.forEach((image) => {
        formData.append('newImages', image);
      });
      
      // Add images to delete
      if (imagesToDelete.length > 0) {
        formData.append('imagesToDelete', JSON.stringify(imagesToDelete));
      }
      
      await updateProperty(id, formData);
      setSuccessMessage('Property updated successfully');
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (error: any) {
      setServerError(error.message || 'Failed to update property. Please try again.');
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

  if (!property && !serverError) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold">Edit Property Listing</h1>
        
        {serverError && (
          <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
            {serverError}
          </div>
        )}
        
        {successMessage && (
          <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700">
            {successMessage}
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
            
            {/* Existing Images */}
            {existingImages.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-medium text-gray-700">Current Images:</h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {existingImages.map((imageUrl, index) => (
                    <div key={index} className="relative">
                      <img
                        src={imageUrl}
                        alt={`Property image ${index + 1}`}
                        className="h-24 w-full rounded-md object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(imageUrl)}
                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 focus:outline-none"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Upload New Images */}
            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Upload New Images
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleNewImageChange}
                className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                You can upload multiple images. Recommended size: 1200x800 pixels.
              </p>
            </div>
            
            {/* New Images Preview */}
            {newImages.length > 0 && (
              <div className="mt-4">
                <h3 className="mb-2 text-sm font-medium text-gray-700">New Images to Upload:</h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {newImages.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`New property image ${index + 1}`}
                        className="h-24 w-full rounded-md object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeNewImage(index)}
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
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyEditPage;