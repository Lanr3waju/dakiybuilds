'use client'
import { DakiyStore } from '@/context/context'
import { useContext, useEffect, useState } from 'react'
import Image from 'next/image'
import BlueprintPlaceholder from '../../utils/BlueprintPlaceholder'

function ProjectDetails() {
  const { project } = useContext(DakiyStore)
  const [pictureSrc, setPictureSrc] = useState(null)
  const [isImageLoading, setIsImageLoading] = useState(true)

  useEffect(() => {
    // Reads the actual stored path (site_picture_path) instead of
    // re-deriving a filename from the project's name - see
    // JobDetailsComponent.jsx for why that used to collide between
    // projects with similar names. Trusted directly (no separate
    // existence-check fetch) since it's only ever set right after a
    // confirmed-successful upload - that extra fetch was its own
    // point of failure independent of whether the image existed.
    if (!project.site_picture_path) {
      setPictureSrc(null)
      setIsImageLoading(false)
      return
    }

    setPictureSrc(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project-site-picture/${project.site_picture_path}`
    )
    setIsImageLoading(false)
  }, [project.site_picture_path])

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-panel shadow-sm transition-shadow hover:shadow-md">
      {isImageLoading ? (
        <div className="flex h-64 items-center justify-center bg-line/30">
          <span className="loading loading-dots loading-md text-chalk"></span>
        </div>
      ) : pictureSrc ? (
        <Image
          className="h-64 w-full object-cover"
          priority
          quality={100}
          width={500}
          height={300}
          src={pictureSrc}
          alt="Picture of site"
        />
      ) : (
        <BlueprintPlaceholder />
      )}
      <div className="p-5">
        <p className="font-Jakarta text-xs font-semibold uppercase tracking-[0.2em] text-chalk">
          {project.type || 'General Project'}
        </p>
        <h2 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete">
          {project.name}
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="font-Jakarta text-xs font-semibold uppercase tracking-wider text-steel">
              Location
            </p>
            <p className="mt-1 font-Jakarta text-sm font-medium text-concrete">
              {project.location || '—'}
            </p>
          </div>
          <div>
            <p className="font-Jakarta text-xs font-semibold uppercase tracking-wider text-steel">
              Client
            </p>
            <p className="mt-1 font-Jakarta text-sm font-medium text-concrete">
              {project.client_name || '—'}
            </p>
          </div>
        </div>

        {project.project_description && (
          <div className="mt-4">
            <p className="font-Jakarta text-xs font-semibold uppercase tracking-wider text-steel">
              Description
            </p>
            <p className="mt-1 font-Jakarta text-sm leading-relaxed text-steel">
              {project.project_description}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default ProjectDetails
