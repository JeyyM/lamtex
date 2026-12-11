flowchart LR
  D["Draft"] --> P["Pending"]
  P --> DEC{"Approve?"}
  DEC -->|No| R["Rejected"]
  R --> P
  DEC -->|Yes| A["Approved"]
  A --> S["Scheduled"]
  S --> L["Loading"]
  L --> K["Packed"]
  K --> Y["Ready"]
  Y --> T["In Transit"]
  T --> Q{"All delivered?"}
  Q -->|No| PF["Partial"]
  PF --> T
  Q -->|Yes| V["Delivered"]
  V --> C["Completed"]
