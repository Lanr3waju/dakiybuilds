import Link from 'next/link'

function AddButon({ addText, route }) {
  return (
    <Link
      href={`/${route}`}
      className="mb-4 flex w-full items-center justify-center gap-2 rounded-sm bg-safety px-4 py-3 font-Mono text-xs uppercase tracking-widest text-ink transition-transform hover:-translate-y-0.5"
    >
      + {addText}
    </Link>
  )
}

export default AddButon
