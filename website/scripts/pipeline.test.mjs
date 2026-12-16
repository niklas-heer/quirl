import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { inputLimit, services, simulate, source, tracks } from '../lib/pipeline.ts';

test('the three tracks filter, group and average the same four samples', () => {
  const slow = simulate(tracks[0].query);
  assert.equal(slow.kind, 'rows');
  assert.equal(slow.projected, true);
  assert.deepEqual(slow.rows.map(row => row.latency), [91, 73, 54]);
  const grouped = simulate(tracks[1].query);
  assert.equal(grouped.kind, 'groups');
  assert.deepEqual(grouped.groups.healthy.map(row => row.service), ['checkout', 'billing']);
  assert.deepEqual(simulate(tracks[2].query), { kind: 'number', value: 59 });
  assert.equal(simulate(tracks[0].query.replace('50', '91')).rows.length, 0);
  assert.equal(simulate(tracks[0].query.replace('50', '90')).rows.length, 1);
  assert.deepEqual(simulate(source).rows.map(row => row.latency), [18, 91, 54, 73]);
});

test('reject other files, shell expressions, extra stages and oversized commands', () => {
  for (const invalid of ['', 'open .env', 'open services.json; echo', 'open services.json |',
    source + ' | sort-by latency | sort-by latency', source + ' | group-by constructor',
    source + ' | get latency | math avg | echo', source + ' | where latency > -1',
    source + ' | where latency > 1000', source + ' '.repeat(inputLimit)]) {
    assert.equal(simulate(invalid).kind, 'error');
  }
  assert.equal(simulate(source).rows.length, 4);
});

// This adapter only unwraps the published CLI's typed JSON for the four fixtures.
function unwrap(typed) {
  switch (typed.type) {
    case 'string':
    case 'int': return typed.value;
    case 'list': return typed.value.map(unwrap);
    case 'record': return Object.fromEntries(Object.entries(typed.value).map(([field, value]) => [field, unwrap(value)]));
    default: throw Error('Unexpected type ' + typed.type);
  }
}

function expected(expression) {
  const result = simulate(expression);
  switch (result.kind) {
    case 'groups': return result.groups;
    case 'number': return result.value;
    case 'rows': return result.projected
      ? result.rows.map(({ service, region, latency }) => ({ service, region, latency }))
      : result.rows;
    default: throw Error('Missing fixture for ' + expression);
  }
}

test('the released CLI agrees at every latency boundary and on each grouping and calculation', {
  skip: !process.env.QUIRL_BIN && 'Set QUIRL_BIN to the 0.8.0 binary for a live comparison.',
}, () => {
  const binary = resolve(process.env.QUIRL_BIN);
  const cwd = mkdtempSync(join(process.cwd(), 'node_modules', 'quirl-examples-'));
  const invoke = args => execFileSync(binary, args, { cwd, encoding: 'utf8', timeout: 5000, maxBuffer: 65536 });
  try {
    assert.equal(invoke(['--version']).trim(), 'quirl 0.8.0');
    writeFileSync(join(cwd, 'services.json'), JSON.stringify(services));
    const filters = ['', ...[0, 17, 18, 50, 53, 54, 72, 73, 80, 90, 91, 999].map(ms => ' | where latency > ' + ms)];
    const cases = ['status', 'region'].map(field => source + ' | group-by ' + field);
    for (const op of ['min', 'max', 'sum', 'avg']) cases.push(source + ' | get latency | math ' + op);
    for (const filter of filters) {
      for (const sort of ['', ' | sort-by latency', ' | sort-by latency -r']) {
        for (const select of ['', ' | select service region latency']) cases.push(source + filter + sort + select);
      }
    }
    for (const expression of cases) {
      const actual = JSON.parse(invoke(['data', expression, '--format', 'json']));
      const value = actual.kind === 'stream' ? actual.items.map(unwrap) : unwrap(actual.value);
      assert.deepEqual(value, expected(expression), expression);
    }
    console.log(cases.length, 'pipelines matched Quirl 0.8.0');
  } finally {
    rmSync(cwd, { force: true, recursive: true });
  }
});
