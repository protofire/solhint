const assert = require('assert')
const linter = require('../../../lib/index')
const contractWith = require('../../common/contract-builder').contractWith
const CONTRACTS = require('../../../lib/fixtureCases/security/contracts-with-free-functions')

describe('Linter - func-visibility with free functions', () => {
  it('should return two warnings and skip free functions', () => {
    const code = CONTRACTS.CONTRACTS_FREE_FUNCTIONS_ERRORS_2
    const report = linter.processStr(code, {
      rules: { 'func-visibility': ['warn', { ignoreConstructors: true }] },
    })

    assert.equal(report.warningCount, 2)
    assert.ok(report.reports[0].message.includes('visibility'))
    assert.ok(report.reports[1].message.includes('visibility'))
  })

  it('should return one warning and skip free functions', () => {
    const code = CONTRACTS.CONTRACT_FREE_FUNCTIONS_ERRORS_1
    const report = linter.processStr(code, {
      rules: { 'func-visibility': ['warn', { ignoreConstructors: true }] },
    })

    assert.equal(report.warningCount, 1)
    assert.ok(report.reports[0].message.includes('visibility'))
  })

  it('should not return any warning for a free function only', () => {
    const code = CONTRACTS.NOCONTRACT_FREE_FUNCTION_ERRORS_0
    const report = linter.processStr(code, {
      rules: { 'func-visibility': ['warn', { ignoreConstructors: true }] },
    })

    assert.equal(report.warningCount, 0)
  })

  it('should not return any warning for a correct contract with a free function', () => {
    const code = CONTRACTS.CONTRACT_FREE_FUNCTIONS_ERRORS_0
    const report = linter.processStr(code, {
      rules: { 'func-visibility': ['warn', { ignoreConstructors: true }] },
    })

    assert.equal(report.warningCount, 0)
  })
})

describe('Linter - func-visibility', () => {
  it('should return required visibility error', () => {
    require('../../../lib/fixtureCases/security/functions-without-visibility').forEach((func) => {
      const code = contractWith(func)

      const report = linter.processStr(code, {
        rules: { 'func-visibility': 'warn' },
      })

      assert.equal(report.warningCount, 1)
      assert.ok(report.reports[0].message.includes('visibility'))
    })
  })

  it('should not return required visibility error', () => {
    require('../../../lib/fixtureCases/security/functions-with-visibility').forEach((func) => {
      const code = contractWith(func)

      const report = linter.processStr(code, {
        rules: { 'func-visibility': 'warn' },
      })

      assert.equal(report.warningCount, 0)
    })
  })

  describe("when 'ignoreConstructors' is enabled", () => {
    it('should ignore constructors without visibility', () => {
      const code = contractWith('constructor () {}')

      const report = linter.processStr(code, {
        rules: {
          'func-visibility': ['warn', { ignoreConstructors: true }],
        },
      })

      assert.equal(report.warningCount, 0)
    })

    it('should still report functions without visibility', () => {
      const code = contractWith('function foo() {}')

      const report = linter.processStr(code, {
        rules: {
          'func-visibility': ['warn', { ignoreConstructors: true }],
        },
      })

      assert.equal(report.warningCount, 1)
    })
  })
  describe('with solhint:recommended', () => {
    // The recommended ruleset requires Solidity ^0.8.24, where
    // constructors cannot have a visibility specifier.
    it('should not report constructors without visibility', () => {
      const code = [
        'pragma solidity ^0.8.24;',
        '',
        'contract Demo {',
        '    address public owner;',
        '',
        '    constructor(address _owner) {',
        '        owner = _owner;',
        '    }',
        '',
      ].join('\n')

      const report = linter.processStr(code, { extends: 'solhint:recommended' })
      const funcVisibilityReports = report.reports.filter((r) => r.ruleId === 'func-visibility')

      assert.equal(funcVisibilityReports.length, 0)
    })

    it('should still report functions without visibility', () => {
      const code = contractWith('function foo() {}')

      const report = linter.processStr(code, { extends: 'solhint:recommended' })
      const funcVisibilityReports = report.reports.filter((r) => r.ruleId === 'func-visibility')

      assert.equal(funcVisibilityReports.length, 1)
    })
  })
})
