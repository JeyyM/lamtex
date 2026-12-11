flowchart LR
  A["Order delivered"] --> B{"Paid?"}
  B -->|Yes| C["Paid"]
  B -->|No| D["Outstanding"]
  D --> E{"Past due?"}
  E -->|No| D
  E -->|Yes| F["Overdue"]
  F --> G["Follow up"]
  G --> H["Payment with proof"]
  H --> C
