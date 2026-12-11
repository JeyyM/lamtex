flowchart LR
  PO["Supplier delivery"] --> RM["Raw materials"]
  PR["Production output"] --> FG["Finished goods"]
  IBR["From other branch"] --> FG
  IBR --> RM
  UP["Adjust up"] --> FG
  UP --> RM
