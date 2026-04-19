import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import { buildWorkflowPlan } from './lib/planner';

describe('Agent Approval Map', () => {
  it('renders the app heading', () => {
    render(<App />);
    expect(screen.getByText('Agent Approval Map')).toBeTruthy();
    expect(screen.getByText(/Approval-readiness score/i)).toBeTruthy();
  });

  it('rewards low-risk workflows with external approval', () => {
    const plan = buildWorkflowPlan({
      workflowName: 'Support draft helper',
      workflowGoal: 'Prepare safe draft replies for support tickets.',
      trigger: 'A tagged support ticket arrives.',
      steps: 'Validate\nSummarize\nDraft\nQueue for approval',
      externalActions: 'Email send after approval',
      sensitiveData: 'Ticket text',
      successMetric: 'Reviewed draft prepared in under 5 minutes.',
      team: 'small',
      complexity: 'simple',
      risk: 'low',
      approval: 'external',
      dataSensitivity: 'low'
    });

    expect(plan.score).toBeGreaterThanOrEqual(80);
    expect(plan.verdict).toBe('Ready for a guarded pilot');
  });

  it('penalizes risky workflows with no approval gate', () => {
    const plan = buildWorkflowPlan({
      workflowName: 'Auto-refund bot',
      workflowGoal: 'Issue refunds with no human input.',
      trigger: 'Chargeback complaint arrives.',
      steps: 'Read\nDecide\nRefund\nNotify\nLog\nRetry\nEscalate',
      externalActions: 'Refund execution and customer email',
      sensitiveData: 'Payment and identity data',
      successMetric: 'All refunds processed instantly.',
      team: 'cross-functional',
      complexity: 'complex',
      risk: 'high',
      approval: 'none',
      dataSensitivity: 'high'
    });

    expect(plan.score).toBeLessThan(60);
    expect(plan.scopeCuts).toContain('Do not execute external sends automatically in v1.');
  });
});
