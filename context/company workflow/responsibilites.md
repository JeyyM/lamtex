flowchart TB
  subgraph row1 [" "]
    direction LR

    subgraph AG["Agent"]
      direction TB
      A1["Customers"]:::task
      A2["Create and submit orders"]:::task
      A3["Resubmit after reject"]:::task
      A4["Payment proofs"]:::task
      A5["Follow up collections"]:::task
      A1 --> A2 --> A3 --> A4 --> A5
    end

    subgraph WH["Warehouse"]
      direction TB
      W1["Inventory and alerts"]:::task
      W2["Buy, make, or request stock"]:::task
      W3["Receive inbound"]:::task
      W4["Load pack ready"]:::task
      W5["Stock adjustments"]:::task
      W1 --> W2 --> W3 --> W4 --> W5
    end

    subgraph LG["Logistics"]
      direction TB
      G1["Schedule trips"]:::task
      G2["Assign truck and driver"]:::task
      G3["Route and stops"]:::task
      G4["Fleet"]:::task
      G1 --> G2 --> G3 --> G4
    end
  end

  subgraph row2 [" "]
    direction LR

    subgraph DR["Driver"]
      direction TB
      D1["Assigned trips"]:::task
      D2["Drive the route"]:::task
      D3["Record delivery"]:::task
      D4["Partial or delay"]:::task
      D1 --> D2 --> D3 --> D4
    end

    subgraph EX["Executive"]
      direction TB
      E1["Approve orders"]:::task
      E2["Approve buy, make, transfer"]:::task
      E3["Credit limits"]:::task
      E4["Outstanding and overdue"]:::task
      E5["Release commissions"]:::task
      E1 --> E2 --> E3 --> E4 --> E5
    end
  end

  style AG fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A,stroke-width:2px
  style WH fill:#FFEDD5,stroke:#C2410C,color:#7C2D12,stroke-width:2px
  style LG fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95,stroke-width:2px
  style DR fill:#CCFBF1,stroke:#0F766E,color:#134E4A,stroke-width:2px
  style EX fill:#FECACA,stroke:#B91C1C,color:#7F1D1D,stroke-width:2px
  style row1 fill:transparent,stroke:none
  style row2 fill:transparent,stroke:none

  classDef task fill:#FFFFFF,stroke:#9CA3AF,color:#111827
