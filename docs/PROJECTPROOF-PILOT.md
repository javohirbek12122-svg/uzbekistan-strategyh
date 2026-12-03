# TALQERIN — ProjectProof Pilot Specification

**Status:** Draft template; no organisation or pilot is currently confirmed.  
**Duration:** Four weeks after written approval.  
**Scope:** One training provider, one course, one cohort, one practical project.

## Pilot objective

Test whether a small project-evidence workflow reduces a specific administrative or feedback burden compared with the provider's existing process.

The pilot must not replace the provider's LMS, official student information system, gradebook or career platform.

## Before starting

Do not start until the responsible provider has approved:
- named pilot owner and mentor(s);
- course and cohort scope;
- participant information and consent process;
- permitted data fields and storage location;
- support and incident contact;
- baseline and target measures;
- end date and data deletion/export procedure;
- what may or may not be published.

No implied or verbal interest is enough to describe a confirmed partnership.

## Proposed workflow

### 1. Create project brief
The mentor enters the title, purpose, tasks, expected deliverables, due date, submission format and review rubric.

### 2. Learner submits evidence
The learner provides an approved participant code, an authorised project link, a short explanation of what they built and confirmation that the link may be shared with the reviewer.

### 3. Mentor reviews
The mentor selects one status:
- In review;
- Revision requested;
- Accepted.

Feedback must explain what is missing and what a useful next revision would look like.

### 4. Revision history
Store only the submission version, status, reviewer feedback and dates needed for the pilot. Avoid storing private source files when an authorised link is sufficient.

### 5. Evidence card
A learner-facing evidence card may contain the project title, short summary, rubric-linked skills, final approved URL and completion date.

The card is private by default. Public sharing requires separate opt-in and provider approval.

### 6. Cohort report
Provide aggregate information only: invited, submitted, reviewed and accepted projects; median time to first feedback; and revision counts.

Do not expose individual learner performance in a public report.

## Four-week schedule

| Week | Activity | Output |
|---|---|---|
| 0 | Permission, scope, baseline and data review | Approved pilot charter |
| 1 | Configure one brief and rubric; onboard mentor | Working pilot space |
| 2 | Learners submit project links; mentor uses review flow | First workflow observations |
| 3 | Continue reviews and revisions | Timeliness and friction notes |
| 4 | Compare against baseline; interview buyer and mentor | Pilot report and decision |

## Measures

Agree on exact definitions before the pilot begins.

| Metric | Definition |
|---|---|
| Submission rate | Submitted projects ÷ projects assigned |
| Review coverage | Reviewed submissions ÷ submissions received |
| Time to first feedback | Median time from submission to first mentor response |
| Revision cycle | Time from revision request to resubmission |
| Mentor effort | Minutes spent on administration and review per project |
| Completion | Accepted projects ÷ projects assigned |
| Repeat intent | Buyer confirms a second cohort or documents why not |

Targets must be chosen with the provider after the baseline is observed. Never change a target after seeing results just to claim success.

## Success / revise / stop

**Continue:** a pre-agreed primary measure improves, mentors use the process without founder-led manual intervention, and the buyer requests a next step.

**Revise:** the problem is real but the workflow is cumbersome or the wrong step is automated.

**Stop:** the workflow adds work, existing tools are sufficient, consent/data conditions cannot be met, or the buyer sees no meaningful value.

A pilot can produce a valid Stop decision. That is evidence, not failure.

## Data and safety

- Use adult learners for the first test if practical.
- If participants under 18 are included, the provider must confirm its safeguarding process and obtain required parent/guardian consent.
- Do not import student information from an institution without explicit authorisation.
- Use pseudonymous codes during the pilot where possible.
- No automated grading, ranking, profiling or AI inference about learners.
- No public use of student names, faces, work or testimonials without separate permission.
- Apply access controls and define who can view and export each record.
- Set a deletion date and verify deletion after the pilot.
- Do not write to existing TALQERIN Supabase tables or alter production schema for this draft pilot.

## Pilot decision record

- Provider:
- Named owner:
- Course/cohort:
- Dates:
- Participants and consent method:
- Baseline:
- Target:
- Actual result:
- Unexpected effects:
- Data deletion completed:
- Decision: Continue / Revise / Stop
- Approval to publish a case study: Yes / No
