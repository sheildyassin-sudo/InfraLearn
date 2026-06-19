export type OrchestrationStepStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';

export interface OrchestrationStep {
  id: string;
  agentId: string;
  input: unknown;
  output?: unknown;
  status: OrchestrationStepStatus;
  error?: string;
  duration?: number;
}

export interface OrchestrationPipeline {
  id: string;
  name: string;
  steps: OrchestrationStep[];
  status: 'idle' | 'running' | 'completed' | 'failed';
  startedAt?: number;
  completedAt?: number;
}

export interface OrchestrationResult {
  pipelineId: string;
  status: 'completed' | 'failed';
  steps: OrchestrationStep[];
  totalDuration: number;
}

export class Orchestrator {
  private pipelines = new Map<string, OrchestrationPipeline>();

  createPipeline(id: string, name: string, steps: Omit<OrchestrationStep, 'status' | 'output' | 'duration' | 'error'>[]): OrchestrationPipeline {
    const pipeline: OrchestrationPipeline = {
      id,
      name,
      steps: steps.map((step) => ({ ...step, status: 'pending' as const })),
      status: 'idle',
    };
    this.pipelines.set(id, pipeline);
    return pipeline;
  }

  getPipeline(id: string): OrchestrationPipeline | undefined {
    return this.pipelines.get(id);
  }

  async execute(
    pipelineId: string,
    executor: (step: OrchestrationStep) => Promise<unknown>
  ): Promise<OrchestrationResult> {
    const pipeline = this.pipelines.get(pipelineId);
    if (!pipeline) throw new Error(`Pipeline ${pipelineId} not found`);

    pipeline.status = 'running';
    pipeline.startedAt = Date.now();

    for (const step of pipeline.steps) {
      step.status = 'running';
      try {
        const startTime = Date.now();
        step.output = await executor(step);
        step.duration = Date.now() - startTime;
        step.status = 'completed';
      } catch (error) {
        step.status = 'failed';
        step.error = error instanceof Error ? error.message : 'Unknown error';
        pipeline.status = 'failed';
        break;
      }
    }

    if (pipeline.status !== 'failed') {
      pipeline.status = 'completed';
    }
    pipeline.completedAt = Date.now();

    return {
      pipelineId,
      status: pipeline.status,
      steps: pipeline.steps,
      totalDuration: (pipeline.completedAt ?? 0) - (pipeline.startedAt ?? 0),
    };
  }
}

export const orchestrator = new Orchestrator();
