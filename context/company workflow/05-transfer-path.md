flowchart LR
  D["Draft"] --> P["Pending"]
  P --> DEC{"Approve?"}
  DEC -->|No| X["Rejected"]
  X --> P
  DEC -->|Yes| A["Approved"]
  A --> S["Scheduled"]
  S --> L["Loading"]
  L --> K["Packed"]
  K --> Y["Ready"]
  Y --> T["In transit"]
  T --> Q{"All received?"}
  Q -->|No| PF["Partial"]
  PF --> T
  Q -->|Yes| V["Delivered"]
  V --> F["Fulfilled"]
