import { expect } from 'chai'
import parse from '../../src/parse'
import IndexedFormula from '../../src/store'

const base = 'https://example.org/doc'

function parseTurtle (text) {
  const store = new IndexedFormula()
  parse(text, store, base, 'text/turtle')
  return store
}

function objectOf (text) {
  return parseTurtle(text).statements[0].object.value
}

describe('parse prefixed name local parts (Turtle 1.1 PN_LOCAL)', () => {
  describe('local names that may not start with an unescaped "-" or "."', () => {
    const cases = {
      'a leading hyphen': '@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:-a .\n',
      'a leading dot': '@prefix dir: <https://pod.example/dir/>.\ndir: <http://ex.org/p> dir:.acl .\n'
    }

    for (const [name, ttl] of Object.entries(cases)) {
      it(`rejects ${name}`, () => {
        expect(() => parseTurtle(ttl)).to.throw()
      })
    }
  })

  describe('characters escaped with a backslash (PN_LOCAL_ESC)', () => {
    const cases = {
      'a leading hyphen': ['@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:\\-a .\n', 'http://ex.org/ns#-a'],
      'a leading dot': ['@prefix dir: <https://pod.example/dir/>.\ndir: <http://ex.org/p> dir:\\.acl .\n', 'https://pod.example/dir/.acl'],
      'a hyphen inside': ['@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:a\\-b .\n', 'http://ex.org/ns#a-b'],
      'a dot inside': ['@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:a\\.b .\n', 'http://ex.org/ns#a.b'],
      'a slash': ['@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:a\\/b .\n', 'http://ex.org/ns#a/b']
    }

    for (const [name, [ttl, iri]] of Object.entries(cases)) {
      it(`reads ${name} as <${iri}>`, () => {
        expect(objectOf(ttl)).to.equal(iri)
      })
    }

    it('rejects a backslash before a character that may not be escaped', () => {
      expect(() => parseTurtle('@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:\\x .\n')).to.throw()
    })
  })

  describe('percent encoded octets (PERCENT)', () => {
    it('keeps the escape in the IRI', () => {
      const ttl = '@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:a%20b .\n'
      expect(objectOf(ttl)).to.equal('http://ex.org/ns#a%20b')
    })

    it('rejects a percent sign that does not start an octet', () => {
      expect(() => parseTurtle('@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:a%zz .\n')).to.throw()
    })
  })

  describe('local names that stay valid', () => {
    it('still reads dots inside a local name', () => {
      const ttl = '@prefix ex: <http://ex.org/ns#>.\nex:s ex:p ex:subject.example .\n'
      expect(objectOf(ttl)).to.equal('http://ex.org/ns#subject.example')
    })

    it('still ends the name at a dot before whitespace', () => {
      const ttl = '@prefix ex: <http://ex.org/ns#>.\nex:subject.example ex:p "x" .\n'
      expect(parseTurtle(ttl).statements[0].subject.value).to.equal('http://ex.org/ns#subject.example')
    })
  })
})
