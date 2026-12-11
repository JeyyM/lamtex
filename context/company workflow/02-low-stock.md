flowchart LR
  LOW["Low or stockout"] --> WH["Warehouse"]
  WH --> P1["Purchase order"]
  WH --> P2["Production request"]
  WH --> P3["Ask other branch"]
