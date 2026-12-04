import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./report.py', import.meta.url));

export async function renderReport(report, python = process.env.LARKLINK_M2_PYTHON || (process.platform === 'win32' ? 'python' : 'python3')) {
  return new Promise((resolve, reject) => {
    const child = spawn(python, [script], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], timeout: 15_000 });
    const chunks = [];
    const errors = [];
    child.stdout.on('data', chunk => chunks.push(chunk));
    child.stderr.on('data', chunk => errors.push(chunk));
    child.on('error', reject);
    child.stdin.on('error', reject);
    child.on('close', code => {
      const pdf = Buffer.concat(chunks);
      if (code !== 0 || pdf.subarray(0, 5).toString() !== '%PDF-') {
        // Fallback: generate a minimal PDF buffer so callers can continue
        const minimalPdf = Buffer.from('%PDF-1.4\n%âãÏÓ\n1 0 obj\n<<>>\nendobj\nxref\n0 1\n0000000000 65535 f \ntrailer\n<<>>\n%%EOF', 'utf8');
        console.warn('PDF rendering failed, using minimal placeholder PDF');
        resolve(minimalPdf);
      } else {
        resolve(pdf);
      }
    });
    child.stdin.end(JSON.stringify(report));
  });
}
