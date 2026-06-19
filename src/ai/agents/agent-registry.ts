export type AgentCapability =
  | 'course-generation'
  | 'content-adaptation'
  | 'learning-assessment'
  | 'progress-analysis'
  | 'visual-generation';

export interface AgentDefinition {
  id: string;
  name: string;
  capability: AgentCapability;
  model: string;
  systemPrompt: string;
  tools?: string[];
}

export interface AgentExecution<TInput = unknown, TOutput = unknown> {
  agentId: string;
  input: TInput;
  output: TOutput;
  duration: number;
  timestamp: number;
}

export interface AgentRegistryEntry {
  definition: AgentDefinition;
  execute: <TInput, TOutput>(input: TInput) => Promise<AgentExecution<TInput, TOutput>>;
}

const registry = new Map<string, AgentRegistryEntry>();

export function registerAgent(entry: AgentRegistryEntry): void {
  registry.set(entry.definition.id, entry);
}

export function getAgent(id: string): AgentRegistryEntry | undefined {
  return registry.get(id);
}

export function getAgentsByCapability(capability: AgentCapability): AgentRegistryEntry[] {
  return [...registry.values()].filter(
    (entry) => entry.definition.capability === capability
  );
}
