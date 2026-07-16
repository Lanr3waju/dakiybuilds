'use client'
import HorizontalLine from '../utils/HorizontalLine'
import { DescriptionSharp, DeleteOutlineSharp } from '@mui/icons-material'
import { deleteDocument } from './supabaseTables'

function DocType({ name, documents, onDeleted }) {
  const handleDelete = async (id, filePath) => {
    const { success } = await deleteDocument(id, filePath)
    if (success) onDeleted?.(id)
  }

  return (
    <section className="mt-5">
      <h2 className="font-semibold uppercase text-primary md:text-lg">
        {name}s {documents.length > 0 && `(${documents.length})`}
      </h2>
      <HorizontalLine />
      {documents.length === 0 ? (
        <p className="mt-4 text-center opacity-60">
          No documents uploaded to this project yet.
        </p>
      ) : (
        <ul className="mx-auto flex w-full flex-wrap justify-start gap-4">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="group relative flex w-36 flex-col items-center rounded-md border border-base-300 p-3 text-center md:w-44"
            >
              <a href={doc.file_url} target="_blank" rel="noreferrer">
                <DescriptionSharp className="h-16 w-16 text-primary" />
              </a>
              <p className="mt-2 line-clamp-2 w-full break-words text-xs font-medium">
                {doc.name}
              </p>
              <span className="badge badge-ghost badge-sm mt-1">
                {doc.category}
              </span>
              <button
                onClick={() => handleDelete(doc.id, doc.file_path)}
                className="btn btn-circle btn-error btn-xs absolute right-1 top-1 opacity-0 transition-opacity group-hover:opacity-100"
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
