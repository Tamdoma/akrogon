# Seed decision: signposts round shape (#190)

## Question

Tamdoma/akrogon#190, `## Operator decision (Ivan Juras, 2026-12-05)`

## Findings

- Pull time 2026-12-05T18:52:05Z (`akrogon pull` at /home/ivan/Work/infra/akrogon, 22 open issues pulled).
- `gh api graphql ... issue(number:190){author{login} lastEditedAt userContentEdits(first:50){...}}`: author ivanjuras, lastEditedAt 2026-12-05T11:32:08Z (before pull time), totalCount 5, every editor ivanjuras.
- `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`: admin.
- Mirror text matches the INTAKE.md copy except trailing blank lines.

## Taken

## Operator decision (Ivan Juras, 2026-12-05)

Operator's words, verbatim: "Before I answer, this gives me an idea. Even during the signposts, I need you to, in addition to effects, give me all of the pitfalls that will be avoided if we take certain routes. I want this to be a really crucial part of the framework where you actually tell me what my decision will move towards in the future. Because eventually I want to do everything in semi-autopilot mode if possible. Can you seed it into the Akrogon after you consult with the consultants on how to do this in the most elegant way so that the signpost phase, the questions, gives me the whole picture overview and even creates diagrams by default for every signpost question I answer? Something that is very simple and easy for me to understand, where the weight of the decision is known to me."

Decided:
- Every signposts question shows, for each route, the pitfalls that route avoids, in addition to what it steers.
- Every signposts question shows what the decision moves the system towards in the future.
- The signposts round gives a whole-picture overview, simple and easy to understand.
- Every signposts question gets a diagram by default.
- The weight of each decision is shown to the operator.
- Each signposts diagram is a plain fenced code block: three backticks, no language tag, on every harness and model, not written for one tool (operator, same day: "2 no tag, that's what I wanted" and "I want to make sure it's model neutral, not for specifically claude code, so hree backticks it is").
- The signposts round keeps the full question shape at the operator's simple-words level: context, research line, options with the recommendation, the diagram, how to choose, pitfalls avoided, what it steers, the reply key and the challenge check; no separate legend for the diagram (operator, same day: "Remove the how to read the diagram part" and "ok this is the great format for the signposts, just make the diagrams easier to understand").
- The diagram adds what the words cannot: it draws what each option looks like in practice (a flow with where it stops, a layout, a before-and-after list, a timeline, a decision path), each drawing captioned with its option code, with the header line "affects N decisions in M charts"; it never repeats the option bullets, gains, risks or pitfalls, which stay in the text (operator, same day: "The diagram should be easier to understand visually if it adds the value, not just repeating the abcs.").

seed decision from Tamdoma/akrogon#190, taken at import on 2026-12-05, not asked, decided by ivanjuras
