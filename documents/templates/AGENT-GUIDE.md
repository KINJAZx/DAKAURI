# Agent guide for PRD and TRD

Read before writing or editing anything in `documents/`.

## Hard rules

- Prose paragraphs stay under 300 characters. Detail goes in tables and diagrams. Check by script; skip tables, headings and code fences.
- No em dash. Use a comma, period, colon or parentheses.
- Ids (`FR-n`, `NFR-n`, `F1`, `N1`) never renumber. New ones go at the end.
- Every TRD requirement row cites a PRD id. Every PRD requirement has an acceptance criterion a tester can run.
- PRDs start at `draft`. Use `approved` only after a recorded product decision. TRDs and architecture start at `proposed`. ADR acceptance records a decision only. Require implementation and verification evidence before claiming a build or deployment.
- Verification separates document review, tool versions and executed product checks. If no application tests ran, write "Application tests: Nothing has run yet."
- An external fact you did not check (model id, price, URL format, quota) goes under Open items, not in the requirements as truth.
- Name who decides every open item.
- Tag every unverified claim `assumed`, `read in docs (date)` or `ran (date)`. Never write `ran` for something you read. Each open item names a Check by step.
- Record SRS thresholds as initial targets with their table and method. Label additional unconfirmed targets proposed (assumed). Never report a target as a measurement.
- Use `TBD` for unknown delivery, approval and test dates. Use the actual date for source reviews and executed checks.
- Label exclusions Won't in the PRD goals table. Do not duplicate them as requirements. Keep Could features separate.
- Put forced limits (platform, budget, existing system) and unproven assumptions in Constraints and assumptions, not in prose elsewhere.
- Examples use fake data. No tokens, keys, faces or real emails.

## Writing

- Say what happens and who does it. Name screens, buttons and statuses exactly.
- No buzzwords (seamless, powerful, cutting edge, effortless), no invented numbers, no invented user quotes.
- A number needs a source or a way to measure it. Success targets nobody confirmed are marked "proposed".
- Give a reason for each design decision and name the rejected option.

## Facts about libraries

Check the current docs with Context7 before you name a function, option or model id. Record the date you checked in section 8. Reading docs is not running code; say which one happened.

## Same commit

Update matching PRD, TRD, affected architecture and CHANGELOG together for behavior, endpoint, schema or status changes. Update AGENTS.md when repository rules change. Keep IDs stable. Check the SRS crosswalk and update the admin guide for changed workflows.

## Check before commit

````sh
python3 - <<'PY'
import glob,re
for f in glob.glob("documents/**/*.md",recursive=True):
    code=False
    for i,l in enumerate(open(f),1):
        if l.startswith("```"): code=not code; continue
        if code or l.startswith(("|","#")): continue
        if len(l.rstrip())>=300 or "\u2014" in l: print(f,i)
PY
````

No output means the prose check passed. Count 12 numbered PRD sections and 9 numbered TRD sections. Use None for empty sections. Appendices are unnumbered. Check links, table shape, paired IDs, conditions, permissions, tests and open-item evidence separately.
