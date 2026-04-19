import { useMemo, useState } from 'react';
import {
  buildWorkflowPlan,
  initialState,
  type Approval,
  type Complexity,
  type DataSensitivity,
  type FormState,
  type Risk,
  type Team
} from './lib/planner';

function App() {
  const [form, setForm] = useState<FormState>(initialState);
  const plan = useMemo(() => buildWorkflowPlan(form), [form]);
  const [copied, setCopied] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function copyPlan() {
    await navigator.clipboard.writeText(plan.exportText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="page">
      <section className="hero card">
        <p className="eyebrow">Trend picked: AI workflow automation plus human-in-the-loop ops</p>
        <h1>Agent Approval Map</h1>
        <p className="lede">
          Turn an AI workflow idea into a launchable approval map, spot the risky edges, and keep v1 small enough to ship in a day.
        </p>
      </section>

      <div className="layout">
        <section className="card form-card">
          <h2>Workflow intake</h2>
          <label>
            Workflow name
            <input value={form.workflowName} onChange={(e) => update('workflowName', e.target.value)} />
          </label>
          <label>
            Goal
            <textarea value={form.workflowGoal} onChange={(e) => update('workflowGoal', e.target.value)} rows={2} />
          </label>
          <label>
            Trigger
            <textarea value={form.trigger} onChange={(e) => update('trigger', e.target.value)} rows={2} />
          </label>
          <label>
            Planned steps
            <textarea value={form.steps} onChange={(e) => update('steps', e.target.value)} rows={4} />
          </label>
          <label>
            External actions
            <textarea value={form.externalActions} onChange={(e) => update('externalActions', e.target.value)} rows={2} />
          </label>
          <label>
            Sensitive data involved
            <textarea value={form.sensitiveData} onChange={(e) => update('sensitiveData', e.target.value)} rows={2} />
          </label>
          <label>
            Success metric
            <textarea value={form.successMetric} onChange={(e) => update('successMetric', e.target.value)} rows={2} />
          </label>

          <div className="grid two">
            <label>
              Team
              <select value={form.team} onChange={(e) => update('team', e.target.value as Team)}>
                <option value="solo">Solo</option>
                <option value="small">2-10 people</option>
                <option value="cross-functional">Cross-functional</option>
              </select>
            </label>
            <label>
              Complexity
              <select value={form.complexity} onChange={(e) => update('complexity', e.target.value as Complexity)}>
                <option value="simple">Simple</option>
                <option value="medium">Medium</option>
                <option value="complex">Complex</option>
              </select>
            </label>
          </div>

          <div className="grid three">
            <label>
              Risk
              <select value={form.risk} onChange={(e) => update('risk', e.target.value as Risk)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label>
              Approval gate
              <select value={form.approval} onChange={(e) => update('approval', e.target.value as Approval)}>
                <option value="none">None</option>
                <option value="internal">Internal review</option>
                <option value="external">Before external action</option>
              </select>
            </label>
            <label>
              Data sensitivity
              <select value={form.dataSensitivity} onChange={(e) => update('dataSensitivity', e.target.value as DataSensitivity)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>
        </section>

        <section className="card results-card">
          <div className="score-row">
            <div>
              <p className="muted">Approval-readiness score</p>
              <h2>{plan.score}/100</h2>
            </div>
            <span className="badge">{plan.verdict}</span>
          </div>

          <p>{plan.summary}</p>

          <h3>Approval map</h3>
          <ul>
            {plan.approvalMap.map((lane) => (
              <li key={lane.stage}>
                <strong>{lane.stage}</strong>: {lane.owner} - {lane.gate}
              </li>
            ))}
          </ul>

          <h3>Failure hotspots</h3>
          <ul>
            {plan.hotspots.map((item) => (
              <li key={item.label}>
                <strong>{item.label} ({item.severity})</strong>: {item.reason}
              </li>
            ))}
          </ul>

          <h3>Guardrails</h3>
          <ul>
            {plan.guardrails.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h3>Scope cuts</h3>
          <ul>
            {plan.scopeCuts.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <button className="copy-button" onClick={copyPlan}>
            {copied ? 'Copied' : 'Copy launch brief'}
          </button>
        </section>
      </div>
    </div>
  );
}

export default App;
