# TALQERIN — First Validated Product

**Prepared:** 3 December 2026  
**Status:** Product hypothesis only — not yet validated with customers  
**Working name:** ProjectProof (temporary; test the name with users)

## Strategic decision

TALQERIN should not launch another general student vacancy board, internship directory, learning management system, or vocational-education management system.

The first product hypothesis is a **practical-project evidence workflow for vocational and short-course education providers**.

ProjectProof would help one provider organise the practical work learners complete during or after a course:

1. Publish one practical project brief and its expected outcome.
2. Collect a link to the learner's work (for example, a website, repository or design prototype).
3. Let a mentor review the work against a clear rubric.
4. Return specific feedback and request a revision.
5. Record the accepted result as a learner-approved project-evidence card.
6. Produce a simple cohort summary for the provider.

**One-sentence positioning:** ProjectProof helps practical-course providers turn scattered learner projects and mentor feedback into a clear, reviewable record of skills demonstrated.

This is a hypothesis. We have not confirmed that providers experience this problem frequently, that existing tools fail to solve it, or that a buyer will pay.

## First customer segment

Start with **private IT training centres and short-course providers in Uzbekistan** that:
- teach programming, design or other project-based subjects;
- run learning cohorts;
- require a practical project or capstone;
- have at least one mentor or reviewer;
- need a reliable way to understand which projects are submitted, reviewed and completed.

Do not target every school, university, employer and government organisation at once.

| Role | Who | Main job |
|---|---|---|
| Buyer | Centre owner, director or academic manager | See course outcomes and justify programme value |
| Daily operator | Course coordinator or mentor | Track submissions, reviews and revisions |
| Participant | Learner | Understand the task, submit evidence and improve the work |
| Optional reader | Employer or sponsor | Inspect a learner-approved project result |

The buyer, daily operator and learner are different people. Interview them separately.

## Problem hypotheses — not facts

- H1: Project briefs, work links, feedback and revision history are spread across chats, shared drives, code repositories and spreadsheets.
- H2: A coordinator cannot quickly see which projects are waiting for review, need revision or are complete.
- H3: Mentors repeat administrative follow-ups because submission and review status is unclear.
- H4: A provider struggles to assemble consistent evidence of practical outcomes for a whole cohort.
- H5: Existing LMS or internal systems are not used for this workflow, or are considered cumbersome for the provider's specific process.

Ask for recent examples. If an existing tool already solves the problem well, stop or choose a different problem.

## Competitive boundary

Adjacent products already cover important parts of this space:

- **Career Edu** is an official student employment and internship ecosystem. The Ministry announced its launch on 24 April 2026, describing vacancies, resumes, applications and AI-assisted candidate matching. Do not build a duplicate vacancy or internship directory.
- **Uintern** presents itself as a platform connecting university students with verified companies and internship applications. Treat it as an adjacent competitor, not proof of market size.
- **Vocational Education Management System (prof-emis.edu.uz)** is described by Digital Government as a system for planning, managing and monitoring vocational education, including schedules, student and teacher information, practice, exams, reporting and resources. Do not try to replace it.
- **Moodle** already supports assignment submission, grading, rubrics and feedback. A generic upload and gradebook is not a defensible product.

The only plausible differentiation to test is a lightweight, provider-independent **project-evidence-to-portfolio workflow** that can sit alongside existing LMS and administrative systems without replacing them.

Sources checked 3 December 2026:
- Ministry announcement: https://gov.uz/en/edu/news/view/157508
- Career Edu: https://career.edu.uz/
- Uintern: https://uintern.uz/about
- Digital Government vocational system: https://dgov.uz/en/solution/detail/160/
- Moodle assignment grading: https://docs.moodle.org/502/en/Assignment_grading_%28tutorial%29

## MVP boundary

### Include only
1. One provider workspace.
2. One course cohort and one practical project brief.
3. An editable review rubric with 3–6 criteria.
4. Learner submission as an external URL plus a short description.
5. Status: Not submitted → Submitted → In review → Revision requested → Accepted.
6. Mentor feedback and revision history.
7. A learner-approved project-evidence card.
8. A simple cohort export with aggregate counts.

### Explicitly exclude from v1
- Course hosting, lessons and video.
- Attendance, timetables, exams and official grades.
- Vacancies, internships or employer matching.
- CV builder or social network.
- Payments and payroll.
- Automated AI grading or learner ranking.
- Integrations with HEMIS, prof-emis or other state systems.
- Identity documents, phone numbers or sensitive student records.

Do not add a feature because it looks impressive. Every feature must remove a confirmed step from the chosen workflow.

## Business model hypotheses

Test these with the person who controls the budget. Do not publish prices before understanding buying processes and support costs.

- **Pilot/setup fee:** fixed, tightly scoped payment for configuring and running one course cohort.
- **Provider subscription:** recurring fee based on active cohorts or mentor seats, if repeat use is proven.
- **Optional implementation:** onboarding, rubric setup and exports for providers that need help.

The institution or training provider is the hypothesised buyer. Learners should not be charged for basic access during the first validation.

## Market sizing — bottom-up, not invented

Use this formula:

**Eligible providers × qualifying cohorts per provider per year × validated annual revenue per provider**

For every input, record the source, access date, geographic boundary, provider definition, evidence of project-based teaching, budget authority and willingness to pay.

Until these inputs are collected, market size is **unknown**. Do not use the entire student population as the paying market.

## Validation gates

| Gate | Required evidence | Decision |
|---|---|---|
| Problem | Several buyers/operators describe the same recent, repeated problem | Continue discovery |
| Workflow | Observe one cohort from project brief to acceptance | Define prototype |
| Prototype | Representative users complete the workflow without founder-led manual help | Revise or pilot |
| Pilot | One provider approves a limited test with a named owner and written scope | Run pilot |
| Value | Pre-agreed measures improve versus recorded baseline | Offer paid continuation |
| Repeatability | A second cohort/provider asks to use it again and support costs are known | Consider investment |

A positive interview is not product-market fit. A demo is not a pilot. A pilot is not production readiness.

## What TALQERIN can leverage

- Existing React/Vite interface and project workbench demonstrate implementation capability.
- Pilot Operations Workspace can support discovery and charter preparation.
- Existing visual and interaction components can accelerate a prototype.
- Do not reuse or modify production Supabase tables for learner records. Any future database work needs an approved schema, strict access policies, data minimisation and an authorised owner.
- First test a clickable prototype or a manually operated workflow. Build only after the workflow is confirmed.

## Next decision

**Can one training provider show us a recent example where project submission, mentor review, revision tracking or proof of outcomes is genuinely difficult — and can we measure the cost of that difficulty?**

If not, do not build ProjectProof.
