import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { expect, it } from 'vitest'

it('A01 production dependency boundaries, including lazy imports', () => {
  const paths = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((p) =>
    /\.tsx?$/.test(p),
  )
  expect(paths).toContain('protocol.ts')
  const violations: string[] = []
  for (const path of paths) {
    const file = ts.createSourceFile(
      path,
      readFileSync(join('src', path), 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    )
    const client = path.startsWith('client')
    const check = (expr: ts.Expression) => {
      if (!ts.isStringLiteral(expr)) {
        violations.push(path + ' nonliteral import')
        return
      }
      const dep = expr.text
      if (
        path === 'protocol.ts' ||
        (client &&
          (/^node:/.test(dep) ||
            /^\.\.\/(?!protocol\.ts$)/.test(dep) ||
            (!dep.startsWith('.') &&
              !/^(react(-dom)?$|@deepseek-ai\/(cordis|dsh-client-))/.test(dep)))) ||
        (!client && /^(\.\/client\/|react)/.test(dep))
      )
        violations.push(path + ' → ' + dep)
    }
    function visit(node: ts.Node) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
        if (node.moduleSpecifier) check(node.moduleSpecifier)
      }
      if (
        ts.isCallExpression(node) &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          node.expression.getText(file) === 'require')
      )
        check(node.arguments[0]!)
      if (
        path === 'protocol.ts' &&
        ts.isIdentifier(node) &&
        ['document', 'window', 'navigator', 'process'].includes(node.text)
      ) {
        violations.push(node.text)
      }
      ts.forEachChild(node, visit)
    }
    visit(file)
  }
  expect(violations).toEqual([])
})

it('R01 shipped package exports resolve', async () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
  for (const path of [
    manifest.main,
    manifest.types,
    manifest.exports['./client'],
    manifest.dsh.bundle.patch,
    'headless-aside.yml',
  ]) {
    expect(existsSync(path), path).toBe(true)
  }
  expect((await import('dsh-aside')).name).toBe('dsh-aside')
})
