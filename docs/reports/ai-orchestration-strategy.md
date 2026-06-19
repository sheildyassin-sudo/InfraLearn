# InfraLearn — AI Orchestration Strategy

## Current State

### Agent Registry (`src/ai/agents/agent-registry.ts`)
- Type-safe agent registration with `AgentDefinition` (id, name, capability, model, systemPrompt, tools)
- Lookup by ID (`getAgent`) or by capability (`getAgentsByCapability`)
- Agent capabilities: `course-generation`, `content-adaptation`, `learning-assessment`, `progress-analysis`, `visual-generation`
- **1 agent registered**: `course-generator` (course-generation capability)

### Orchestration Engine (`src/ai/orchestration/engine.ts`)
- `Orchestrator` class with pipeline creation and sequential execution
- `OrchestrationPipeline` tracks steps, status (idle/running/completed/failed), timing
- `OrchestrationResult` returns all step outputs and total duration
- Supports `executor` function for custom step execution logic
- Singleton `orchestrator` instance exported

### AI Route (`src/app/api/ai/generate-course/route.ts`)
- Feature flag check (`appConfig.features.aiCourseGeneration`)
- Input validation (prompt required, non-empty, max 2000 chars)
- JSON parse error handling
- Agent availability check (503 if not registered)
- Uses `systemPrompt` from agent definition instead of inline prompt
- Streams via `toTextStreamResponse()`

## Agent Architecture Pattern

```typescript
// 1. Define the agent
const agentDef: AgentDefinition = {
  id: "course-generator",
  name: "Course Generator",
  capability: "course-generation",
  model: "gemini-2.5-flash-preview-05-20",
  systemPrompt: "...",
  tools: [],
};

// 2. Register with execute function
const entry: AgentRegistryEntry = {
  definition: agentDef,
  execute: async (input) => { /* ... */ },
};
registerAgent(entry);

// 3. Use in API route
const agent = getAgent("course-generator");
const result = streamText({ model: gemini, system: agent.definition.systemPrompt, prompt });
```

## Planned Agent Pipeline: Course Generation

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Outline Agent  │ ──→ │  Content Agent    │ ──→ │  Quiz Agent     │
│  (structure)    │     │  (lessons/text)   │     │  (assessments)  │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                                │                         │
                                ▼                         ▼
                        ┌──────────────────┐     ┌─────────────────┐
                        │  Visual Agent    │     │  Review Agent   │
                        │  (diagrams)      │     │  (quality gate) │
                        └──────────────────┘     └─────────────────┘
```

- Steps 1→2→3 are sequential (content depends on outline, quizzes depend on content)
- Visual generation can run in parallel after step 2
- Review is the final quality gate

## Future Agents to Register

| Agent ID | Capability | Purpose |
|----------|-----------|---------|
| `course-generator` | course-generation | Generate full course from topic (CURRENT) |
| `outline-generator` | course-generation | Generate course outline only |
| `content-writer` | content-adaptation | Write lesson content from outline |
| `quiz-generator` | learning-assessment | Generate quizzes from content |
| `visual-generator` | visual-generation | Create diagrams/visuals for lessons |
| `progress-analyzer` | progress-analysis | Analyze learner progress patterns |
| `difficulty-scaler` | content-adaptation | Adjust content difficulty per learner |
| `review-agent` | course-generation | Quality gate for generated content |

## Orchestration Patterns

### Sequential Pipeline
```typescript
const pipeline = orchestrator.createPipeline("course-gen", "Course Generation", [
  { id: "outline", agentId: "outline-generator", input: topic },
  { id: "content", agentId: "content-writer", input: null }, // fed from previous
  { id: "quiz", agentId: "quiz-generator", input: null },
]);
await orchestrator.execute(pipeline.id, async (step) => { /* ... */ });
```

### Parallel + Sequential
- Future: extend `Orchestrator` with `parallelSteps` support
- Steps marked as parallel execute concurrently via `Promise.all`
- Dependent steps wait for all predecessors

## Security

- All AI routes MUST check feature flags before executing
- Input validation is mandatory (type, length, sanitization)
- Auth check should be added to all AI routes
- Rate limiting per-user/per-IP should be implemented
- Agent system prompts are defined in code, not user-controllable
- No user-supplied system prompt injection possible

## Monitoring

- `AgentExecution` records duration and timestamp
- `OrchestrationResult` includes step-level timing and status
- Future: log to Supabase `ai_executions` table for analytics
- Future: track token usage per agent per user
