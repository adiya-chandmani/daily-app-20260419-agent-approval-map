export type Team = 'solo' | 'small' | 'cross-functional';
export type Complexity = 'simple' | 'medium' | 'complex';
export type Risk = 'low' | 'medium' | 'high';
export type Approval = 'none' | 'internal' | 'external';
export type DataSensitivity = 'low' | 'medium' | 'high';

export type FormState = {
  workflowName: string;
  workflowGoal: string;
  trigger: string;
  steps: string;
  externalActions: string;
  sensitiveData: string;
  successMetric: string;
  team: Team;
  complexity: Complexity;
  risk: Risk;
  approval: Approval;
  dataSensitivity: DataSensitivity;
};

export type Hotspot = {
  label: string;
  severity: 'Low' | 'Medium' | 'High';
  reason: string;
};

export type ApprovalLane = {
  stage: string;
  owner: string;
  gate: string;
};

export type Plan = {
  score: number;
  verdict: string;
  summary: string;
  hotspots: Hotspot[];
  approvalMap: ApprovalLane[];
  guardrails: string[];
  scopeCuts: string[];
  exportText: string;
};

export const initialState: FormState = {
  workflowName: 'Sales follow-up copilot',
  workflowGoal: 'Draft a safe follow-up package for every qualified inbound lead.',
  trigger: 'A lead submits a demo request with notes and company info.',
  steps: 'Validate lead\nSummarize account context\nDraft reply\nCreate CRM task\nQueue for manager approval',
  externalActions: 'Email send and CRM status update',
  sensitiveData: 'Lead email, company details, deal notes',
  successMetric: 'Every qualified lead gets a reviewed draft in under 15 minutes.',
  team: 'small',
  complexity: 'medium',
  risk: 'medium',
  approval: 'external',
  dataSensitivity: 'medium'
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function stepCount(steps: string) {
  return steps
    .split(/\n|,/) 
    .map((item) => item.trim())
    .filter(Boolean).length;
}

function makeApprovalMap(form: FormState): ApprovalLane[] {
  return [
    {
      stage: 'Intake',
      owner: 'System',
      gate: form.trigger.trim() ? 'Accept only when trigger fields are complete.' : 'Define the event schema before launch.'
    },
    {
      stage: 'Drafting',
      owner: form.team === 'solo' ? 'Founder' : 'Operator',
      gate: 'Show the generated summary and proposed action before it is committed.'
    },
    {
      stage: 'Approval',
      owner: form.approval === 'none' ? 'Missing owner' : form.approval === 'internal' ? 'Internal reviewer' : 'Human reviewer before external action',
      gate:
        form.approval === 'none'
          ? 'Add a reviewer for any action that leaves the system.'
          : form.approval === 'internal'
            ? 'Require sign-off before state changes that affect customers.'
            : 'Require explicit approval before send, publish, or irreversible write.'
    },
    {
      stage: 'Audit',
      owner: 'Ops log',
      gate: 'Store the input snapshot, output decision, and failure reason for every run.'
    }
  ];
}

export function buildWorkflowPlan(form: FormState): Plan {
  let score = 38;
  const count = stepCount(form.steps);

  if (form.workflowGoal.trim()) score += 8;
  if (form.trigger.trim()) score += 8;
  if (form.successMetric.trim()) score += 10;

  if (form.team === 'solo') score += 8;
  if (form.team === 'small') score += 10;
  if (form.team === 'cross-functional') score += 6;

  if (form.complexity === 'simple') score += 16;
  if (form.complexity === 'medium') score += 8;
  if (form.complexity === 'complex') score -= 12;

  if (form.risk === 'low') score += 14;
  if (form.risk === 'medium') score += 5;
  if (form.risk === 'high') score -= 18;

  if (form.approval === 'none') score -= 18;
  if (form.approval === 'internal') score += 3;
  if (form.approval === 'external') score += 10;

  if (form.dataSensitivity === 'low') score += 6;
  if (form.dataSensitivity === 'medium') score += 1;
  if (form.dataSensitivity === 'high') score -= 8;

  if (count >= 4 && count <= 6) score += 8;
  if (count > 6) score -= 6;

  score = clamp(score, 0, 100);

  const verdict = score >= 80 ? 'Ready for a guarded pilot' : score >= 60 ? 'Promising, but tighten the approvals' : 'Too risky without stronger gates';

  const hotspots: Hotspot[] = [
    {
      label: 'External action boundary',
      severity: form.externalActions.trim() ? (form.approval === 'external' ? 'Low' : 'High') : 'Medium',
      reason: form.externalActions.trim()
        ? form.approval === 'external'
          ? 'External actions are named and reviewed before release.'
          : 'Named external actions exist, but the review boundary is still too weak.'
        : 'Undefined action boundaries make it unclear what needs human approval.'
    },
    {
      label: 'Sensitive data handling',
      severity: form.dataSensitivity === 'high' ? 'High' : form.dataSensitivity === 'medium' ? 'Medium' : 'Low',
      reason:
        form.dataSensitivity === 'high'
          ? 'High-sensitivity inputs need redaction, access limits, and audit logs.'
          : form.dataSensitivity === 'medium'
            ? 'Moderately sensitive inputs are workable if retention stays minimal.'
            : 'Low-sensitivity inputs are easier to pilot safely.'
    },
    {
      label: 'Step sprawl',
      severity: count <= 6 ? 'Medium' : 'High',
      reason: count <= 6 ? 'The step count is still small enough to debug.' : 'Too many chained steps will hide where failures start.'
    },
    {
      label: 'Rollback readiness',
      severity: form.risk === 'high' ? 'High' : 'Medium',
      reason:
        form.risk === 'high'
          ? 'High-risk workflows need an obvious stop rule and rollback path.'
          : 'Add one stop rule and one manual fallback before launch.'
    }
  ];

  const approvalMap = makeApprovalMap(form);

  const guardrails = [
    'Insert one human checkpoint before every external send, publish, or write.',
    'Keep the first release read-heavy and draft-heavy, not autonomous.',
    'Redact or minimize sensitive fields before passing them into prompts or logs.',
    'Log the workflow input, proposed action, reviewer decision, and final outcome.',
    'Define one rollback path and one stop condition instead of unlimited retries.'
  ];

  const scopeCuts = [
    'Do not build a full agent orchestration platform.',
    'Do not execute external sends automatically in v1.',
    'Do not add auth, billing, or long-term storage beyond local demo state.',
    'Do not support branching workflows or background retries in the first release.'
  ];

  const summary = `${form.workflowName} scores ${score}/100 because safe AI workflow launches depend on explicit approval lanes, limited external actions, and tight scope.`;

  const exportText = [
    `# ${form.workflowName}`,
    '',
    `Approval-readiness score: ${score}/100 (${verdict})`,
    '',
    '## Summary',
    summary,
    '',
    '## Approval map',
    ...approvalMap.map((lane) => `- ${lane.stage}: ${lane.owner} -> ${lane.gate}`),
    '',
    '## Failure hotspots',
    ...hotspots.map((item) => `- ${item.label} (${item.severity}): ${item.reason}`),
    '',
    '## Guardrails',
    ...guardrails.map((item) => `- ${item}`),
    '',
    '## Scope cuts',
    ...scopeCuts.map((item) => `- ${item}`)
  ].join('\n');

  return { score, verdict, summary, hotspots, approvalMap, guardrails, scopeCuts, exportText };
}
