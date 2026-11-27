'use client'

import { createContext, useEffect, useRef, useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { fetchCurrentProjectId, getProjects, checkIsDemoUser } from './supabaseTables'
import { getBudgetsByProjectId, getExpendituresByProjectId } from '@/app/components/project-finance/supabaseTables'
import { getLogs } from '@/app/components/project-logs/supabaseTables'

// Create a context for managing and sharing state across components
export const DakiyStore = createContext();

// 30 seconds keeps repeated visits to the same project snappy
// (switching back to a project you were just on doesn't re-fetch)
// without data going stale for long. Individual queries below
// override this where a different lifetime makes more sense.
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
      },
    },
  })
}

function ContextInner({ children }) {
  const [project, setProject] = useState({}) // Current selected project
  const [projects, setProjects] = useState([]) // List of all projects
  const [currentProjectId, setCurrentProjectId] = useState('') // Current selected project ID
  const [expenditures, setExpenditures] = useState([]) // List of expenditures for the selected project
  const [totalBudget, setTotalBudget] = useState(0) // Total budget for the selected project
  const [totalExpenditure, setTotalExpenditure] = useState(0) // Total expenditure for the selected project
  const [logs, setLogs] = useState([]) // List of logs for the selected project
  const [localExpenditures, setLocalExpenditures] = useState({
    Labor: 0,
    Material: 0,
    Equipment: 0,
    Subcontractor: 0,
    Others: 0,
  });
  const [budgets, setBudgets] = useState({});

  const [updateFormData, setUpdateFormData] = useState({
    newFinishDate: '',
    newContractSum: '',
    subsequentPayments: '',
    description: '',
  });

  const [projectSumAndDate, setProjectSumAndDate] = useState({
    projectFinishDate: '',
    projectContractSum: '',
  });

  const [workingProjectSumAndDate, setWorkingProjectSumAndDate] = useState({
    workingProjectFinishDate: '',
    workingProjectContractSum: '',
  });

  // --- Data fetching, via React Query -------------------------------
  //
  // Every consumer of this context still reads plain state
  // (`project`, `projects`, `budgets`, `expenditures`, `logs`,
  // `loading`) and still calls the same setters they always have for
  // optimistic updates after their own mutations (BudgetForm calling
  // setBudgets, AddLogs calling setLogs, etc.) - none of that changed
  // deliberately, since ~30 files across the app rely on that exact
  // shape. What changed is *how* the underlying data gets fetched:
  // each of the four queries below is cached and deduped by React
  // Query instead of being an uncoordinated fetch-in-useEffect. Two
  // concrete wins that fall out of that: switching back to a project
  // you were already on reuses the cache instead of re-fetching, and
  // DashboardComponent's own projects fetch (see that file) now
  // shares this same ['projects'] cache entry instead of doing a
  // second, completely separate request every time you land on the
  // dashboard.
  const projectsQuery = useQuery({
    queryKey: ['projects'],
    // Wrapped in an arrow function - NOT `queryFn: getProjects`. React
    // Query calls queryFn(context), passing an internal object (with
    // a non-serializable AbortSignal among other things) as the first
    // argument. getProjects is a Next.js Server Action, so that
    // argument has to cross the server boundary and gets serialized -
    // which throws, since AbortSignal can't be serialized. React
    // Query swallows that into a silent error state rather than
    // crashing, so `projects` just never populated: no visible error,
    // the query simply never succeeded. Wrapping in `() => getProjects()`
    // means React Query's context argument is discarded by the arrow
    // function instead of being forwarded into the Server Action call.
    queryFn: () => getProjects(),
  })

  // A one-time bootstrap value (the user's last-active project),
  // not something that changes server-side mid-session - staleTime:
  // Infinity means this is fetched once per page load and never
  // refetched, matching the original code's "run once on mount"
  // behavior.
  const currentProjectIdQuery = useQuery({
    queryKey: ['currentProjectId'],
    queryFn: () => fetchCurrentProjectId(), // see projectsQuery above for why this can't be a bare reference
    staleTime: Infinity,
  })

  const [isDemoActive, setIsDemoActive] = useState(() => {
    if (typeof window === 'undefined') return false
    return Boolean(
      window.__DAKIY_IS_DEMO ||
      document.cookie.includes('dakiy-is-demo=true') ||
      window.localStorage?.getItem('dakiy-is-demo') === 'true'
    )
  })

  const isDemoQuery = useQuery({
    queryKey: ['isDemoUser'],
    queryFn: () => checkIsDemoUser(),
    staleTime: Infinity,
  })

  useEffect(() => {
    if (isDemoQuery.data !== undefined) {
      const isDemo = Boolean(isDemoQuery.data)
      setIsDemoActive(isDemo)
      if (typeof window !== 'undefined') {
        window.__DAKIY_IS_DEMO = isDemo
        if (isDemo) {
          document.cookie = 'dakiy-is-demo=true; path=/; max-age=604800; SameSite=Lax'
          try {
            window.localStorage?.setItem('dakiy-is-demo', 'true')
          } catch {}
        }
      }
    }
  }, [isDemoQuery.data])

  const expendituresQuery = useQuery({
    queryKey: ['expenditures', currentProjectId],
    queryFn: () => getExpendituresByProjectId(currentProjectId),
    enabled: Boolean(currentProjectId?.trim()),
  })

  const budgetsQuery = useQuery({
    queryKey: ['budgets', currentProjectId],
    queryFn: () => getBudgetsByProjectId(currentProjectId),
    enabled: Boolean(currentProjectId?.trim()),
  })

  const logsQuery = useQuery({
    queryKey: ['logs', currentProjectId],
    queryFn: () => getLogs(currentProjectId),
    enabled: Boolean(currentProjectId),
  })

  const loading = projectsQuery.isLoading || currentProjectIdQuery.isLoading

  // Keep the `projects` list in sync with the cache whenever it
  // changes - covers both the first load and any later refetch
  // (e.g. DashboardComponent invalidating this query on navigation).
  useEffect(() => {
    if (Array.isArray(projectsQuery.data)) {
      setProjects(projectsQuery.data)
    } else if (projectsQuery.data !== undefined) {
      console.warn('Fetched projects is not an array or is undefined');
    }
  }, [projectsQuery.data]);

  // Pick the initial selected project exactly once per page load,
  // the same as the original mount-only effect - deliberately guarded
  // so a later ['projects'] refetch (e.g. after adding a new job)
  // can't clobber a project the person has since switched to via
  // LoadJobModal/JobDetailsComponent.
  const hasSelectedInitialProject = useRef(false)
  useEffect(() => {
    if (hasSelectedInitialProject.current) return
    if (!Array.isArray(projectsQuery.data)) return
    if (currentProjectIdQuery.isLoading) return

    const fetchedProjects = projectsQuery.data
    const matchedProject = fetchedProjects.find(({ id }) => id === currentProjectIdQuery.data)

    if (matchedProject) {
      setProject(matchedProject)
      setCurrentProjectId(matchedProject.id)
      hasSelectedInitialProject.current = true
    } else if (fetchedProjects.length > 0) {
      // No remembered project (or it's no longer accessible) -
      // rather than showing an empty "select a project" screen,
      // just load the first one they have access to.
      setProject(fetchedProjects[0])
      setCurrentProjectId(fetchedProjects[0].id)
      hasSelectedInitialProject.current = true
    }
  }, [projectsQuery.data, currentProjectIdQuery.data, currentProjectIdQuery.isLoading]);

  // Update local expenditures based on fetched expenditures
  useEffect(() => {
    const tempExpenditures = {
      Labor: 0,
      Material: 0,
      Equipment: 0,
      Subcontractor: 0,
      Others: 0,
    };

    expenditures.forEach(({ category, amount }) => {
      const parsedAmount = parseFloat(amount) || 0;
      if (tempExpenditures[category] !== undefined) {
        tempExpenditures[category] += parsedAmount;
      }
    });

    setLocalExpenditures(tempExpenditures);
  }, [expenditures]);

  // Update project sum and date when the current project changes
  useEffect(() => {
    const currentProject = Array.isArray(projects) ? projects.find(({ id }) => id === currentProjectId) : null;
    if (currentProject) {
      const { new_contract_sum, new_finish_date, contract_sum, finish_date } = currentProject;
      setProjectSumAndDate({
        projectContractSum: new_contract_sum || contract_sum,
        projectFinishDate: new_finish_date || finish_date,
      });
      setWorkingProjectSumAndDate({
        workingProjectContractSum: new_contract_sum || contract_sum,
        workingProjectFinishDate: new_finish_date || finish_date,
      });
    }
  }, [currentProjectId, projects]);

  // Sort and total expenditures whenever the query returns new data
  // for the current project.
  useEffect(() => {
    if (!expendituresQuery.data) return
    const sortedData = [...expendituresQuery.data].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
    setExpenditures(sortedData);

    const total = sortedData.reduce(
      (sum, { amount }) => sum + parseFloat(amount || 0),
      0
    );
    setTotalExpenditure(total);
  }, [expendituresQuery.data]);

  // Sync budgets with the query - resets to {} both when there's no
  // valid project ID (query disabled) and when the project genuinely
  // has no budget row yet, matching the original behavior.
  useEffect(() => {
    if (!currentProjectId?.trim()) {
      setBudgets({})
      return
    }
    if (Array.isArray(budgetsQuery.data) && budgetsQuery.data.length > 0) {
      setBudgets(budgetsQuery.data[0]);
    } else if (budgetsQuery.data !== undefined) {
      setBudgets({})
    }
  }, [currentProjectId, budgetsQuery.data]);

  // Recompute totalBudget any time `budgets` changes, regardless of
  // whether that change came from the query above or from an
  // optimistic update elsewhere (e.g. BudgetForm calling setBudgets
  // directly after a save). Previously this only ran inside the fetch
  // effect, so a save wouldn't be reflected anywhere in the app until
  // a full reload re-triggered that fetch.
  useEffect(() => {
    const total = Object.keys(budgets).reduce((sum, key) => {
      if (['Labor', 'Material', 'Equipment', 'Subcontractor', 'Others'].includes(key)) {
        return sum + parseFloat(budgets[key] || 0);
      }
      return sum;
    }, 0);

    setTotalBudget(total);
  }, [budgets]);

  // Sync logs with the query
  useEffect(() => {
    if (logsQuery.data) {
      setLogs(logsQuery.data);
    }
  }, [logsQuery.data]);

  return (
    <DakiyStore.Provider
      value={{
        budgets,
        setBudgets,
        project,
        setProject,
        projects,
        setProjects,
        updateFormData,
        setUpdateFormData,
        projectSumAndDate,
        setProjectSumAndDate,
        workingProjectSumAndDate,
        expenditures,
        setExpenditures,
        setCurrentProjectId,
        loading,
        totalBudget,
        localExpenditures,
        totalExpenditure,
        setTotalExpenditure,
        logs,
        setLogs,
        isDemo: isDemoActive || Boolean(isDemoQuery.data),
      }}
    >
      {children}
    </DakiyStore.Provider>
  )
}

function Context({ children }) {
  const [queryClient] = useState(makeQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <ContextInner>{children}</ContextInner>
    </QueryClientProvider>
  )
}

export default Context
