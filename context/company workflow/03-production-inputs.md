flowchart LR
  DEM["Customer orders"] --> PR["Production request"]
  BOM["Bill of materials"] --> PR
  PR --> RUN["Make the product"]
  RUN --> FG["More finished goods"]
  RUN --> USE["Less raw material"]
