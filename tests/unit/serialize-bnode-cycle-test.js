/* eslint-env mocha */
import { expect } from 'chai'
import parse from '../../src/parse'
import serialize from '../../src/serialize'
import DataFactory from '../../src/factories/rdflib-data-factory'
import IndexedFormula from '../../src/store'

const base = 'https://example.org/doc'
const p = DataFactory.namedNode('http://ex.org/p')

function roundTrip (store, contentType) {
  const text = serialize(null, store, base, contentType)
  const result = new IndexedFormula()
  return new Promise((resolve, reject) => {
    parse(text, result, base, contentType, err => err ? reject(err) : resolve(result))
  })
}

// Blank node labels change on a round trip, so compare the shape only
const shape = store => store.statements
  .map(st => [st.subject, st.predicate, st.object]
    .map(t => t.termType === 'BlankNode' ? '_' : t.toNT()).join(' '))
  .sort()

describe('serialize blank node cycles (issue #881)', () => {
  const cases = {
    'a self loop with a literal': (g, [a]) => {
      g.add(a, p, a)
      g.add(a, p, DataFactory.literal('x'))
    },
    'a two node cycle': (g, [a, b]) => {
      g.add(a, p, b)
      g.add(b, p, a)
    },
    'a cycle with a tail': (g, [a, b, c]) => {
      g.add(c, p, DataFactory.literal('tail'))
      g.add(a, p, b)
      g.add(b, p, a)
      g.add(b, p, c)
    }
  }

  for (const contentType of ['text/turtle', 'text/n3', 'application/rdf+xml', 'application/ld+json']) {
    for (const [name, build] of Object.entries(cases)) {
      it(`keeps ${name} in ${contentType}`, async () => {
        const store = new IndexedFormula()
        build(store, [DataFactory.blankNode(), DataFactory.blankNode(), DataFactory.blankNode()])
        const result = await roundTrip(store, contentType)
        expect(shape(result)).to.deep.equal(shape(store))
        const edges = result.statements.filter(st => st.object.termType === 'BlankNode')
        if (name === 'a self loop with a literal') {
          expect(edges[0].subject.equals(edges[0].object)).to.equal(true)
        } else {
          expect(edges.some(st => !st.subject.equals(st.object) &&
            result.holds(st.object, p, st.subject))).to.equal(true)
        }
      })
    }
  }
})

describe('serialize local names starting with "-" or "." (issue #881)', () => {
  for (const iri of ['http://ex.org/ns#-a', 'https://pod.example/dir/.acl']) {
    it(`does not abbreviate <${iri}> to an invalid prefixed name`, async () => {
      const store = new IndexedFormula()
      store.add(DataFactory.namedNode('http://ex.org/s'), p, DataFactory.namedNode(iri))
      const text = serialize(null, store, base, 'text/turtle')
      expect(text).to.not.match(/:[-.]/)
      expect(shape(await roundTrip(store, 'text/turtle'))).to.deep.equal(shape(store))
    })
  }
})
