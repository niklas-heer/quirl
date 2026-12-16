'use client';

import { useEffect, useRef, useState } from 'react';
import { Braces, CornerDownLeft, Play, RotateCcw } from 'lucide-react';
import { inputLimit, services, simulate, source, tracks, type Result } from '@/lib/pipeline';
import { count, watchHomepage } from '@/lib/site-counts';
import './pipeline.css';

function Results({ result }: { result: Result }) {
  if (result.kind === 'error') return <p className="pipeline-error">{result.message}</p>;
  if (result.kind === 'number') {
    return (
      <div className="pipeline-number">
        <strong>{result.value} <small>ms</small></strong>
        <span>One number from {services.length} latencies</span>
      </div>
    );
  }
  if (result.kind === 'groups') {
    return (
      <dl className="pipeline-groups">
        {Object.entries(result.groups).map(([name, members]) => (
          <div key={name}>
            <dt>{name} <span>({members.length})</span></dt>
            <dd>{members.map(row => row.service).join(', ')}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (!result.rows.length) {
    return <p className="pipeline-error">No matches. The slowest service takes 91 ms. Try a lower cutoff.</p>;
  }
  return (
    <table aria-label="Services with response times in milliseconds">
      <thead>
        <tr><th>service</th><th>region</th><th>latency</th>{!result.projected && <th>status</th>}</tr>
      </thead>
      <tbody>
        {result.rows.map(row => (
          <tr key={row.service}>
            <td>{row.service}</td>
            <td>{row.region}</td>
            <td className="pipeline-time">
              <span>{row.latency}</span>
              <meter aria-hidden="true" min="0" max="100" value={row.latency} />
            </td>
            {!result.projected && <td>{row.status}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function summary(result: Result) {
  switch (result.kind) {
    case 'error': return 'Check the pipeline';
    case 'number': return 'Result';
    case 'groups': return Object.keys(result.groups).length + ' groups';
    case 'rows': return result.rows.length + ' of ' + services.length + ' services';
  }
}

export function PipelineDemo() {
  const [track, setTrack] = useState(0);
  const [query, setQuery] = useState(tracks[0].query);
  const [result, setResult] = useState<Result | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(watchHomepage, []);

  function changeTrack(index: number) {
    setTrack(index);
    setQuery(tracks[index].query);
    setResult(null);
  }

  function run() {
    const next = simulate(query);
    setResult(next);
    if (next.kind !== 'error') count('run');
  }

  return (
    <section id="try" className="pipeline" aria-labelledby="pipeline-title">
      <noscript>Enable JavaScript to run the examples or <a href="#video">watch the video below</a>.</noscript>
      <div className="cassette">
        <div className="cassette-label">
          <h2 id="pipeline-title">Side A · Try a pipeline</h2>
          <div className="cassette-reels" aria-hidden="true"><span /><span /></div>
        </div>
        <div className="pipeline-controls">
          <div className="pipeline-tracks" role="group" aria-label="Load an example">
            {tracks.map(({ label }, index) => (
              <button key={label} type="button" aria-pressed={index === track}
                onClick={() => changeTrack(index)}>
                <span aria-hidden="true">0{index + 1}</span> {label}
              </button>
            ))}
          </div>
          <p id="pipeline-hint">{tracks[track].hint}</p>
          <div className="pipeline-editor">
            <label htmlFor="pipeline-query" aria-hidden="true">❯</label>
            <textarea id="pipeline-query" ref={input} rows={3} value={query} maxLength={inputLimit}
              aria-label="Quirl data pipeline" aria-describedby="pipeline-hint"
              autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go"
              onChange={event => {
                setQuery(event.target.value);
                setResult(null);
                count('edit');
              }}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  run();
                }
              }} />
          </div>
          <div className="pipeline-actions">
            <button type="button" className="pipeline-run" onClick={run}>
              <Play size={15} fill="currentColor" aria-hidden="true" /> Run
              <CornerDownLeft size={15} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => { changeTrack(0); input.current?.focus(); }}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        </div>
        <div className="pipeline-screen" aria-live="polite" aria-atomic="true">
          <div className="pipeline-status">
            <span>{result ? summary(result) : 'Input · services.json'}</span>
            <span>Latency in ms</span>
          </div>
          <Results result={result ?? simulate(source)} />
        </div>
        <details>
          <summary><Braces size={16} aria-hidden="true" /> View sample JSON</summary>
          <pre>{JSON.stringify(services, null, 2)}</pre>
        </details>
      </div>
      <p className="pipeline-note">
        This browser simulation uses four sample services. Your edits stay here.
        It never opens a file or starts a shell. <a href="#video">Watch Quirl run in a terminal ↓</a>
      </p>
    </section>
  );
}
