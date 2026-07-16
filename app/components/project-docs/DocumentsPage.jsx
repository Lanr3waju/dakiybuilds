'use client'
import { DakiyStore } from '@/context/context'
import AddDocs from './AddDocs'
import DocType from './DocType'
import SearchDocs from './SearchDocs'
import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { getDocuments } from './supabaseTables'

function DocumentsPage() {
  const { project, loading } = useContext(DakiyStore)
  const [documents, setDocuments] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [sortNewestFirst, setSortNewestFirst] = useState(true)

  const projectId = project?.id

  useEffect(() => {
    const loadDocuments = async () => {
      if (projectId) {
        const data = await getDocuments(projectId)
        setDocuments(data)
      }
    }
    loadDocuments()
  }, [projectId])

  const handleUploaded = (newDoc) => {
    setDocuments((prev) => [newDoc, ...prev])
  }

  const handleDeleted = (id) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id))
  }

  const filteredDocuments = documents
    .filter((doc) =>
      doc.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((doc) => (categoryFilter ? doc.category === categoryFilter : true))
    .sort((a, b) =>
      sortNewestFirst
        ? new Date(b.created_at) - new Date(a.created_at)
        : new Date(a.created_at) - new Date(b.created_at)
    )

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-transparent">
        <span className="loading loading-dots loading-lg"></span>
        <p className="mt-4 text-lg">Fetching your project documents, please hold on...</p>
      </div>
    )
  }

  return Object.keys(project).length > 0 ? (
    <section className="p-4">
      <SearchDocs
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        sortNewestFirst={sortNewestFirst}
        setSortNewestFirst={setSortNewestFirst}
      />
      <AddDocs projectId={projectId} onUploaded={handleUploaded} />
      <DocType
        name="Document"
        documents={filteredDocuments}
        onDeleted={handleDeleted}
      />
    </section>
  ) : (
    <h1 className="m-7 rounded-lg border-2 border-error bg-error-content p-2 text-center text-lg font-bold uppercase text-error">
      Add and Select a Project{' '}
      <Link className="link link-info" href="/all-jobs">
        Here
      </Link>{' '}
      to access the Project Docs
    </h1>
  )
}

export default DocumentsPage
