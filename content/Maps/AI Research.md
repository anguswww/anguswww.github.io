---
publish: true
aliases:
  - AI
created: "[[2026-10-02]]"
modified: 2026-12-09T00:22:14.430Z
published: 2026-12-09T00:22:14.430Z
tags:
  - Map
categories:
dg-publish: true
---

_Notes related to AI research._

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
      file.name: 455

```
