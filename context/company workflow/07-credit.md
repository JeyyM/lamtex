flowchart LR
  CUS["Customer"] --> CL["Credit limit"]
  CL --> ORD["New orders"]
  OUT["Outstanding"] --> EX["Executive"]
  EX --> CL
