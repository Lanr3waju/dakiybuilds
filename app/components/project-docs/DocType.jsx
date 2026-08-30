'use client'
import { DescriptionSharp, DeleteOutlineSharp } from '@mui/icons-material'
import { deleteDocument } from './supabaseTables'

function DocType({ name, documents, onDeleted }) {
  const handleDelete = async (id, filePath) => {
    const { success } = await deleteDocument(id, filePath)
    if (success) onDeleted?.(id)
  }

  return (
    <section className="mt-5">
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        {name}s {documents.length > 0 && `(${documents.length})`}
      </p>
      {documents.length === 0 ? (
        <p className="mt-4 rounded-lg border border-line bg-panel p-6 text-center font-Roboto text-sm text-steel">
          No documents uploaded to this project yet.
        </p>
      ) : (
        <ul className="mt-3 flex w-full flex-wrap justify-start gap-3">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="group relative flex w-36 flex-col items-center rounded-lg border border-line bg-panel p-3 text-center md:w-44"
            >
              <a href={doc.file_url} target="_blank" rel="noreferrer">
                <DescriptionSharp className="h-14 w-14 text-chalk" />
              </a>
              <p className="mt-2 line-clamp-2 w-full break-words font-Roboto text-xs font-medium text-concrete">
                {doc.name}
              </p>
              <span className="mt-1 rounded-lg bg-line px-2 py-0.5 font-Roboto text-xs uppercase tracking-widest text-steel">
                {doc.category}
              </span>
              <button
                onClick={() => handleDelete(doc.id, doc.file_path)}
                className="absolute right-1 top-1 rounded-full bg-canvas/80 p-1 text-steel opacity-0 transition-opacity hover:text-red-700 group-hover:opacity-100"
                aria-label="Delete document"
              >
                <DeleteOutlineSharp fontSize="small" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default DocType
