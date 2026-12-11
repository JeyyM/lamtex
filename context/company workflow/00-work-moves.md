flowchart LR
  CUS["Customer"] --> AG["Agent"]
  AG --> WH["Warehouse"]
  WH --> LG["Logistics"]
  LG --> DR["Driver"]
  DR --> CUS
  SUP["Supplier"] --> WH
  EX["Executive"] --> AG
  EX --> WH
  EX --> LG
