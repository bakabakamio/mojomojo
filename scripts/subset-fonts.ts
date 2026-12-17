import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import consola from 'consola'
import subsetFont from 'subset-font'

const ROOT = process.cwd()
const CACHE_DIR = path.join(ROOT, '.cache/fonts')
const OUT_DIR = path.join(ROOT, 'public/fonts')
const SKIP_IF_MISSING = process.argv.includes('--skip-if-missing')

const ASCII_PRINTABLE = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')
const EXTRA_PUNCT = '，。、；：？！「」『』（）【】《》〈〉—…·｜～￥¥£€©®™°×÷±→←↑↓•'

function collectChars(dirs: string[], exts: Set<string>): string {
  const chars = new Set<string>([...ASCII_PRINTABLE, ...EXTRA_PUNCT])

  const walk = (target: string) => {
    if (!fs.existsSync(target)) {
      return
    }
    const stat = fs.statSync(target)
    if (stat.isFile()) {
      if (exts.has(path.extname(target).toLowerCase())) {
        const text = fs.readFileSync(target, 'utf-8')
        for (const ch of text) {
          chars.add(ch)
        }
      }
      return
    }
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'images') {
        continue
      }
      walk(path.join(target, entry.name))
    }
  }

  for (const d of dirs) {
    walk(path.join(ROOT, d))
  }
  return Array.from(chars).sort().join('')
}

async function main() {
  const jobs = [
    {
      name: 'yomogi-site.woff2',
      src: path.join(CACHE_DIR, 'Yomogi-Regular.ttf'),
      out: path.join(OUT_DIR, 'yomogi-site.woff2'),
      text: collectChars(
        ['src/pages', 'src/components', 'src/layouts', 'src/.config', 'src/i18n.ts'],
        new Set(['.astro', '.ts', '.js']),
      ),
    },
    {
      name: 'resource-han-rounded-regular.woff2',
      src: path.join(CACHE_DIR, 'ResourceHanRoundedCN-Regular.ttf'),
      out: path.join(OUT_DIR, 'resource-han-rounded-regular.woff2'),
      text: collectChars(
        ['src/content', 'src/pages', 'src/components', 'src/layouts', 'src/.config', 'src/i18n.ts'],
        new Set(['.md', '.mdx', '.astro', '.ts', '.js']),
      ),
    },
    {
      name: 'resource-han-rounded-medium.woff2',
      src: path.join(CACHE_DIR, 'ResourceHanRoundedCN-Medium.ttf'),
      out: path.join(OUT_DIR, 'resource-han-rounded-medium.woff2'),
      text: collectChars(
        ['src/content', 'src/pages', 'src/components', 'src/layouts', 'src/.config', 'src/i18n.ts'],
        new Set(['.md', '.mdx', '.astro', '.ts', '.js']),
      ),
    },
  ]

  const missing = jobs.filter(job => !fs.existsSync(job.src))
  if (missing.length > 0) {
    if (SKIP_IF_MISSING) {
      consola.info('Source fonts not cached locally; using committed public/fonts/*.woff2.')
      return
    }
    consola.error(`Missing source fonts in .cache/fonts/: ${missing.map(m => path.basename(m.src)).join(', ')}`)
    process.exit(1)
  }

  for (const job of jobs) {
    const srcBuf = fs.readFileSync(job.src)
    const outBuf = await subsetFont(srcBuf, job.text, { targetFormat: 'woff2' })
    fs.writeFileSync(job.out, outBuf)
    consola.success(`${job.name}: ${job.text.length} unique chars -> ${(outBuf.length / 1024).toFixed(1)} KB`)
  }
}

main().catch((err) => {
  consola.error(err)
  process.exit(1)
})
