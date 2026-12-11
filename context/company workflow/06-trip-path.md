flowchart LR
  A["Approved load"] --> B["Schedule trip"]
  B --> C["Assign truck and driver"]
  C --> D["Set stop order"]
  D --> E["Warehouse loads"]
  E --> F["In transit"]
  F --> G["Arrive at stop"]
  G --> H{"Full drop?"}
  H -->|No| J["Record partial"]
  J --> K["Rest on later trip"]
  H -->|Yes| I["Stop done"]
  I --> L{"More stops?"}
  L -->|Yes| G
  L -->|No| M["Trip done"]
