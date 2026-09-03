'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useContext, useEffect, useState } from 'react'
import { DakiyStore } from '@/context/context'
import { getAcronym } from '../utils/getAcronym'
import { useIsOrgAdmin } from '../utils/usePermissions'
import { getUnreadCount } from '../boardrooms/supabaseTables'
import {
  AccountCircle,
  AddCircleOutline,
  AutoAwesome,
  BusinessCenterRounded,
  CalendarMonth,
  Dashboard,
  Folder,
  ChatSharp,
  Notes,
  People,
  RequestQuote,
  Settings,
  BarChartSharp,
} from '@mui/icons-material'

const baseNavItems = [
  { href: '/dakiyboard', label: 'DakiyBoard', icon: Dashboard },
  { href: '/ai-insights', label: 'AI Insights', icon: AutoAwesome },
  { href: '/project-documents', label: 'Documents', icon: Folder },
  { href: '/project-schedule', label: 'Schedule', icon: CalendarMonth },
  { href: '/boardrooms', label: 'Boardrooms', icon: ChatSharp, showUnreadBadge: true },
  { href: '/project-team', label: 'Team', icon: People },
  { href: '/project-logs', label: 'Logs', icon: Notes },
  { href: '/project-finances', label: 'Finances', icon: RequestQuote },
  { href: '/all-jobs', label: 'All Jobs', icon: BusinessCenterRounded },
]

const settingsItems = [
  { href: '/project-settings', label: 'Project Settings', icon: Settings },
  { href: '/account-settings', label: 'Account Settings', icon: AccountCircle },
]

function NavLink({ href, label, icon: Icon, collapsed, onNavigate, showUnreadBadge, unreadCount }) {
  const pathname = usePathname()
  const isActive =
    href === '/dakiyboard' ? pathname === href : pathname.startsWith(href)

  return (
    <Link
      href={href}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      className={`group flex items-center gap-3 border-l-2 px-3 py-2.5 font-Mono text-xs uppercase tracking-widest transition-colors ${
        isActive
          ? 'border-safety bg-safety/10 text-safety'
          : 'border-transparent text-steel hover:bg-line/40 hover:text-concrete'
      }`}
    >
      <span className="relative shrink-0">
        <Icon fontSize="small" />
        {showUnreadBadge && unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-safety px-1 font-Roboto text-[10px] font-bold normal-case text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </span>
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  )
}

export function SidebarNav({ collapsed, onNavigate }) {
  const { project } = useContext(DakiyStore)
  const { isOrgAdmin } = useIsOrgAdmin()
  const pathname = usePathname()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!project?.id) return

    const refresh = () => getUnreadCount(project.id).then(setUnreadCount)
    refresh()

    // Polling rather than a live subscription here deliberately - the
    // chat itself is realtime (see BoardroomChat.jsx), but keeping a
    // sidebar-wide subscription open across every boardroom just for
    // a badge count isn't worth the added complexity. 30s is frequent
    // enough for a badge, not for the conversation itself.
    const interval = setInterval(refresh, 30000)
    return () => clearInterval(interval)
  }, [project?.id, pathname])

  const navItems = [
    ...baseNavItems,
    ...(isOrgAdmin
      ? [{ href: '/portfolio', label: 'Portfolio', icon: BarChartSharp }]
      : []),
  ]

  return (
    <nav className="flex flex-col gap-1 px-2">
      {navItems.map((item) => (
        <NavLink
          key={item.href}
          {...item}
          collapsed={collapsed}
          onNavigate={onNavigate}
          unreadCount={item.showUnreadBadge ? unreadCount : 0}
        />
      ))}
      <div className="my-2 border-t border-line" />
      {settingsItems.map((item) => (
        <NavLink key={item.href} {...item} collapsed={collapsed} onNavigate={onNavigate} />
      ))}
    </nav>
  )
}

export function ProjectSwitcher({ collapsed, onNavigate }) {
  const { projects, project } = useContext(DakiyStore)
  const { isOrgAdmin } = useIsOrgAdmin()

  return (
    <div className="mt-4 px-2">
      {isOrgAdmin && (
        <div className="flex flex-col gap-2">
          <Link
            href="/add-job"
            onClick={onNavigate}
            title={collapsed ? 'Add Job' : undefined}
            className="flex items-center gap-2 rounded-sm bg-safety px-3 py-2.5 font-Mono text-xs uppercase tracking-widest text-ink transition-transform hover:-translate-y-0.5"
          >
            <AddCircleOutline fontSize="small" className="shrink-0" />
            {!collapsed && 'Add Job'}
          </Link>

          <Link
            href="/portfolio"
            onClick={onNavigate}
            title={collapsed ? 'Portfolio View' : undefined}
            className="flex items-center gap-2 rounded-sm border border-line bg-panel/50 px-3 py-2.5 font-Mono text-xs uppercase tracking-widest text-concrete transition-colors hover:border-safety hover:text-safety"
          >
            <BarChartSharp fontSize="small" className="shrink-0" />
            {!collapsed && 'Portfolio View'}
          </Link>
        </div>
      )}

      {!collapsed && (
        <>
          <p className="mt-5 px-1 font-Mono text-xs uppercase tracking-widest text-steel">
            Your Projects
          </p>
          <div className="mt-2 flex flex-col gap-1">
            {projects && projects.length > 0 ? (
              projects.map(({ id, name }) => (
                <Link
                  key={id}
                  href={`/all-jobs/${id}`}
                  onClick={onNavigate}
                  className={`truncate rounded-sm px-3 py-2 font-Plex text-sm transition-colors ${
                    project?.id === id
                      ? 'bg-line text-concrete'
                      : 'text-steel hover:bg-line/40 hover:text-concrete'
                  }`}
                  title={name}
                >
                  {getAcronym(name)} <span className="opacity-60">— {name}</span>
                </Link>
              ))
            ) : (
              <p className="px-1 font-Plex text-xs text-steel opacity-70">
                No projects yet.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
