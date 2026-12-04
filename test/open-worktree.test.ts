import test from 'node:test'
import assert from 'node:assert/strict'
import { buildOpenSpec, isOpenTarget } from '../src/runtime/open.js'

test('isOpenTarget accepts only explorer, terminal and editor', () => {
  assert.equal(isOpenTarget('explorer'), true)
  assert.equal(isOpenTarget('terminal'), true)
  assert.equal(isOpenTarget('editor'), true)
  assert.equal(isOpenTarget('shell'), false)
  assert.equal(isOpenTarget(''), false)
})

test('buildOpenSpec builds platform-specific commands for Windows, macOS and Linux', () => {
  assert.deepEqual(buildOpenSpec('C:/wt/a', 'explorer', 'win32'), { command: 'explorer.exe', args: ['C:/wt/a'] })
  assert.deepEqual(buildOpenSpec('/wt/a', 'explorer', 'darwin'), { command: 'open', args: ['/wt/a'] })
  assert.deepEqual(buildOpenSpec('/wt/a', 'explorer', 'linux'), { command: 'xdg-open', args: ['/wt/a'] })

  assert.equal(buildOpenSpec('C:/wt/a', 'terminal', 'win32').command, 'cmd.exe')
  assert.deepEqual(buildOpenSpec('/wt/a', 'terminal', 'darwin'), { command: 'open', args: ['-a', 'Terminal', '/wt/a'] })
  assert.deepEqual(buildOpenSpec('/wt/a', 'terminal', 'linux'), { command: 'x-terminal-emulator', args: ['--working-directory', '/wt/a'] })

  assert.deepEqual(buildOpenSpec('C:/wt/a', 'editor', 'win32', 'cursor'), { command: 'cursor', args: ['C:/wt/a'], shell: true })
  assert.deepEqual(buildOpenSpec('/wt/a', 'editor', 'darwin'), { command: 'code', args: ['/wt/a'], shell: false })
})
