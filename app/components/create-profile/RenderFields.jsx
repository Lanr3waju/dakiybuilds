export const renderInputField = (
  name,
  label,
  type,
  formData,
  handleChange,
  inputRef,
  error
) => {
  return (
    <div className="mb-4">
      <label htmlFor={name} className="block font-Roboto text-xs uppercase tracking-widest text-steel">
        {label}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        value={formData[name] || ''}
        onChange={handleChange}
        ref={inputRef}
        className={`input mt-1 w-full ${
          type === 'tel' || type === 'number' ? 'font-Roboto tabular-nums' : ''
        } ${error ? 'input-error' : 'input-bordered'}`}
      />
      {error && (
        <p className="mt-1 font-Roboto text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
