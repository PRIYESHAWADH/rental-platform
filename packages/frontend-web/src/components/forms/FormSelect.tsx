import type { UseFormRegister, FieldValues, FieldErrors, Path } from 'react-hook-form';

interface Option {
  value: string;
  label: string;
}

interface FormSelectProps<T extends FieldValues> {
  id: Path<T>;
  label: string;
  options: Option[];
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  defaultValue?: string;
}

const FormSelect = <T extends FieldValues>({
  id,
  label,
  options,
  register,
  errors,
  required = false,
  disabled = false,
  className = '',
  defaultValue,
}: FormSelectProps<T>) => {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <select
        id={id}
        disabled={disabled}
        defaultValue={defaultValue}
        className={`w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 ${errors[id] ? 'border-red-500' : ''} ${className}`}
        {...register(id)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {errors[id] && (
        <p className="mt-1 text-sm text-red-600">{errors[id]?.message as string}</p>
      )}
    </div>
  );
};

export default FormSelect;