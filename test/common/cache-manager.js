const { expect } = require('chai')
const { getFileHash, shouldLint, updateCacheEntry } = require('../../lib/cache/cache-manager')

describe('cache manager', () => {
  const file = 'Foo.sol'
  const code = 'contract foo {}'
  const rules = { 'contract-name-capwords': 'warn' }

  it('should re-lint when fix mode is enabled after a non-fix run', () => {
    const cache = {}
    updateCacheEntry(file, code, { rules }, cache)

    expect(shouldLint(file, code, { rules, fix: true }, cache)).to.equal(true)
  })

  it('should re-lint when fix mode is disabled after a fix run', () => {
    const cache = {}
    updateCacheEntry(file, code, { rules, fix: true }, cache)

    expect(shouldLint(file, code, { rules, fix: false }, cache)).to.equal(true)
  })

  it('should reuse the cache when fix mode stays enabled', () => {
    const cache = {}
    updateCacheEntry(file, code, { rules, fix: true }, cache)

    expect(shouldLint(file, code, { rules, fix: true }, cache)).to.equal(false)
  })

  it('should treat omitted and false fix options as the same mode', () => {
    const cache = {}
    updateCacheEntry(file, code, { rules }, cache)

    expect(shouldLint(file, code, { rules, fix: false }, cache)).to.equal(false)
  })

  it('should re-lint when max-warnings is enabled after an ordinary run', () => {
    const cache = {}
    updateCacheEntry(file, code, { rules }, cache)

    expect(shouldLint(file, code, { rules, enforceMaxWarnings: true }, cache)).to.equal(true)
  })

  it('should re-lint when max-warnings is disabled after a threshold-aware run', () => {
    const cache = {}
    updateCacheEntry(file, code, { rules, enforceMaxWarnings: true }, cache)

    expect(shouldLint(file, code, { rules, enforceMaxWarnings: false }, cache)).to.equal(true)
  })

  it('should reuse the cache when max-warnings remains enabled', () => {
    const cache = {}
    const config = { rules, enforceMaxWarnings: true }
    const cleanCode = 'contract Foo {}'

    updateCacheEntry(file, cleanCode, config, cache)

    expect(shouldLint(file, cleanCode, config, cache)).to.equal(false)
  })

  it('should reuse existing cache entries when max-warnings is not enabled', () => {
    const configHash = getFileHash(JSON.stringify({ rules, fix: false }))
    const cache = { [`${file}::${configHash}`]: getFileHash(code) }

    expect(shouldLint(file, code, { rules }, cache)).to.equal(false)
    expect(shouldLint(file, code, { rules, enforceMaxWarnings: false }, cache)).to.equal(false)
  })

  it('should not reuse legacy rules-only cache entries for a fix run', () => {
    const cache = { [`${file}::${getFileHash(JSON.stringify(rules))}`]: getFileHash(code) }

    expect(shouldLint(file, code, { rules, fix: true }, cache)).to.equal(true)
  })
})
