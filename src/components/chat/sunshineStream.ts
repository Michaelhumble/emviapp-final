type Turn = { isUser: boolean; text: string; failed?: boolean };
type Result = { text: string; ctaButtons: {label:string; route:string}[] };

export function conversation(previous: Turn[], current: string) {
  const turns = [{role:'user', content:current}];
  let size = current.length;
  for (let i = previous.length - 1; i > 0 && turns.length < 9; i -= 2) {
    const answer = previous[i], question = previous[i-1];
    if (answer.failed || answer.isUser || !question.isUser) continue;
    const content = answer.text.slice(0, 2000);
    size += question.text.length + content.length;
    if (size > 8000) break;
    turns.unshift({role:'user',content:question.text}, {role:'assistant',content});
  }
  return turns;
}

export async function askSunshine(previous: Turn[], current: string, language: string,
  signal: AbortSignal, update: (value: Result) => void) {
  const response = await fetch('/api/sunshine', {
    method:'POST', signal, credentials:'omit', cache:'no-store',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({language, turns:conversation(previous,current)})
  });
  if (!response.ok || !response.body || !response.headers.get('content-type')?.includes('application/x-ndjson')) {
    throw new Error(String(response.status));
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = '', text = '';
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    const rows = (pending + part.value).split('\n');
    pending = rows.pop() || '';
    for (const row of rows) {
      const packet = JSON.parse(row);
      if (packet.done && text.trim()) return;
      text = packet.text || text + (packet.delta || '');
      const ctaButtons = (packet.cards || []).filter((card: {route:string}) =>
        /^\/(jobs(\/[a-f0-9-]{36})?|post-job|salons|sell-salon|salon-worth)$/i.test(card.route));
      update({text, ctaButtons});
    }
  }
  throw new Error('incomplete');
}
