import type { UseFormRegister, FieldValues, FieldErrors, Path } from 'react-hook-form';

interface FormTextareaProps<T extends FieldValues> {
  id: Path<T>;
  label: string;
  placeholder?: string;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  rows?: number;
}

const FormTextarea = <T extends FieldValues>({
  id,
  label,
  placeholder,
  register,
  errors,
  required = false,
  disabled = false,
  className = '',
  rows = 4,
}: FormTextareaProps<T>) => {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 ${errors[id] ? 'border-red-500' : ''} ${className}`}
        {...register(id)}
      />
      {errors[id] && (
        <p className="mt-1 text-sm text-red-600">{errors[id]?.message as string}</p>
      )}
    </div>
  );
};

export default FormTextarea;