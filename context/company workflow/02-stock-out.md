flowchart LR
  FG["Finished goods"] --> SO["Customer shipment"]
  FG --> XBR["To other branch"]
  FG --> DN["Adjust down"]
  RM["Raw materials"] --> BOM["Used in production"]
  RM --> XBR
  RM --> DN
