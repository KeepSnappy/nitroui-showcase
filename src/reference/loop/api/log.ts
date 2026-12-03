export interface RequestLogEntry {
  seq: number;
  method: string;
  path: string;
  cursor: string | null;
  ms: number;
  status: number;
}

const FLUSH_AFTER_IDLE_MS = 2000;

let buffer: string[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

const write = (line: string) => console.log(line);

export const flushRequestLog = () => {
  if (flushTimer !== null) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  const lines = buffer;
  buffer = [];
  for (const line of lines) {
    write(line);
  }
};

// Lines are buffered and written once the network has been idle for a while, so the native log
// calls land after the step's work rather than inside it.
export const logRequest = (entry: RequestLogEntry) => {
  buffer.push(`REF req ${JSON.stringify(entry)}`);
  if (flushTimer !== null) {
    clearTimeout(flushTimer);
  }
  flushTimer = setTimeout(flushRequestLog, FLUSH_AFTER_IDLE_MS);
};

export const logLoop = (message: string) => write(`REF loop ${message}`);
