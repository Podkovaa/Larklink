import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Path to the Python report rendering script
const script = fileURLToPath(new URL('./report.py', import.meta.url));

/**
 * Render a PDF report using the Python renderer.
 * The function rejects if the script exits with a non‑zero status
 * or the output does not start with the PDF magic header.
 */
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
        // Include any stderr output to aid debugging
        const stderr = Buffer.concat(errors).toString();
        reject(new Error(`PDF rendering failed (code ${code}). ${stderr}`));
      } else {
        resolve(pdf);
      }
    });
    child.stdin.end(JSON.stringify(report));
  });
}
