import { relay } from '@/counters/relay';

// Next.js reserves directories starting with an underscore. %5F exposes /_events.
export function POST(request: Request) {
  return relay(request);
}
