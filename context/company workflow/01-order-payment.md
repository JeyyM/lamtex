flowchart LR
  U["Unbilled"] --> I["Invoiced"]
  I --> PP["Partially paid"]
  PP --> PD["Paid"]
  I --> OD["Overdue"]
  PP --> OD
  I --> CR["On credit"]
