flowchart TB
  subgraph legend ["Color = who does the step"]
    direction LR
    legA["Agent"]:::agent
    legW["Warehouse"]:::warehouse
    legG["Logistics"]:::logistics
    legD["Driver"]:::driver
    legE["Executive"]:::exec
    legC["Customer"]:::customer
    legS["Supplier"]:::supplier
  end

  subgraph sale ["1. Sale"]
    direction LR
    CUS["Customer"]:::customer
    NEW["Assign customer"]:::agent
    DFT["Draft order"]:::agent
    PEN["Submit pending"]:::agent
    A1{"Approve order?"}:::exec
    REJ["Rejected"]:::exec
    APP["Approved"]:::exec
    CUS --> NEW --> DFT --> PEN --> A1
    A1 -->|No| REJ --> PEN
    A1 -->|Yes| APP
  end

  subgraph stock ["2. Stock"]
    direction LR
    CHK{"Stock ready?"}:::warehouse
    BUY["Purchase order"]:::warehouse
    MAKE["Production request"]:::warehouse
    XBR["Inter-branch request"]:::warehouse
    A2{"Approve buy / make / transfer?"}:::exec
    SUP["Supplier delivers"]:::supplier
    REC["Receive materials"]:::warehouse
    RUN["Make finished goods"]:::warehouse
    GET["Receive from other branch"]:::warehouse
    RDY["Stock on shelf"]:::warehouse
    CHK -->|No| BUY
    CHK -->|No| MAKE
    CHK -->|No| XBR
    CHK -->|Yes| RDY
    BUY --> A2
    MAKE --> A2
    XBR --> A2
    A2 --> SUP --> REC --> RDY
    A2 --> RUN --> RDY
    A2 --> GET --> RDY
  end

  subgraph ship ["3. Deliver"]
    direction LR
    SCH["Schedule trip"]:::logistics
    LOD["Load pack ready"]:::warehouse
    TRN["In transit"]:::driver
    STP{"Full drop?"}:::driver
    PAR["Partial - later trip"]:::driver
    DEL["Delivered"]:::driver
    SCH --> LOD --> TRN --> STP
    STP -->|No| PAR --> TRN
    STP -->|Yes| DEL
  end

  subgraph cash ["4. Collect"]
    direction LR
    PAY{"Paid?"}:::exec
    OUT["Outstanding"]:::exec
    DUE{"Past due?"}:::exec
    OVD["Overdue"]:::exec
    FOL["Follow up"]:::agent
    PRF["Payment proof"]:::agent
    OK["Paid"]:::exec
    COM["Release commission"]:::exec
    PAY -->|No| OUT --> DUE
    DUE -->|No| OUT
    DUE -->|Yes| OVD --> FOL --> PRF --> OK
    PAY -->|Yes| OK
    OK --> COM
  end

  APP --> CHK
  RDY --> SCH
  DEL --> PAY

  classDef agent fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef warehouse fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef logistics fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef driver fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef exec fill:#FECACA,stroke:#B91C1C,color:#7F1D1D
  classDef customer fill:#E5E7EB,stroke:#4B5563,color:#111827
  classDef supplier fill:#D1FAE5,stroke:#047857,color:#064E3B
