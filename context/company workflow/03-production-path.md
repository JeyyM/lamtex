flowchart LR
  D["Draft"] --> R["Requested"]
  R --> DEC{"Approve?"}
  DEC -->|No| X["Rejected"]
  X --> R
  DEC -->|Yes| A["Accepted"]
  A --> IP["In progress"]
  IP --> C["Completed"]
  C --> FG["Finished goods up"]
  C --> RM["Materials down"]
