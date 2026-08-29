// Default phase templates per project type, used two ways:
//  1. Grounding context handed to the AI so it customizes a real
//     construction sequence instead of inventing one from scratch.
//  2. A guaranteed fallback if the AI call fails or GEMINI_API_KEY
//     isn't set, so schedule generation never just silently does
//     nothing on a new project.
//
// Each phase has a relative `weight` (not days) - actual dates are
// computed by scaling these weights to fit the project's real
// start/finish window in generateProjectSchedule.js. That means a
// tight 6-week job and a 6-month job get the same phase *order* and
// proportions, just compressed or stretched to fit.
//
// `variant` entries let one job type branch by scale/complexity
// (e.g. a bungalow skips floors a duplex needs) - the AI is told
// about these variants and picks (or blends) the closest fit based
// on the project's name/description; the static fallback just uses
// the first/default variant if the AI path isn't available.

export const GENERAL_CONSTRUCTION_VARIANTS = [
  {
    key: 'bungalow_or_single_storey',
    label: 'Bungalow / single-storey (no upper floor)',
    phases: [
      { key: 'mobilization', name: 'Site Mobilization & Setting Out', weight: 1 },
      { key: 'foundation', name: 'Excavation & Foundation', weight: 2 },
      { key: 'foundation_concrete', name: 'Foundation Concrete & Damp-Proofing', weight: 1, milestone: true },
      { key: 'block_work', name: 'Block Work (walls to roof level)', weight: 3 },
      { key: 'roofing', name: 'Roofing (carpentry & covering)', weight: 2, milestone: true },
      { key: 'first_fix', name: 'Electrical & Plumbing First Fix', weight: 2 },
      { key: 'plastering', name: 'Plastering & Rendering', weight: 2 },
      { key: 'windows_doors', name: 'Windows & Doors Installation', weight: 1 },
      { key: 'second_fix', name: 'Electrical & Plumbing Second Fix', weight: 2 },
      { key: 'painting', name: 'Painting & Finishing', weight: 2 },
      { key: 'snagging', name: 'Final Cleaning & Snagging', weight: 1 },
      { key: 'handover', name: 'Handover', weight: 1, milestone: true },
    ],
  },
  {
    key: 'duplex_or_multi_storey',
    label: 'Duplex / multi-storey (has an upper floor)',
    phases: [
      { key: 'mobilization', name: 'Site Mobilization & Setting Out', weight: 1 },
      { key: 'foundation', name: 'Excavation & Foundation', weight: 2 },
      { key: 'foundation_concrete', name: 'Foundation Concrete & Damp-Proofing', weight: 1, milestone: true },
      { key: 'block_work_ground', name: 'Block Work - Ground Floor', weight: 3 },
      { key: 'frame_structure', name: 'Frame Structure - Columns & Beams', weight: 2 },
      { key: 'suspended_slab', name: 'Suspended Floor Slab', weight: 2, milestone: true },
      { key: 'block_work_upper', name: 'Block Work - Upper Floor', weight: 3 },
      { key: 'roofing', name: 'Roofing (carpentry & covering)', weight: 2, milestone: true },
      { key: 'first_fix', name: 'Electrical & Plumbing First Fix', weight: 2 },
      { key: 'plastering', name: 'Plastering & Rendering', weight: 3 },
      { key: 'windows_doors', name: 'Windows & Doors Installation', weight: 1 },
      { key: 'second_fix', name: 'Electrical & Plumbing Second Fix', weight: 2 },
      { key: 'painting', name: 'Painting & Finishing', weight: 2 },
      { key: 'snagging', name: 'Final Cleaning & Snagging', weight: 1 },
      { key: 'handover', name: 'Handover', weight: 1, milestone: true },
    ],
  },
]

// Straight-line templates for job types that don't meaningfully
// branch by scale the way General Construction does.
export const SCHEDULE_TEMPLATES = {
  'General Construction': GENERAL_CONSTRUCTION_VARIANTS,
  Electrical: [
    {
      key: 'default',
      phases: [
        { key: 'survey', name: 'Site Survey & Load Assessment', weight: 1 },
        { key: 'first_fix', name: 'Cable & Conduit First Fix', weight: 3 },
        { key: 'db_install', name: 'Distribution Board Installation', weight: 1, milestone: true },
        { key: 'second_fix', name: 'Second Fix - Sockets, Switches & Fittings', weight: 2 },
        { key: 'testing', name: 'Testing & Certification', weight: 1, milestone: true },
        { key: 'handover', name: 'Handover', weight: 1, milestone: true },
      ],
    },
  ],
  Plumbing: [
    {
      key: 'default',
      phases: [
        { key: 'survey', name: 'Site Survey & Pipe Routing Plan', weight: 1 },
        { key: 'first_fix', name: 'Pipe Routing & First Fix', weight: 3 },
        { key: 'second_fix', name: 'Fixture Installation - Second Fix', weight: 2 },
        { key: 'pressure_test', name: 'Pressure Testing', weight: 1, milestone: true },
        { key: 'handover', name: 'Handover', weight: 1, milestone: true },
      ],
    },
  ],
  HVAC: [
    {
      key: 'default',
      phases: [
        { key: 'survey', name: 'Site Survey & Load Calculation', weight: 1 },
        { key: 'ductwork', name: 'Ductwork Installation', weight: 3 },
        { key: 'equipment', name: 'Equipment Installation (units/chillers)', weight: 2, milestone: true },
        { key: 'electrical_tiein', name: 'Electrical Tie-in', weight: 1 },
        { key: 'commissioning', name: 'Commissioning & Testing', weight: 1, milestone: true },
        { key: 'handover', name: 'Handover', weight: 1, milestone: true },
      ],
    },
  ],
  Roofing: [
    {
      key: 'default',
      phases: [
        { key: 'assessment', name: 'Site Assessment & Material Delivery', weight: 1 },
        { key: 'structure', name: 'Roof Structure / Trusses', weight: 2, milestone: true },
        { key: 'covering', name: 'Roof Covering Installation', weight: 2 },
        { key: 'flashing', name: 'Flashing & Guttering', weight: 1 },
        { key: 'inspection', name: 'Final Inspection', weight: 1, milestone: true },
      ],
    },
  ],
  Masonry: [
    {
      key: 'default',
      phases: [
        { key: 'setting_out', name: 'Setting Out', weight: 1 },
        { key: 'footing', name: 'Foundation / Footing Block Work', weight: 2, milestone: true },
        { key: 'walls', name: 'Wall Block Work', weight: 3 },
        { key: 'pointing', name: 'Pointing & Finishing', weight: 1, milestone: true },
      ],
    },
  ],
  Carpentry: [
    {
      key: 'default',
      phases: [
        { key: 'prep', name: 'Measurement & Material Prep', weight: 1 },
        { key: 'structural', name: 'Structural Carpentry', weight: 3 },
        { key: 'fitting', name: 'Doors & Windows Fitting', weight: 2, milestone: true },
        { key: 'finishing', name: 'Finishing Carpentry (skirting, trim)', weight: 1, milestone: true },
      ],
    },
  ],
  'Painting & Finishing': [
    {
      key: 'default',
      phases: [
        { key: 'prep', name: 'Surface Preparation', weight: 2 },
        { key: 'priming', name: 'Priming', weight: 1 },
        { key: 'first_coat', name: 'Painting - First Coat', weight: 2, milestone: true },
        { key: 'final_coat', name: 'Painting - Final Coat', weight: 2 },
        { key: 'touchups', name: 'Snagging & Touch-ups', weight: 1, milestone: true },
      ],
    },
  ],
  Landscaping: [
    {
      key: 'default',
      phases: [
        { key: 'clearing', name: 'Site Clearing & Grading', weight: 2 },
        { key: 'hardscaping', name: 'Hardscaping (paths, walls)', weight: 3, milestone: true },
        { key: 'planting', name: 'Planting & Softscaping', weight: 2 },
        { key: 'irrigation', name: 'Irrigation Installation', weight: 1 },
        { key: 'walkthrough', name: 'Final Walkthrough', weight: 1, milestone: true },
      ],
    },
  ],
  Renovation: [
    {
      key: 'default',
      phases: [
        { key: 'survey', name: 'Site Survey & Strip-out', weight: 2 },
        { key: 'structural', name: 'Structural Repairs', weight: 2, milestone: true },
        { key: 'rebuild', name: 'Rebuild / Refit', weight: 3 },
        { key: 'finishes', name: 'Finishes', weight: 2 },
        { key: 'inspection', name: 'Final Inspection', weight: 1, milestone: true },
      ],
    },
  ],
  Demolition: [
    {
      key: 'default',
      phases: [
        { key: 'survey', name: 'Site Survey & Permits', weight: 1, milestone: true },
        { key: 'disconnection', name: 'Utility Disconnection', weight: 1 },
        { key: 'demolition', name: 'Demolition Works', weight: 3, milestone: true },
        { key: 'clearance', name: 'Debris Clearance', weight: 2 },
        { key: 'handover', name: 'Site Handover', weight: 1, milestone: true },
      ],
    },
  ],
  Maintenance: [
    {
      key: 'default',
      phases: [
        { key: 'inspection', name: 'Inspection', weight: 1, milestone: true },
        { key: 'repair', name: 'Repair Works', weight: 3 },
        { key: 'testing', name: 'Testing', weight: 1 },
        { key: 'signoff', name: 'Sign-off', weight: 1, milestone: true },
      ],
    },
  ],
  Other: [
    {
      key: 'default',
      phases: [
        { key: 'planning', name: 'Planning', weight: 1, milestone: true },
        { key: 'execution', name: 'Execution', weight: 4 },
        { key: 'finishing', name: 'Finishing', weight: 2 },
        { key: 'handover', name: 'Handover', weight: 1, milestone: true },
      ],
    },
  ],
}

export function getFallbackTemplate(jobType) {
  const variants = SCHEDULE_TEMPLATES[jobType] || SCHEDULE_TEMPLATES.Other
  return variants[0]
}
