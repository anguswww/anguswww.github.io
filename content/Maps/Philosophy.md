---
publish: true
created: "[[2026-11-25]]"
modified: 2026-12-09T00:22:14.506Z
published: 2026-12-09T00:22:14.506Z
tags:
  - Map
categories:
dg-publish: true
---

_Notes related to philosophy._

## Notes

```base
formulas:
  Created: file.ctime.format("DD/MM/YY")
  Last Modified: file.mtime.format("DD/MM/YY")
views:
  - type: table
    name: Notes
    filters:
      and:
        - categories.contains(this.file.asLink())
    order:
      - file.name
      - formula.Created
      - formula.Last Modified
    sort:
      - property: file.mtime
        direction: DESC
    columnSize:
      file.name: 458

```
