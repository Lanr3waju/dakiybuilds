import React, { useContext } from 'react'
import extractDate from '../utils/extractDateFromTimestamp'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { NotesSharp } from '@mui/icons-material'

function ProjectLogByTitles() {
    const { logs } = useContext(DakiyStore)
    return (
        <section className="mt-6">
            <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
                All logs {logs?.length > 0 && `(${logs.length})`}
            </p>
            <div className="mt-3 flex w-full flex-wrap gap-3 text-left">
                {logs?.length === 0 ? (
                    <p className="font-Roboto text-sm text-steel">
                        No logs yet — add today&apos;s update above.
                    </p>
                ) : (
                    logs?.map((log) => (
                        <Link
                            href={`project-logs/${log.id}`}
                            className="w-full rounded-lg border border-line bg-panel px-4 py-3 text-left transition-colors hover:border-chalk md:max-w-[320px]"
                            key={log.id}
                        >
                            <span className="flex items-center gap-2 font-Roboto text-sm font-medium capitalize text-concrete">
                                <NotesSharp fontSize="small" className="text-chalk" />
                                {log.title}
                            </span>
                            <div className="mt-2 font-Roboto text-xs uppercase tracking-widest text-steel">
                                {extractDate(log.created_at)}
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </section>
    )
}

export default ProjectLogByTitles
