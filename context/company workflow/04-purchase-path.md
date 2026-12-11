flowchart LR
  D["Draft"] --> R["Requested"]
  R --> DEC{"Approve?"}
  DEC -->|No| X["Rejected"]
  X --> R
  DEC -->|Yes| A["Accepted"]
  A --> S["Sent"]
  S --> CF["Confirmed"]
  CF --> ARR{"Goods arrive?"}
  ARR -->|Partial| PR["Partially received"]
  PR --> ARR
  ARR -->|Full| RV["Received"]
  RV --> C["Completed"]
