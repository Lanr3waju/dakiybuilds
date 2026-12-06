// Standard Critical Path Method (CPM) - forward pass then backward
// pass through the dependency graph to find which tasks have zero
// slack (float). A delay to any zero-slack task delays the whole
// project; everything else has some breathing room.
//
// This deliberately works off *durations* and the dependency graph,
// not the literal stored start/end dates - that's what "critical
// path" conventionally means (the longest dependency-chain through
// the project), independent of whichever calendar dates got typed
// in. It's computed purely from `rows` shaped like the `tasks`
// table (gantt_id, parent_gantt_id, start_date, end_date,
// predecessor), so it has no dependency on whichever chart library
// renders the result - swapping charts later won't require touching
// this file.
//
// Parent/summary rows (rows referenced by others via
// parent_gantt_id) are excluded from the graph itself - they're
// visual grouping, not real work with its own duration - but if any
// child of a summary row is on the critical path, the summary row is
// flagged too, so the highlight still shows up at a glance in the
// collapsed/grouped view.

function dayDiff(start, end) {
  const ms = new Date(end) - new Date(start)
  return Math.max(1, Math.round(ms / 86400000) + 1)
}

export function computeCriticalPath(rows) {
  const parentIds = new Set(
    rows.filter((r) => r.parent_gantt_id).map((r) => r.parent_gantt_id)
  )
  const nodes = rows.filter(
    (r) => r.start_date && r.end_date && !parentIds.has(r.gantt_id)
  )

  if (nodes.length === 0) return new Set()

  const byId = new Map(nodes.map((n) => [n.gantt_id, n]))
  const duration = new Map(nodes.map((n) => [n.gantt_id, dayDiff(n.start_date, n.end_date)]))
  const predecessorsOf = new Map(
    nodes.map((n) => [
      n.gantt_id,
      (n.predecessor || '')
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter((id) => byId.has(id)),
    ])
  )
  const successorsOf = new Map(nodes.map((n) => [n.gantt_id, []]))
  for (const [id, preds] of predecessorsOf) {
    for (const p of preds) successorsOf.get(p)?.push(id)
  }

  // Topological order via Kahn's algorithm - needed so the forward
  // pass always processes a task's predecessors before the task
  // itself. Any node left unreached (a dependency cycle from bad
  // data) is dropped from CPM entirely rather than risking an
  // infinite loop or a wrong answer.
  const inDegree = new Map(nodes.map((n) => [n.gantt_id, predecessorsOf.get(n.gantt_id).length]))
  const queue = nodes.filter((n) => inDegree.get(n.gantt_id) === 0).map((n) => n.gantt_id)
  const order = []
  while (queue.length) {
    const id = queue.shift()
    order.push(id)
    for (const succ of successorsOf.get(id) || []) {
      inDegree.set(succ, inDegree.get(succ) - 1)
      if (inDegree.get(succ) === 0) queue.push(succ)
    }
  }
  if (order.length !== nodes.length) {
    console.error('computeCriticalPath: dependency cycle detected, skipping CPM')
    return new Set()
  }

  // Forward pass: earliest start/finish.
  const earliestStart = new Map()
  const earliestFinish = new Map()
  for (const id of order) {
    const preds = predecessorsOf.get(id)
    const es = preds.length ? Math.max(...preds.map((p) => earliestFinish.get(p))) : 0
    earliestStart.set(id, es)
    earliestFinish.set(id, es + duration.get(id))
  }

  const projectEnd = Math.max(...order.map((id) => earliestFinish.get(id)))

  // Backward pass: latest start/finish.
  const latestFinish = new Map()
  const latestStart = new Map()
  for (const id of [...order].reverse()) {
    const succs = successorsOf.get(id)
    const lf = succs.length ? Math.min(...succs.map((s) => latestStart.get(s))) : projectEnd
    latestFinish.set(id, lf)
    latestStart.set(id, lf - duration.get(id))
  }

  const criticalLeafIds = new Set(
    order.filter((id) => latestStart.get(id) - earliestStart.get(id) === 0)
  )

  // Roll critical status up to any parent/summary row that contains
  // a critical child.
  const critical = new Set(criticalLeafIds)
  for (const row of rows) {
    if (row.parent_gantt_id && criticalLeafIds.has(row.gantt_id)) {
      critical.add(row.parent_gantt_id)
    }
  }

  return critical
}
