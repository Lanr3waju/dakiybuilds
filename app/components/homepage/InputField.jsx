export default function InputField({
  name,
  type,
  value,
  onChange,
  placeholder,
  isError,
  errorMessage,
}) {
  return (
    <>
      <input
        className={`w-full rounded-lg border bg-canvas px-4 py-3 font-Roboto text-concrete placeholder:text-steel focus:border-chalk focus:outline-none focus:ring-0 ${
          isError ? 'border-red-400' : 'border-line'
        } mt-3`}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      <p className="mb-1 mt-1 font-Roboto text-xs text-red-700">
        {isError ? errorMessage : ' '}
      </p>
    </>
  )
}
