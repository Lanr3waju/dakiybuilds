// Parses a Microsoft Project MSPDI XML export (File > Save As > XML
// in MS Project) into plain task/resource/assignment objects.
//
// This deliberately does NOT attempt to read native .mpp binary
// files - that's a proprietary format with no reliable free parser
// for Node.js. MSPDI XML is Microsoft's own published, stable,
// documented interchange schema (mspdi_pj12.xsd), which is what
// makes parsing it by hand a reasonable thing to do rather than a
// guess: field names and structure below are taken directly from
// Microsoft's official schema reference (learn.microsoft.com/en-us/
// office-project/xml-data-interchange), not inferred.
import { XMLParser } from 'fast-xml-parser'

const parser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: true,
})

// XML doesn't distinguish "one child" from "many children" the way
// JSON arrays do - a single <Task> parses to an object, multiple
// <Task> elements parse to an array. Every repeatable element in this
// file needs this normalization or single-task/single-resource
// project files silently break downstream .map()/.filter() calls.
function asArray(value) {
  if (value === undefined || value === null) return []
  return Array.isArray(value) ? value : [value]
}

function toDateOnly(mspdiDateTime) {
  // MSPDI datetimes look like "2024-01-15T08:00:00" - our schema only
  // stores a date, so just take the date portion.
  if (!mspdiDateTime) return null
  return String(mspdiDateTime).slice(0, 10)
}

export function parseMsProjectXml(xmlText) {
  const doc = parser.parse(xmlText)
  const project = doc?.Project
  if (!project) {
    throw new Error('This file doesn\'t look like a Microsoft Project XML export (no <Project> root element found).')
  }

  const rawTasks = asArray(project.Tasks?.Task)
  const rawResources = asArray(project.Resources?.Resource)
  const rawAssignments = asArray(project.Assignments?.Assignment)

  // UID 0 is a mandatory "project summary" row MSPDI always includes
  // - it represents the whole project as a task, not real work, and
  // including it would show up as a bogus top-level "task" wrapping
  // everything else.
  const tasks = rawTasks
    .filter((t) => Number(t.UID) !== 0)
    .map((t) => ({
      uid: Number(t.UID),
      name: t.Name || `Task ${t.UID}`,
      start: toDateOnly(t.Start),
      end: toDateOnly(t.Finish),
      progress: t.PercentComplete !== undefined ? Number(t.PercentComplete) : 0,
      isMilestone: t.Milestone === 1 || t.Milestone === '1' || t.Milestone === true,
      outlineLevel: t.OutlineLevel !== undefined ? Number(t.OutlineLevel) : 1,
      predecessorUids: asArray(t.PredecessorLink)
        .map((link) => Number(link.PredecessorUID))
        .filter((uid) => !Number.isNaN(uid)),
    }))
    // MS Project always writes tasks in outline/WBS order, which is
    // what the parent-inference logic below depends on - sorting
    // defensively in case a file was hand-edited or re-ordered.
    .sort((a, b) => a.uid - b.uid)

  // MSPDI doesn't store an explicit parent-task UID - hierarchy is
  // implied by OutlineLevel plus document order (this is the standard,
  // documented way to reconstruct it: a task's parent is the nearest
  // preceding task with OutlineLevel exactly one less than its own).
  const withParents = []
  const lastSeenAtLevel = new Map()
  for (const task of tasks) {
    const parentUid = lastSeenAtLevel.get(task.outlineLevel - 1) ?? null
    withParents.push({ ...task, parentUid })
    lastSeenAtLevel.set(task.outlineLevel, task.uid)
    // Clear deeper levels - if we've moved back up the tree, stale
    // deeper-level entries shouldn't be picked up as a parent again.
    for (const level of [...lastSeenAtLevel.keys()]) {
      if (level > task.outlineLevel) lastSeenAtLevel.delete(level)
    }
  }

  const resources = rawResources
    .filter((r) => Number(r.UID) !== 0)
    .map((r) => ({
      uid: Number(r.UID),
      name: r.Name || `Resource ${r.UID}`,
      group: r.Group || null,
      // MSPDI Type: 0 = Work (labor or equipment - MS Project doesn't
      // distinguish the two), 1 = Material, 2 = Cost (flat fees,
      // allowances). Mapped to our own Materials/Work-Tool split
      // below in importMsProjectSchedule.js, not here - this just
      // carries the raw MSPDI value through.
      mspdiType: r.Type !== undefined ? Number(r.Type) : 0,
      standardRate: r.StandardRate ? parseMspdiRate(r.StandardRate) : null,
    }))

  const assignments = rawAssignments.map((a) => ({
    taskUid: Number(a.TaskUID),
    resourceUid: Number(a.ResourceUID),
    units: a.Units !== undefined ? Number(a.Units) : 1,
  }))

  return { tasks: withParents, resources, assignments }
}

// MSPDI rates look like "50.00/h" or "1200.00/mo" - our resources
// table just stores a flat numeric rate plus a separate unit/period,
// so this only extracts the numeric portion; the unit suffix is
// handled separately where rate_period is set.
function parseMspdiRate(rateString) {
  const match = String(rateString).match(/-?[\d.]+/)
  return match ? parseFloat(match[0]) : null
}
