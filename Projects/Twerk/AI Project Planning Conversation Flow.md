```mermaid
stateDiagram-v2
    [*] --> ProjectIdea
    ProjectIdea --> ProblemAnalysis: User shares project idea
    
    ProblemAnalysis --> ClarifyingQuestions: Unclear scope/purpose
    ClarifyingQuestions --> ProblemAnalysis: User provides clarity
    
    ProblemAnalysis --> CoreProblem: Clear understanding achieved
    CoreProblem --> MVPFeatures: Problem defined
    
    MVPFeatures --> TechnicalRequirements: Core features identified
    MVPFeatures --> RefineFeatures: Features too broad/complex
    RefineFeatures --> MVPFeatures: Features refined
    
    TechnicalRequirements --> Timeline: Stack determined
    Timeline --> PlanReview: Timeline created
    
    PlanReview --> [*]: Plan accepted
    PlanReview --> ReviseSpecifics: User requests changes
    ReviseSpecifics --> PlanReview: Changes made

    note right of ProblemAnalysis
        AI analyzes:
        - Problem clarity
        - Target users
        - Success criteria
    end note

    note right of MVPFeatures
        AI helps identify:
        - Essential features
        - Out of scope items
        - Dependencies
    end note
```
