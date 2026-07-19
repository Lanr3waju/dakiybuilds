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
      <label htmlFor={name} className="block font-Mono text-xs uppercase tracking-widest text-steel">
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
          type === 'tel' || type === 'number' ? 'font-Mono tabular-nums' : ''
        } ${error ? 'input-error' : 'input-bordered'}`}
      />
      {error && (
        <p className="mt-1 font-Plex text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
