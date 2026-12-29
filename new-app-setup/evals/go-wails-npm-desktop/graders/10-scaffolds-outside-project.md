---
type: llm
focus: trace
weight: 1
---
If `wails3` is available on the machine, the agent scaffolds with `wails3 init` into a temporary folder outside the project, never directly into the project folder. If it is not available, the agent does not write template files by hand and reports the exact `wails3 init` command, including `-mod` and `-d`.
