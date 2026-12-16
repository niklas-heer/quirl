// The same four records appear in the release video and screenshots.
export const services = [
  { service: 'checkout', region: 'fra', latency: 18, status: 'healthy' },
  { service: 'search', region: 'iad', latency: 91, status: 'degraded' },
  { service: 'billing', region: 'fra', latency: 54, status: 'healthy' },
  { service: 'identity', region: 'sin', latency: 73, status: 'degraded' },
];

export const source = 'open services.json';
export const inputLimit = 128;
export const tracks = [
  {
    label: 'Slowest first',
    query: source + ' | where latency > 50 | sort-by latency -r | select service region latency',
    hint: 'Run this, then change 50 to 80. Which services still take longer?',
  },
  {
    label: 'Group services',
    query: source + ' | group-by status',
    hint: 'Run this, then change status to region to see where each service runs.',
  },
  {
    label: 'Average time',
    query: source + ' | get latency | math avg',
    hint: 'Run this, then replace avg with min, max or sum.',
  },
];

type Service = (typeof services)[number];

export type Result =
  | { kind: 'rows'; rows: Service[]; projected: boolean }
  | { kind: 'groups'; groups: Record<string, Service[]> }
  | { kind: 'number'; value: number }
  | { kind: 'error'; message: string };

export function simulate(expression: string): Result {
  if (expression.length > inputLimit) {
    return { kind: 'error', message: 'Use at most 128 characters.' };
  }
  const [file, ...steps] = expression.trim().split('|').map(step => step.trim());
  if (file !== source) {
    return { kind: 'error', message: 'Start with open services.json. Only the sample file is available here.' };
  }
  if (steps.length === 1 && (steps[0] === 'group-by status' || steps[0] === 'group-by region')) {
    const field = steps[0] === 'group-by status' ? 'status' : 'region';
    const groups: Record<string, Service[]> = {};
    for (const service of services) (groups[service[field]] ??= []).push(service);
    return { kind: 'groups', groups };
  }
  if (steps.length === 2 && steps[0] === 'get latency') {
    const values = services.map(row => row.latency);
    const total = values.reduce((sum, latency) => sum + latency, 0);
    switch (steps[1]) {
      case 'math avg': return { kind: 'number', value: total / values.length };
      case 'math sum': return { kind: 'number', value: total };
      case 'math min': return { kind: 'number', value: Math.min(...values) };
      case 'math max': return { kind: 'number', value: Math.max(...values) };
    }
  }

  // This is the entire table grammar. Input never reaches a shell or a network API.
  let rows = [...services];
  const filter = /^where latency > (0|[1-9][0-9]{0,2})$/.exec(steps[0] ?? '');
  if (filter) {
    steps.shift();
    rows = rows.filter(row => row.latency > Number(filter[1]));
  }
  if (steps[0] === 'sort-by latency' || steps[0] === 'sort-by latency -r') {
    const direction = steps.shift() === 'sort-by latency -r' ? -1 : 1;
    rows.sort((a, b) => direction * (a.latency - b.latency));
  }
  const projected = steps[0] === 'select service region latency';
  if (projected) steps.shift();
  if (steps.length) {
    return { kind: 'error', message: 'This demo only understands the three examples above. Pick one to reload it. For latency, use a whole number from 0 to 999.' };
  }
  return { kind: 'rows', rows, projected };
}
