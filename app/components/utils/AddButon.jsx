import Link from 'next/link'

function AddButon({ addText, route }) {
  return (
    <Link
      href={`/${route}`}
      className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg bg-safety px-4 py-3 font-Roboto text-xs uppercase tracking-widest text-white transition-transform hover:-translate-y-0.5"
    >
      + {addText}
    </Link>
  )
}

export default AddButon
