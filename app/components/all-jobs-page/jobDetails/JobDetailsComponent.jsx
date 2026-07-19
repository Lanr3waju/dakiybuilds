'use client'
import Image from 'next/image'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { usePathname } from 'next/navigation'
import { useContext, useEffect, useState } from 'react'
import addCommasToMoney from '../../utils/addCommasToNos'
import replaceSpacesWithHyphensAndLowerCase from '../../utils/replaceSpacesWithHyphens'
import LoadJobModal from './modals/LoadJobModal'
import DeleteJobState from './DeleteJobState'
import { getWeeksBetween } from '../../add-job/calculateProjectDuration'
import { addNewLineBeforeHyphen } from '../../utils/formatProjectDescription'
import UpdateNotification from './jobUpdates/UpdateNotification'
import { getProjectsPlus } from './supabaseTables'
import { updateCurrentProject } from '@/context/supabaseTables'
import EditJobState from './EditJobState'
import BlueprintPlaceholder from '../../utils/BlueprintPlaceholder'
import LoadingScreen from '../../utils/LoadingScreen'
import {
  FolderSharp,
  GroupsSharp,
  CalendarMonthSharp,
} from '@mui/icons-material'

const rowLabel = 'block font-Mono text-xs uppercase tracking-widest text-steel'

// A single, clear timeline status instead of three overlapping
// date-math fields (total duration, remaining time, and lapse time,
// which said largely the same thing three different ways).
function getTimelineStatus(startDate, finishDate) {
  const start = Date.parse(startDate)
  const end = Date.parse(finishDate)
  const now = Date.now()

  if (isNaN(start) || isNaN(end)) return { label: 'Dates not set', tone: 'default' }
  if (now < start) return { label: 'Not started yet', tone: 'default' }

  const weeksLeft = (end - now) / (7 * 24 * 60 * 60 * 1000)
  if (weeksLeft < 0) {
    return {
      label: `${Math.abs(weeksLeft).toFixed(1)} week(s) overdue`,
      tone: 'warning',
    }
  }
  return { label: `${weeksLeft.toFixed(1)} week(s) remaining`, tone: 'default' }
}

function JobDetailsComponent() {
  const pathname = usePathname()
  const {
    projects,
    projectSumAndDate,
    setCurrentProjectId,
    project,
    setProject,
    totalBudget,
    totalExpenditure,
  } = useContext(DakiyStore)
  const [currentProject, setCurrentProject] = useState({})
  const [deleteState, setDeleteState] = useState(false)
  const [editState, setEditState] = useState(false)
  const [update, setUpdate] = useState(false)
  const [contractPayments, setContractPayments] = useState(0)
  const [pictureSrc, setPictureSrc] = useState('')
  const [loading, setLoading] = useState(true)
  const currency = currentProject?.currency || 'USD'

  const getProjectUpdates = async (id, initial_advance_payment) => {
    const results = await getProjectsPlus(id)
    let totalContractPayments = 0
    if (results) {
      results.forEach(({ subsequent_payments }) => {
        if (subsequent_payments) {
          totalContractPayments += Number(subsequent_payments)
        }
      })
      setContractPayments(
        Number(totalContractPayments) + Number(initial_advance_payment)
      )
    }
  }

  useEffect(() => {
    if (currentProject.name) {
      const formattedName = replaceSpacesWithHyphensAndLowerCase(currentProject.name)
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project-site-picture/${formattedName}`

      fetch(url)
        .then((response) => {
          if (response.ok && response.headers.get('content-type').includes('image')) {
            setPictureSrc(url)
          } else {
            setPictureSrc(null)
          }
        })
        .catch(() => {
          setPictureSrc(null)
        })
    } else {
      setPictureSrc(null)
    }
  }, [currentProject.name])

  useEffect(() => {
    const projectID = pathname.replace('/all-jobs/', '')
    setCurrentProjectId(projectID)
    const selectedProject = projects?.find(({ id }) => projectID === id)
    if (selectedProject) {
      setCurrentProject(selectedProject)
      setLoading(false)
      getProjectUpdates(
        selectedProject.id,
        selectedProject.initial_advance_payment
      )
    }
  }, [pathname, projects, setCurrentProjectId, project])

  useEffect(() => {
    if (
      currentProject.new_contract_sum ||
      currentProject.new_finish_date ||
      currentProject.latest_client_payment
    ) {
      setUpdate(true)
    }
  }, [currentProject])

  // Quick-nav to another feature area for THIS project: makes it the
  // active project first (same as "Load this project"), then goes
  // straight to the destination, instead of requiring a separate load
  // step before the link is even useful.
  const goToSection = async (path) => {
    await updateCurrentProject(currentProject.id)
    setProject(currentProject)
  }

  if (loading) {
    return <LoadingScreen />
  }

  const timeline = getTimelineStatus(currentProject.start_date, projectSumAndDate.projectFinishDate)

  return (
    <>
      <LoadJobModal currentProject={currentProject} />
      {editState ? (
        <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
          <EditJobState
            currentProject={currentProject}
            contractPayments={contractPayments}
            setEditState={setEditState}
          />
        </div>
      ) : (
        <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
          <header>
            <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
              {currentProject.type || 'Project'}
            </p>
            <h1 className="mt-1 font-Shoulders text-2xl font-black uppercase text-concrete md:text-3xl">
              {currentProject.name}{' '}
              <span className="font-Plex text-lg font-normal normal-case text-steel">
                ({currentProject.location})
              </span>
            </h1>
          </header>

          {update && <UpdateNotification projectID={currentProject.id} />}

          {/* Progress + quick nav */}
          <section className="mt-4 rounded-sm border border-line bg-panel p-4">
            <div className="flex items-center justify-between font-Mono text-xs uppercase tracking-widest text-steel">
              <span>Progress</span>
              <span className="tabular-nums text-concrete">{currentProject.progress || 0}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-safety transition-[width] duration-500"
                style={{ width: `${currentProject.progress || 0}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/project-team"
                onClick={() => goToSection('/project-team')}
                className="flex items-center gap-1.5 rounded-sm border border-line px-3 py-1.5 font-Mono text-xs uppercase tracking-widest text-steel hover:border-chalk hover:text-chalk"
              >
                <GroupsSharp fontSize="small" /> Team
              </Link>
              <Link
                href="/project-documents"
                onClick={() => goToSection('/project-documents')}
                className="flex items-center gap-1.5 rounded-sm border border-line px-3 py-1.5 font-Mono text-xs uppercase tracking-widest text-steel hover:border-chalk hover:text-chalk"
              >
                <FolderSharp fontSize="small" /> Documents
              </Link>
              <Link
                href="/project-schedule"
                onClick={() => goToSection('/project-schedule')}
                className="flex items-center gap-1.5 rounded-sm border border-line px-3 py-1.5 font-Mono text-xs uppercase tracking-widest text-steel hover:border-chalk hover:text-chalk"
              >
                <CalendarMonthSharp fontSize="small" /> Schedule
              </Link>
            </div>
          </section>

          <section className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Left: site picture + financial summary */}
            <section className="rounded-sm border border-line bg-panel p-4">
              {pictureSrc ? (
                <Image
                  className="h-auto w-full rounded-sm object-contain"
                  priority
                  quality={100}
                  width={800}
                  height={500}
                  src={pictureSrc}
                  alt="Picture of site"
                />
              ) : (
                <BlueprintPlaceholder className="h-72 rounded-sm" />
              )}

              <div className="mt-4 flex flex-col gap-3">
                <p>
                  <span className={rowLabel}>Project Contract Sum</span>
                  <span className="font-Mono text-lg tabular-nums text-concrete">
                    {currency} {addCommasToMoney(projectSumAndDate.projectContractSum)}
                  </span>
                </p>
                <p>
                  <span className={rowLabel}>Balance Due to Contractor</span>
                  <span className="font-Mono text-lg tabular-nums text-concrete">
                    {currency} {addCommasToMoney(projectSumAndDate.projectContractSum - contractPayments)}
                  </span>
                </p>
                <p>
                  <span className={rowLabel}>Initial Advance Payment</span>
                  <span className="font-Mono text-sm tabular-nums text-steel">
                    {currency} {addCommasToMoney(currentProject.initial_advance_payment)}
                  </span>
                </p>
                <p>
                  <span className={rowLabel}>Total Contract Payments</span>
                  <span className="font-Mono text-sm tabular-nums text-steel">
                    {currency} {addCommasToMoney(contractPayments)}
                  </span>
                </p>
                <p>
                  <span className={rowLabel}>Budget</span>
                  <span className="font-Mono text-sm tabular-nums text-steel">
                    {currency} {addCommasToMoney(totalBudget)}
                  </span>
                </p>
                <p>
                  <span className={rowLabel}>Expenditure</span>
                  <span className="font-Mono text-sm tabular-nums text-steel">
                    {currency} {addCommasToMoney(totalExpenditure)}
                  </span>
                </p>
              </div>
            </section>

            {/* Right: project + client details, actions */}
            <section className="rounded-sm border border-line bg-panel p-4">
              <p>
                <span className={rowLabel}>Project start date</span>
                <span className="font-Plex text-sm text-concrete">{currentProject.start_date}</span>
              </p>
              <p className="mt-3">
                <span className={rowLabel}>Estimated finish date</span>
                <span className="font-Plex text-sm text-concrete">{projectSumAndDate.projectFinishDate}</span>
              </p>
              <p className="mt-3">
                <span className={rowLabel}>Total planned duration</span>
                <span className="font-Plex text-sm text-concrete">
                  {getWeeksBetween(currentProject.start_date, projectSumAndDate.projectFinishDate)}
                </span>
              </p>
              <p className="mt-3">
                <span className={rowLabel}>Timeline status</span>
                <span className={`font-Plex text-sm ${timeline.tone === 'warning' ? 'text-safety' : 'text-concrete'}`}>
                  {timeline.label}
                </span>
              </p>

              <div className="my-4 border-t border-line" />

              <p className="capitalize">
                <span className={rowLabel}>Client name</span>
                <span className="font-Plex text-sm text-concrete">{currentProject.client_name || '—'}</span>
              </p>
              <p className="mt-3">
                <span className={rowLabel}>Client email</span>
                <span className="font-Plex text-sm text-concrete">{currentProject.client_email || '—'}</span>
              </p>
              {currentProject.client_phone && (
                <p className="mt-3">
                  <span className={rowLabel}>Client tel</span>
                  <span className="font-Plex text-sm text-concrete">{currentProject.client_phone}</span>
                </p>
              )}

              {currentProject.project_description && (
                <div className="mt-4 rounded-sm border border-line bg-ink p-3">
                  <p className={rowLabel}>Project description</p>
                  <p className="mt-1 font-Plex text-sm text-steel">
                    {addNewLineBeforeHyphen(currentProject.project_description)}
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-2">
                <button
                  onClick={() => window.load_job_modal.showModal()}
                  className="w-full rounded-sm bg-safety px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-ink"
                >
                  Load this project onto the app
                </button>
                <button
                  onClick={() => setEditState(true)}
                  className="w-full rounded-sm border border-chalk px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-chalk"
                >
                  Update this project
                </button>
                {deleteState ? (
                  <DeleteJobState
                    currentProject={currentProject}
                    setDeleteState={setDeleteState}
                  />
                ) : (
                  <button
                    onClick={() => setDeleteState(true)}
                    className="w-full rounded-sm border border-red-500 px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-red-400"
                  >
                    Delete project
                  </button>
                )}
              </div>
            </section>
          </section>
        </div>
      )}
    </>
  )
}

export default JobDetailsComponent
