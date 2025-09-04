import type { UseFormRegister, FieldValues, FieldErrors, Path } from 'react-hook-form';

interface FormInputProps<T extends FieldValues> {
  id: Path<T>;
  label: string;
  type?: string;
  placeholder?: string;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  autoComplete?: string;
  min?: string | number;
  max?: string | number;
  step?: string | number;
}

const FormInput = <T extends FieldValues>({
  id,
  label,
  type = 'text',
  placeholder,
  register,
  errors,
  required = false,
  disabled = false,
  className = '',
  autoComplete,
  min,
  max,
  step,
}: FormInputProps<T>) => {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        min={min}
        max={max}
        step={step}
        className={`w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 ${errors[id] ? 'border-red-500' : ''} ${className}`}
        {...register(id)}
      />
      {errors[id] && (
        <p className="mt-1 text-sm text-red-600">{errors[id]?.message as string}</p>
      )}
    </div>
  );
};

export default FormInput;