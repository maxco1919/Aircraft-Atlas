import { spawn } from 'node:child_process'

const port = process.env.PORT || '3000'
const viteBin = 'node_modules/vite/bin/vite.js'

const child = spawn(process.execPath, [viteBin, '--host', '0.0.0.0', '--port', port], {
  stdio: 'inherit',
})

child.on('exit', (code) => process.exit(code ?? 0))
