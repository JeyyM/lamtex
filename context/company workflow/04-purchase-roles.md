flowchart LR
  PO["Purchase order"] --> SUP["Supplier"]
  SUP --> WH["Warehouse receives"]
  WH --> STK["Material stock up"]
  PO --> PAY["Record payment"]
