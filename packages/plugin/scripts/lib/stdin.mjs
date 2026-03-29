/**
 * Reads JSON from stdin for Claude Code hook scripts.
 * Returns parsed object or null on error/timeout.
 */
export async function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    const timeout = setTimeout(() => {
      resolve(null);
    }, 5000);

    process.stdin.setEncoding('utf-8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => {
      clearTimeout(timeout);
      if (!data.trim()) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve(null);
      }
    });
    process.stdin.on('error', () => {
      clearTimeout(timeout);
      resolve(null);
    });
  });
}
