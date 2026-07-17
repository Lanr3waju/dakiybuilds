'use client'
import { DakiyStore } from '@/context/context'
import { useContext, useEffect, useState } from 'react'
import Image from 'next/image'
import replaceSpacesWithHyphensAndLowerCase from '../../utils/replaceSpacesWithHyphens'

function ProjectDetails() {
  const { project } = useContext(DakiyStore)
  const [pictureSrc, setPictureSrc] = useState('/logo.png')
  const [isImageLoading, setIsImageLoading] = useState(true)

  useEffect(() => {
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project-site-picture/${replaceSpacesWithHyphensAndLowerCase(
      project.name
    )}`

    fetch(url)
      .then((response) => {
        if (response.ok) {
          setPictureSrc(url)
        } else {
          setPictureSrc(
            'https://res.cloudinary.com/dbzorthz8/image/upload/v1710414091/logo_qbxief.png'
          )
        }
      })
      .catch(() => {
        setPictureSrc(
          'https://res.cloudinary.com/dbzorthz8/image/upload/v1710414091/logo_qbxief.png'
        )
      })
      .finally(() => {
        setIsImageLoading(false)
      })
  }, [project])

  return (
    <section className="overflow-hidden rounded-sm border border-line bg-panel">
      {isImageLoading ? (
        <div className="flex h-64 items-center justify-center bg-line/30">
          <span className="loading loading-dots loading-md text-chalk"></span>
        </div>
      ) : (
        <Image
          className="h-64 w-full object-cover"
          priority
          quality={100}
          width={500}
          height={300}
          src={pictureSrc}
          alt="Picture of site"
        />
      )}
      <div className="p-4">
        <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
          {project.type || 'Project'}
        </p>
        <h2 className="mt-1 font-Shoulders text-2xl font-black uppercase text-concrete">
          {project.name}
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="font-Mono text-[10px] uppercase tracking-widest text-steel">
              Location
            </p>
            <p className="mt-1 font-Plex text-sm text-concrete">
              {project.location || '—'}
            </p>
          </div>
          <div>
            <p className="font-Mono text-[10px] uppercase tracking-widest text-steel">
              Client
            </p>
            <p className="mt-1 font-Plex text-sm text-concrete">
              {project.client_name || '—'}
            </p>
          </div>
        </div>

        {project.project_description && (
          <div className="mt-4">
            <p className="font-Mono text-[10px] uppercase tracking-widest text-steel">
              Description
            </p>
            <p className="mt-1 font-Plex text-sm leading-relaxed text-steel">
              {project.project_description}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default ProjectDetails
