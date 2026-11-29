#!/usr/bin/env node
// Painel de testes — Tempo de Colheita. Uso: node painel.js  (ou iniciar_painel.bat) → abre http://127.0.0.1:4173. Sem dependências; só escuta neste computador.
// O navegador escolhe as pastas (seletor nativo) e envia os arquivos; aqui eles são gravados numa pasta TEMPORÁRIA, os testes rodam lá e a pasta é apagada.
// Suas pastas nunca são tocadas por este servidor.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { spawn, exec } = require('child_process');
const PORT = +process.env.PORT || 4173, HOST = '127.0.0.1', seguro = n => typeof n === 'string' && n && n === path.basename(n) && !n.includes('\0');
const corpo = q => new Promise((ok, no) => { let b = '', n = 0; q.on('data', d => { n += d.length; if (n > 128e6) { no(new Error('Pasta grande demais.')); q.destroy(); } else b += d; }); q.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch { ok({}); } }); });

function analisa(out) {
  const L = out.split(/\r?\n/), resumo = (L.filter(l => l.startsWith('== ')).pop() || '').replace(/^== | ==$/g, '');
  const certos = L.filter(l => /^\s*✓/.test(l)).length, erros = L.filter(l => /^\s*✗/.test(l)).length;
  const falhas = L.filter(l => /FALHOU|^\s*✗|ERRO|Error|timeout|Cannot find/i.test(l)).slice(0, 15).map(l => l.trim().slice(0, 220));
  const reprovado = /\b[1-9]\d*\s+(falhas?|erradas?)\b/i.test(resumo) || /^\s*FALHOU:/m.test(out) || /^\s*✗/m.test(out); // o teste pode relatar falhas e mesmo assim sair com código 0
  return { reprovado, resumo: resumo || (certos + erros ? `${certos} conferências certas, ${erros} falhas` : falhas[0] || L.filter(Boolean).pop() || '(sem saída)'), falhas, cauda: L.slice(-100).join('\n') };
}
function roda(cwd, arq, env, filho) {
  return new Promise(fim => {
    const t = Date.now(); let out = '';
    const p = spawn(process.execPath, [arq], { cwd, env: { ...process.env, ...env } }); filho.p = p;
    const add = d => { out += d; if (out.length > 2e6) out = out.slice(-1e6); };
    p.stdout.on('data', add); p.stderr.on('data', add);
    const k = setTimeout(() => { out += '\ntimeout (5 min)'; p.kill(); }, 300000);
    p.on('close', code => { clearTimeout(k); fim({ code, out, ms: Date.now() - t }); });
    p.on('error', e => { clearTimeout(k); fim({ code: -1, out: String(e), ms: Date.now() - t }); });
  });
}
async function rodar(q, r) {
  let tmp, cancelado = false; const filho = {}, env = o => r.write(JSON.stringify(o) + '\n');
  r.on('close', () => { cancelado = true; filho.p && filho.p.kill(); });
  r.writeHead(200, { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store' });
  try {
    const b = await corpo(q), fila = (b.fila || []).filter(t => seguro(t.arq));
    if (!fila.length) throw new Error('Nenhum teste para rodar.');
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tc-teste-'));
    for (const f of [...(b.projeto || []), ...(b.testes || [])]) if (seguro(f.nome)) fs.writeFileSync(path.join(tmp, f.nome), f.texto);
    env({ tipo: 'inicio', total: fila.length, node: process.version, so: `${os.type()} ${os.release()} (${process.platform}/${process.arch})` });
    for (const t of fila) {
      if (cancelado) break;
      if (!fs.existsSync(path.join(tmp, t.arq))) { env({ tipo: 'teste', ...t, ok: false, ms: 0, resumo: 'arquivo do teste não chegou ao servidor', falhas: [], cauda: '' }); continue; }
      const x = await roda(tmp, t.arq, t.modo === 'regras' ? { REGRAS: 'regras_firebase.json' } : {}, filho);
      const an = analisa(x.out);
      env({ tipo: 'teste', arq: t.arq, modo: t.modo, desc: t.desc, ok: x.code === 0 && !an.reprovado, soSaida: x.code === 0 && an.reprovado, ms: x.ms, ...an });
    }
    env({ tipo: 'fim', cancelado });
  } catch (e) { env({ tipo: 'erro', msg: e.message }); }
  finally { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); r.end(); }
}
http.createServer((q, r) => {
  const host = (q.headers.host || '').split(':')[0], origem = q.headers.origin;
  if (!['127.0.0.1', 'localhost'].includes(host) || (origem && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origem))) { r.writeHead(403); return r.end('proibido'); }
  const u = new URL(q.url, 'http://x');
  if (q.method === 'GET' && u.pathname === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(fs.readFileSync(path.join(__dirname, 'painel.html'))); }
  if (q.method === 'POST' && u.pathname === '/api/rodar') return rodar(q, r);
  r.writeHead(404); r.end();
}).listen(PORT, HOST, () => {
  const url = `http://${HOST}:${PORT}`; console.log(`Painel de testes em ${url}  (Ctrl+C para fechar)`);
  if (!process.argv.includes('--sem-abrir')) exec(`${process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open'} ${url}`, () => {});
}).on('error', e => console.log(e.code === 'EADDRINUSE' ? `A porta ${PORT} está ocupada. Use: PORT=4180 node painel.js` : e.message));
