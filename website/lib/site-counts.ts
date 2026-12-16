type Action = 'view' | 'edit' | 'run' | 'install' | 'docs' | 'github' | 'video';
const sent = new Set<Action>();

export function count(action: Action) {
  if (
    !['https://www.quirl.dev', 'https://quirl.dev'].includes(location.origin) ||
    navigator.webdriver ||
    navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl ||
    document.visibilityState !== 'visible' ||
    sent.has(action)
  ) return;
  sent.add(action);
  void fetch('/_events/' + action, {
    method: 'POST',
    headers: { 'X-Site-Event': '1' },
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    keepalive: true,
  }).catch(() => undefined);
}

export function watchHomepage() {
  const view = () => count('view');
  function visit(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (link.origin === location.origin) {
      if (link.pathname === '/docs/getting-started/installation') count('install');
      else if (link.pathname === '/docs' || link.pathname.startsWith('/docs/')) count('docs');
    } else if (link.origin === 'https://github.com' && /^\/niklas-heer\/quirl(?:\/|$)/.test(link.pathname)) {
      count('github');
    }
  }
  view();
  document.addEventListener('visibilitychange', view);
  document.addEventListener('click', visit, true);
  return () => {
    document.removeEventListener('visibilitychange', view);
    document.removeEventListener('click', visit, true);
  };
}
