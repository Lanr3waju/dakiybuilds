# DakiyBuilds — Product Overview

This is the business-facing companion to [README.md](./README.md) (which covers technical setup). It describes what the product does, who it's intended to help, how it helps them, what it can currently do, and what important product decisions haven't been made yet.

**Status: pre-launch / testing phase.** No paying customers yet.

## 1. Product Overview

DakiyBuilds is a web-based construction project management application designed to help construction professionals plan, manage, monitor, and financially track construction projects from a central workspace.

The core idea is to bring construction-project information that's often scattered across notebooks, spreadsheets, WhatsApp conversations, documents, and people's memory into one structured system.

DakiyBuilds is not intended to replace professional construction expertise. It's a management and decision-support tool that helps users organize project information, track progress, understand project finances, manage project activities, and use AI to generate useful summaries and forecasts from the information already recorded in the project.

The application is currently being developed as a web application using Next.js and Supabase.

## 2. Problem Statement

Construction projects involve many moving parts: budgets, contracts, expenses, materials, tasks, activities, progress, contractors and other participants, financial commitments, timelines, documentation, and the decisions and changes made throughout.

For smaller construction businesses and individual professionals in particular, this information can easily become fragmented across spreadsheets, notebooks, messaging applications, paper records, and separate tools. That creates several business problems:

1. It becomes difficult to understand the current state of a project at a glance.
2. Financial information can become difficult to reconcile.
3. Project progress can be difficult to compare against expectations.
4. Important information may be buried in different places.
5. Project managers may spend significant time manually preparing updates and summaries.
6. It can be difficult to identify emerging problems early.
7. Clients and project stakeholders may not have a clear, centralized view of project information.
8. Historical project information may be difficult to use when making future decisions.

DakiyBuilds attempts to address this by providing a centralized project workspace where construction-related information can be recorded, organized, monitored, and interpreted - not by claiming to have solved all of these problems outright.

The product should ultimately help a construction professional answer questions such as: What is happening with this project? How much money has been committed or spent? What work has been completed, and what remains? Are we progressing according to plan? What financial or project issues are emerging? What should I pay attention to next? Can I quickly generate a useful project update without manually compiling information from multiple places?

## 3. Target Users

The precise target market has not yet been finalized.

**Primary potential users:**
- Small and medium-sized construction companies
- Independent building contractors
- Construction project managers
- Site/project supervisors
- Quantity surveyors
- Builders
- Developers managing smaller construction projects
- Construction professionals managing projects independently

**Secondary potential users** (not confirmed target customers, but could benefit from controlled access as the product evolves): clients/property owners, consultants, contractors/subcontractors, project administrators.

The current product direction is primarily focused on the person or business responsible for managing a construction project. The exact ideal customer profile, geographic market, company size, and willingness to pay are still open questions (see Section 12).

## 4. Product Value Proposition

> Help construction professionals organize project information, understand project performance, track finances and progress, and make better decisions - without relying on disconnected tools and manual reporting.

AI is intended to make the information already stored in the project more useful. It is not an autonomous construction expert and does not guarantee accurate predictions - it's a decision-support and productivity feature that helps users summarize project information, identify patterns, and generate forecasts or insights based on the data already in the project.

## 5. Feature Walkthrough

### Project Management

A user can create and manage construction projects from the application. A project is the central source of information for everything happening on a construction job - budgets, schedule, team, documents, and activity all live under it, rather than in separate disconnected tools.

### Project Dashboard

The dashboard provides a high-level view of a project's current state, so a project manager can quickly understand important information without opening every individual section - progress, financial position, work status, recent activity, and AI-generated summaries. The purpose is situational awareness: opening a project and immediately understanding "where are we right now?"

### Project Information

Users maintain the core information that gives the rest of the application (and the AI features) context: project name, description, dates, estimated completion, financial information, participants, and other project-specific details.

### Tasks / Schedule Management

Users track the work that needs to be completed within a project - a visual schedule (Gantt chart) with task dependencies and milestones. This provides project-level visibility into what needs to be done, what's in progress, what's complete, and what remains outstanding, rather than acting as a generic to-do list. Overall project progress is derived from task completion rather than manually estimated. Tasks can specify the materials and tools they require, which the AI cross-references against what's actually been logged as received on site, flagging a task whose requirements aren't yet available - a schedule can also be imported directly from an existing Microsoft Project file rather than rebuilt from scratch.

### Team Communication (Boardrooms)

Project discussion currently tends to happen off-platform - a phone call, a forwarded chat message, a conversation nobody else on the team sees. Boardrooms give a project its own group chat inside DakiyBuilds instead: an org admin or manager creates a boardroom, adds the relevant team members, and the conversation - and the record of it - stays attached to the project rather than scattered across personal messaging apps. Every member gets an email when a new message is sent, so nothing depends on someone happening to have the app open.

### Project Finance

Financial management is an important part of DakiyBuilds. Users can record and monitor financial information associated with a project - tracking budgets by category, recording expenses, and comparing financial activity against the project's overall financial position. This helps users understand the relationship between what was expected and what's actually being spent or committed.

DakiyBuilds is **not** a full accounting system and should not be positioned as a replacement for professional accounting software.

### Contracts

Contract information (contract sum, revisions, payment milestones) can be associated with a project so contractual financial information is visible alongside the rest of the project. This gives project managers better visibility into contractual commitments and how they relate to the project's finances and progress. DakiyBuilds does not provide legal contract management or legal advice.

### Project Activity / History

The application maintains a record of project activity (daily logs), giving users visibility into what's happened on a project rather than relying entirely on memory or external communication channels like WhatsApp. This also provides context for AI-generated summaries and insights.

## 6. AI Features

AI is one of DakiyBuilds' differentiating areas. The application uses project information already recorded to generate summaries, forecasts, and other insights. AI is positioned as an assistant, not an authority.

**AI Daily & Weekly Summaries** — Automatically generated summaries of project status, meant to reduce the manual work of reviewing multiple areas of a project to understand what's going on. A summary is a starting point for understanding the project, not an authoritative report.

**AI Forecasting** — Forward-looking insight generated from available project information, across a few horizons: the next day, the next 7 days, the next month, the next year, or the remainder of the project through its estimated completion. These are generated from the information recorded in the project - they are not guaranteed predictions, and forecast quality depends heavily on how complete and accurate that underlying information is.

**AI-Assisted Project Understanding** — More broadly, AI is meant to turn structured project data into information that's easier for a person to act on: summarizing status, highlighting relevant information, helping users understand upcoming work, surfacing potential issues or trends, and reducing manual reporting effort. It does not make professional decisions on the user's behalf.

## 7. User Journey

1. A user creates a construction project.
2. They enter the relevant project information.
3. They establish the project's financial and contractual context.
4. They begin recording project work/tasks and project activity.
5. They record financial activity as the project progresses.
6. The dashboard gives them an ongoing overview of the project.
7. As information accumulates, AI features use it to produce summaries and forecasts.
8. The user reviews those insights alongside the underlying project information.
9. The user uses that information to support project-management decisions and communication.

This is an ongoing project-management workflow, not a collection of isolated features used in isolation.

## 8. Honest Limitations

This section is deliberately direct - the goal is an accurate baseline, not a product that sounds more mature than it is.

- **No payment integration.** DakiyBuilds does not process payments, pay contractors, process invoices, or move money. It records financial information as data entry.
- **AI privacy / free-tier tradeoff.** The AI functionality currently runs on a free-tier AI service. This is a real privacy tradeoff: sensitive project information sent to it does not carry the same privacy guarantees as an enterprise-grade private AI deployment (the free tier's provider may use submitted data for model training, per their current terms). Users should not be given the impression of stronger privacy guarantees than currently exist.
- **Single currency per project.** A project operates in one currency; multi-currency accounting within a single project isn't supported.
- **No offline mode.** The application requires an internet connection; there's no offline data entry with later sync.
- **No automated test coverage.** This is a current development/product-maturity limitation, not something to imply has been resolved.
- **AI output limitations.** AI-generated summaries and forecasts can be incorrect, incomplete, or misleading - output quality depends on the completeness and accuracy of the underlying project data, and on the AI model/service itself. Users should verify important information before relying on AI-generated output.
- **Not accounting software.** DakiyBuilds provides project financial *management* capabilities; it is not bookkeeping, tax accounting, payroll, or a replacement for professional accounting software.
- **Not a replacement for professional construction judgment.** The application supports management decisions; it does not replace professional construction expertise, quantity surveying, engineering judgment, legal advice, financial/accounting advice, site inspections, or safety professionals.
- **Boardrooms are text-only.** No file/photo attachments, no message editing or deletion, and no read receipts beyond the unread-count badge - it's a group chat, not a full messaging platform.

## 9. Current Product Maturity

DakiyBuilds is an actively developed product, not a fully mature enterprise construction-management platform. Some areas are functional; others still need development, validation, testing, and refinement, and the product has not yet been validated against real product-market fit. This document is meant to establish an accurate baseline, not marketing copy.

## 10. Rough Roadmap to V1

Intentionally high-level - no fixed deadlines, and not a claim that "V1" simply means "everything currently implemented."

**Phase 1 — Core Product Stabilization:** stabilize the existing project-management workflow; ensure core project creation/management works reliably; improve the dashboard; validate core finance, task/work management, and contract/project-information workflows; resolve major usability issues.

**Phase 2 — AI Validation:** validate AI daily/weekly summaries and forecasting in practice; improve prompt quality and consistency; establish reasonable expectations around AI accuracy; improve handling of incomplete project information; clearly communicate AI limitations and privacy considerations to users.

**Phase 3 — Product Quality:** increase automated test coverage; improve error handling and data validation; improve reliability, usability, and onboarding; identify and address major security/privacy concerns.

**Phase 4 — V1 Definition and Release:** the actual definition of "V1" is an open question (see Section 12) and should be finalized only after answering it - not assumed.

**What V1 should *not* automatically mean:** V1 doesn't necessarily require payment processing, full accounting, offline support, multi-currency, advanced enterprise permissions, full ERP functionality, every possible AI feature, complete mobile applications, or every feature a potential user might request. The purpose of V1 is to prove DakiyBuilds provides meaningful value to a clearly defined group of construction users - not to be feature-complete.

## 11. Open Questions

These are genuinely unresolved - not answered here, deliberately.

- **Pricing model:** unknown. Free, freemium, subscription, per-project, per-user, and business/enterprise pricing are all possible; none has been decided.
- **Target market segment:** not finalized. Individual contractors? Small companies? Medium-sized businesses? A specific geography or project size? Needs validation, not assumption.
- **Definition of V1:** not fully defined. Which features are mandatory vs. can stay unfinished? What reliability/test-coverage bar is required? Does V1 require paying customers or a specific validated market? Does it mean technically complete, commercially launchable, or user-validated?
- **Ideal customer profile:** unresolved - who has the strongest pain point, who'd use this most, who gets the most value, who would actually pay, who's easiest to acquire.
- **Geographic focus:** not definitively established beyond where the product is currently being developed/tested.
- **AI provider / privacy strategy:** should the product continue on free-tier AI, or move to paid infrastructure? Should there be stronger privacy guarantees for some users? What project information is acceptable to send to an external AI service? Should users be able to opt out of AI processing?
- **Offline support:** not currently available - whether it's worth building remains open.
- **Multi-currency:** not currently supported - whether it's needed for the initial target market, or can be deferred, remains open.

---

## 12. Recommended Pricing Model & Commercial Strategy

### A. Pre-Launch Strategy: The "Founding Contractor Pilot"
* **Status**: In progress for initial user onboarding.
* **Model**: 100% Free VIP 60-Day Pilot with white-glove onboarding directly by the founder.
* **Offer**: The founder personally configures the contractor's first live job, inputs the schedule/Gantt chart, maps budget categories, and walks their site supervisor or crew through mobile logging.
* **Exchange**: The contractor commits to running a real project on the platform and providing weekly feedback, usability hurdles, and a quote/case-study upon successful completion.

### B. Commercial Subscription Tiers (Post-Launch)

| Tier | Price | Target Audience | Limits & Features |
| :--- | :--- | :--- | :--- |
| **Free Public Tools** | **$0 / mo** (Free Forever) | Estimators, quantity surveyors, sub-trades | Unlimited calculations on `dakiybuilds.online` (concrete, rebar, masonry, drywall, excavation, cost), PDF & clipboard spec sheet exports. No account required. |
| **Starter Contractor** | **$49 / mo**<br>($39/mo billed annually) | Independent subcontractors, trade specialists, single-crew builders | Up to 3 active projects, unlimited crew/team members, visual Gantt schedules, mobile daily site logs, budget vs. actual expense tracking, document storage. |
| **Pro Builder** *(Recommended)* | **$99 / mo**<br>($79/mo billed annually) | Growing general contractors, commercial project managers | Up to 10 active projects, automated AI daily project briefings, predictive risk & delay forecasting, project boardroom chat with email dispatch, change order tracking. |
| **Commercial GC** | **$199 / mo** | Mid-size general contracting firms, multi-site developers | Unlimited active projects, custom company branding on PDF reports, multi-tier granular permissions, priority founder WhatsApp support, client portal boardroom access. |

### C. AI Data Privacy & Unit Economics Architecture
* **The Privacy Requirement**: Construction clients and commercial builders treat budgets, site delay disputes, and contractor pricing as confidential business data. The Google AI Studio free tier carries terms allowing Google to log and review prompts for model training, creating customer friction.
* **The Solution**: Enabling **Google Cloud / Google AI Studio Pay-As-You-Go** billing immediately triggers Google's commercial API terms:
  1. **Strict Data Confidentiality**: Customer prompts, project logs, budget figures, and completions are **never used to train Google models**.
  2. **Zero Ingestion Risk**: Data in transit is encrypted (TLS 1.3) and ephemeral at the inference layer.
* **Unit Economics (Gemini Flash)**:
  * Input tokens: ~$0.075 / 1,000,000 tokens.
  * Output tokens: ~$0.30 / 1,000,000 tokens.
  * A standard daily project summary consumes ~1,000 tokens ($0.0001 per summary).
  * 30 daily summaries across a full month for an active job cost **~$0.003 (less than a third of one US cent)**.
  * Running on paid billing costs less than $1/month across dozens of active projects while allowing DakiyBuilds to market full commercial data privacy compliance.

