import type { UseFormRegister, FieldValues, FieldErrors, Path } from 'react-hook-form';

interface FormCheckboxProps<T extends FieldValues> {
  id: Path<T>;
  label: React.ReactNode;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  disabled?: boolean;
  className?: string;
}

const FormCheckbox = <T extends FieldValues>({
  id,
  label,
  register,
  errors,
  disabled = false,
  className = '',
}: FormCheckboxProps<T>) => {
  return (
    <div className={`mb-4 flex items-start ${className}`}>
      <div className="flex h-5 items-center">
        <input
          id={id}
          type="checkbox"
          disabled={disabled}
          className={`h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 ${errors[id] ? 'border-red-500' : ''}`}
          {...register(id)}
        />
      </div>
      <div className="ml-3 text-sm">
        <label htmlFor={id} className="font-medium text-gray-700">
          {label}
        </label>
        {errors[id] && (
          <p className="mt-1 text-sm text-red-600">{errors[id]?.message as string}</p>
        )}
      </div>
    </div>
  );
};

export default FormCheckbox;