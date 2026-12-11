flowchart LR
  REQ["Requesting branch"] --> IBR["Inter-branch request"]
  FUL["Fulfilling branch"] --> IBR
  IBR --> OUT["Stock out at sender"]
  IBR --> IN["Stock in at receiver"]
