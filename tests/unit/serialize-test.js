import {expect} from 'chai'
import {graph, Literal, serialize, st, sym, lit} from '../../src/index'
import parse from '../../src/parse'

describe('serialize text/turtle', () => {
    describe('doubles', () => {
        it('literal from double value is taken as-is', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                Literal.fromNumber(0.123),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.

<https://subject.example> <https://predicate.example> 0.123 .

`)
        })

        it('literal from number ending with .0 serializes to integer', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                Literal.fromNumber(123.0),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.

<https://subject.example> <https://predicate.example> 123 .

`)
        })

        it('writes "0.123" typed as xsd:double verbosely: no exponent, so no Turtle DOUBLE', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit("0.123", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.
@prefix xsd: <http://www.w3.org/2001/XMLSchema#>.

<https://subject.example> <https://predicate.example> "0.123"^^xsd:double.

`)
        })

        it('writes "123" typed as xsd:double verbosely: an integer is no Turtle DOUBLE', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit("123", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.
@prefix xsd: <http://www.w3.org/2001/XMLSchema#>.

<https://subject.example> <https://predicate.example> "123"^^xsd:double.

`)
        })

        it('"e" notation is serialized as-is', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit("0.123e2", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.

<https://subject.example> <https://predicate.example> 0.123e2 .

`)
        })

        it('"e" notation with negative exponent is serialized as-is', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit("0.123e-2", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.

<https://subject.example> <https://predicate.example> 0.123e-2 .

`)
        })

        it('capital "E" is serialized as-is', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit("0.123E2", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.

<https://subject.example> <https://predicate.example> 0.123E2 .

`)
        })

        it('strings without dot but e notation are serialized as-is', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit("123e2", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.

<https://subject.example> <https://predicate.example> 123e2 .

`)
        })

        it('strings without dot but e notation with negative exponent are serialized as-is', () => {
            const doc = sym("https://example.net/doc")
            const statement = st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit("123e-2", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
                doc
            )
            const kb = graph()
            kb.add(statement)
            const result = serialize(doc, kb, null, 'text/turtle')
            expect(result).to.equal(`@prefix : </doc#>.

<https://subject.example> <https://predicate.example> 123e-2 .

`)
        })



      it('use setPrefix to define a namespace prefix', () => {
        const doc = sym("https://example.net/doc")
        const statement = st(
          sym('https://example.com/subject'),
          sym('http://schema.org/predicate'),
          lit("123e-2", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
          doc
        )
        const kb = graph()
        kb.setPrefixForURI("example", "https://example.com/")
        kb.add(statement)
        const result = serialize(doc, kb, null, 'text/turtle')
        expect(result).to.equal(`@prefix : </doc#>.
@prefix schema: <http://schema.org/>.
@prefix example: <https://example.com/>.

example:subject schema:predicate 123e-2 .

`)
      })


      it('use setPrefix to override a graph prefix', () => {
        const doc = sym("https://example.net/doc")
        const statement = st(
          sym('https://example.com/subject'),
          sym('http://schema.org/predicate'),
          lit("123e-2", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
          doc
        )
        const kb = graph()
        kb.setPrefixForURI("example", "https://example.com/")

        kb.setPrefixForURI("example2", "https://example.com/")
        kb.add(statement)
        const result = serialize(doc, kb, null, 'text/turtle')
        expect(result).to.equal(`@prefix : </doc#>.
@prefix schema: <http://schema.org/>.
@prefix example2: <https://example.com/>.

example2:subject schema:predicate 123e-2 .

`)
      })

      it('use setPrefix to override a default prefix', () => {
        const doc = sym("https://example.net/doc")
        const statement = st(
          sym('https://example.com/subject'),
          sym('http://schema.org/predicate'),
          lit("123e-2", undefined, sym("http://www.w3.org/2001/XMLSchema#double")),
          doc
        )
        const kb = graph()
        kb.setPrefixForURI("example", "https://example.com/")
        kb.setPrefixForURI("schema2", "http://schema.org/")
        kb.add(statement)

        const result = kb.serialize(null, 'text/turtle', null)

        //const result = serialize(doc, kb, null, 'text/turtle')
        expect(result).to.equal(`@prefix schema2: <http://schema.org/>.
@prefix example: <https://example.com/>.

example:subject schema2:predicate 123e-2 .

`)
      })


    })

    describe('native tokens and verbose literals', () => {
        const ttlOf = (lexical, datatype) => {
            const doc = sym("https://example.net/doc")
            const kb = graph()
            kb.add(st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit(lexical, undefined, sym(`http://www.w3.org/2001/XMLSchema#${datatype}`)),
                doc
            ))
            return serialize(doc, kb, null, 'text/turtle')
        }
        const native = (token) => `@prefix : </doc#>.

<https://subject.example> <https://predicate.example> ${token} .

`
        const nativeWord = (token) => `@prefix : </doc#>.

<https://subject.example> <https://predicate.example> ${token}.

`
        const verbose = (token) => `@prefix : </doc#>.
@prefix xsd: <http://www.w3.org/2001/XMLSchema#>.

<https://subject.example> <https://predicate.example> ${token}.

`

        it('booleans: true and false are Turtle tokens, 1 and 0 are quoted', () => {
            expect(ttlOf('true', 'boolean')).to.equal(nativeWord('true'))
            expect(ttlOf('false', 'boolean')).to.equal(nativeWord('false'))
            // 1 and 0 are xsd:boolean lexical forms, not Turtle boolean tokens
            for (const lexical of ['1', '0', 'yes', 'TRUE', '2', '', '01'])
                expect(ttlOf(lexical, 'boolean')).to.equal(verbose(`"${lexical}"^^xsd:boolean`))
        })

        it('integers: a Turtle INTEGER token is written as it is, anything else verbosely', () => {
            for (const token of ['42', '-7', '+3', '007', '9007199254740993'])
                expect(ttlOf(token, 'integer')).to.equal(native(token))
            for (const lexical of ['abc', '1.5', '', '0x10'])
                expect(ttlOf(lexical, 'integer')).to.equal(verbose(`"${lexical}"^^xsd:integer`))
        })

        it('decimals: a Turtle DECIMAL token is written as it is, anything else verbosely', () => {
            // 5, 2. and +5 are decimals in value, not Turtle DECIMAL tokens
            for (const token of ['3.14', '-0.5', '.5', '+.5', '1.0', '+5.0'])
                expect(ttlOf(token, 'decimal')).to.equal(native(token))
            for (const lexical of ['5', '2.', '+5', '1.2.3', 'abc', '.', '1e5'])
                expect(ttlOf(lexical, 'decimal')).to.equal(verbose(`"${lexical}"^^xsd:decimal`))
        })

        it('doubles: a Turtle DOUBLE token (with an exponent) is written as it is, anything else verbosely', () => {
            for (const token of ['1.0e10', '1E5', '-3.14e-2', '.5e1', '1.e5', '0.123e2'])
                expect(ttlOf(token, 'double')).to.equal(native(token))
            for (const lexical of ['1', '1.5', '0.123', '123', 'NaN', 'INF', '-INF', 'abc', '1.2.3'])
                expect(ttlOf(lexical, 'double')).to.equal(verbose(`"${lexical}"^^xsd:double`))
        })
    })

    describe('literals keep their lexical form through serialize and parse', () => {
        const XSD = 'http://www.w3.org/2001/XMLSchema#'
        const roundTrip = (lexical, datatype) => {
            const doc = sym("https://example.net/doc")
            const kb = graph()
            kb.add(st(
                sym('https://subject.example'),
                sym('https://predicate.example'),
                lit(lexical, undefined, sym(XSD + datatype)),
                doc
            ))
            const ttl = serialize(doc, kb, null, 'text/turtle')
            const back = graph()
            let failure
            parse(ttl, back, doc.uri, 'text/turtle', (err) => { failure = err })
            if (failure) throw failure
            const term = back.statements[0].object
            return `${term.value}^^${term.datatype.value}`
        }
        const cases = [
            ['boolean', ['true', 'false', '1', '0', 'yes', 'TRUE', '']],
            ['integer', ['42', '-7', '+3', '007', '9007199254740993', 'abc', '1.5', '', '0x10']],
            ['decimal', ['3.14', '-0.5', '.5', '+.5', '1.0', '+5.0', '5', '2.', '+5', '1.2.3', 'abc', '.', '1e5']],
            ['double', ['1.0e10', '1E5', '-3.14e-2', '.5e1', '1.e5', '0.123e2', '1', '1.5', '0.123', '123', 'NaN', 'INF', '-INF', 'abc', '1.2.3']],
        ]
        for (const [datatype, lexicalForms] of cases) {
            for (const lexical of lexicalForms) {
                it(`keeps "${lexical}"^^xsd:${datatype}`, () => {
                    expect(roundTrip(lexical, datatype)).to.equal(`${lexical}^^${XSD}${datatype}`)
                })
            }
        }
    })

  describe('namespaces', () => {
    it('producing [prefix][colon] [dot]', () => {
      // when a symbol has a trailing slash, the automatic prefix production results in a prefixed symbol with no local name
      // if that symbol is the statement's object, it results in a colon immediately followed by a dot
      // some platforms choke if there's no whitespace between the colon and the dot - make sure there is.
      const doc = sym("https://example.net/doc")
      const statement = st(
        sym('https://example.com/subject'),
        sym('http://schema.org/predicate'),
        sym('https://example.com/object/'),
        doc
      )
      const kb = graph()
      kb.setPrefixForURI("example", "https://example.com/")
      kb.setPrefixForURI("schema2", "http://schema.org/")
      kb.add(statement)

      const result = serialize(doc, kb, null, 'text/turtle')

      //const result = serialize(doc, kb, null, 'text/turtle')
      expect(result).to.equal(`@prefix : </doc#>.
@prefix schema: <http://schema.org/>.
@prefix example: <https://example.com/>.
@prefix obj: <https://example.com/object/>.

example:subject schema:predicate obj: .

`)
    })
  })

  describe('target', () => {
    // https://github.com/linkeddata/rdflib.js/issues/450
    it('serializes all statements when target is undefined and a base is given', () => {
      const statement = st(
        sym('https://subject.example'),
        sym('https://predicate.example'),
        lit('value'),
        sym('https://example.net/doc')
      )
      const kb = graph()
      kb.add(statement)

      const result = serialize(undefined, kb, 'https://example.net/doc', 'text/turtle')

      expect(result).to.equal(`@prefix : </doc#>.

<https://subject.example> <https://predicate.example> "value".

`)
    })
  })
})

describe('parse --> serialize', () => {
  describe('example 0', () => {
    const ttl0 = `@prefix : <#>.
@prefix xsd: <http://www.w3.org/2001/XMLSchema#>.
@prefix vocab: <http://example.com/foo/vocab#>.

vocab:building0 vocab:bar 123, 78768; vocab:connectsTo vocab:building4 .

vocab:building1 vocab:created "2012-03-12"^^xsd:date; vocab:length 145000.0e0 .

`

    const jsonld0 = `{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "vocab": "http://example.com/foo/vocab#"
  },
  "@graph": [
    {
      "@id": "vocab:building0",
      "vocab:bar": [
        123,
        78768
      ],
      "vocab:connectsTo": {
        "@id": "vocab:building4"
      }
    },
    {
      "@id": "vocab:building1",
      "vocab:created": {
        "@value": "2012-03-12",
        "@type": "xsd:date"
      },
      "vocab:length": {
        "@value": "145000.0e0",
        "@type": "http://www.w3.org/2001/XMLSchema#double"
      }
    }
  ]
}`

    describe('source ttl', () => {
      let store, base
      before(done => {
        base = 'https://www.example.org/abc/def'
        const mimeType = 'text/turtle'
        const content = ttl0
        store = graph()
        parse(content, store, base, mimeType, done)
      })

      it('store contains 5 statements', () => {
        // console.log(store.statements)
        expect(store.statements).to.have.length(5)
      })

      it('serialize to ttl', () => {
        // console.log(serialize(null, store, base, 'text/turtle'))
        expect(serialize(null, store, base, 'text/turtle')).to.eql(ttl0)
      })
      it('serialize to jsonld', async () => {
        // console.log(serialize(null, store, base, 'application/ld+json'))
        expect(await serialize(null, store, null, 'application/ld+json')).to.eql(jsonld0)
      })
    })

    describe('source jsonld', () => {
      let store, base
      before(done => {
        base = 'https://www.example.org/abc/def'
        const mimeType = 'application/ld+json'
        const content = jsonld0
        store = graph()
        parse(content, store, base, mimeType, done)
      })

      it('store contains 5 statements', () => {
        // console.log(store.statements)
        expect(store.statements).to.have.length(5)
      })

      it('serialize to ttl', () => {
        // console.log(serialize(null, store, base, 'text/turtle'))
        expect(serialize(null, store, base, 'text/turtle')).to.eql(ttl0)
      })
      it('serialize to jsonld', async () => {
        // console.log(serialize(null, store, base, 'application/ld+json'))
        expect(await serialize(null, store, null, 'application/ld+json')).to.eql(jsonld0)
      })
    })
  })

  describe('example 1', () => {
    const ttl1 = `@prefix : <#>.
@prefix pad: <http://www.w3.org/ns/pim/pad#>.
@prefix sioc: <http://rdfs.org/sioc/ns#>.
@prefix xsd: <http://www.w3.org/2001/XMLSchema#>.

:id1443100844982
    sioc:content
    "kasdfjsahdkfhkjhdkjsfhjkasdfkhjkajkdsajkhadsfkhjhjkdfajsdsafhjkdfhjksa";
    pad:date "2012-12-10"^^xsd:date;
    pad:dateTime "2012-12-25T23:59"^^xsd:dateTime;
    pad:decimal 12.0;
    pad:float 3.141e0;
    pad:integer 0;
    pad:next :id1443100912627 .
`

    const jsonld1 = (prefix) => `{
  "@context": {
    "pad": "http://www.w3.org/ns/pim/pad#",
    "sioc": "http://rdfs.org/sioc/ns#",
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "${prefix}": "https://www.example.org/abc/def#"
  },
  "@id": "${prefix}:id1443100844982",
  "sioc:content": "kasdfjsahdkfhkjhdkjsfhjkasdfkhjkajkdsajkhadsfkhjhjkdfajsdsafhjkdfhjksa",
  "pad:date": {
    "@value": "2012-12-10",
    "@type": "xsd:date"
  },
  "pad:dateTime": {
    "@value": "2012-12-25T23:59",
    "@type": "xsd:dateTime"
  },
  "pad:decimal": {
    "@value": "12.0",
    "@type": "http://www.w3.org/2001/XMLSchema#decimal"
  },
  "pad:float": {
    "@value": "3.141e0",
    "@type": "http://www.w3.org/2001/XMLSchema#double"
  },
  "pad:integer": 0,
  "pad:next": {
    "@id": "${prefix}:id1443100912627"
  }
}`

    const xml1 = `<rdf:RDF
 xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
 xmlns:sioc="http://rdfs.org/sioc/ns#"
 xmlns:pad="http://www.w3.org/ns/pim/pad#">
    <rdf:Description rdf:about="https://www.example.org/abc/def#id1443100844982">
        <sioc:content>kasdfjsahdkfhkjhdkjsfhjkasdfkhjkajkdsajkhadsfkhjhjkdfajsdsafhjkdfhjksa</sioc:content>
        <pad:date rdf:datatype="http://www.w3.org/2001/XMLSchema#date">2012-12-10</pad:date>
        <pad:dateTime rdf:datatype="http://www.w3.org/2001/XMLSchema#dateTime">2012-12-25T23:59</pad:dateTime>
        <pad:decimal rdf:datatype="http://www.w3.org/2001/XMLSchema#decimal">12.0</pad:decimal>
        <pad:float rdf:datatype="http://www.w3.org/2001/XMLSchema#double">3.141e0</pad:float>
        <pad:integer rdf:datatype="http://www.w3.org/2001/XMLSchema#integer">0</pad:integer>
        <pad:next rdf:resource="https://www.example.org/abc/def#id1443100912627"/>
    </rdf:Description>
</rdf:RDF>
`
    describe('source ttl', () => {
      let store, base
      before(done => {
        base = 'https://www.example.org/abc/def'
        const mimeType = 'text/turtle'
        const content = ttl1
        store = graph()
        parse(content, store, base, mimeType, done)
        // console.log(serialize(null, store, base, 'application/rdf+xml'))
        // console.log(serialize(null, store, undefined, 'application/rdf+xml'))
      })

      it('store contains 7 statements', () => {
        expect(store.statements).to.have.length(7)
      })

      it('serialize to ttl', () => {
        // console.log(serialize(null, store, base, 'application/rdf+xml'))
        expect(serialize(null, store, base, 'text/turtle')).to.eql(ttl1)
      })

      it('serialize to jsonld', async () => {
        expect(await serialize(null, store, null, 'application/ld+json')).to.eql(jsonld1('def'))
        // expect(await serialize(null, store, base, 'application/ld+json')).to.eql(jsonld1('0'))
        // expect(await serialize(store.sym(base), store, null, 'application/ld+json')).to.eql(jsonld1('0'))
        // expect(await serialize(store.sym(base), store, base, 'application/ld+json')).to.eql(jsonld1('0'))
      })

      it('serialize to xml', () => {
        // console.log(serialize(null, store, null, 'application/rdf+xml'))
        expect(serialize(null, store, null, 'application/rdf+xml')).to.eql(xml1)
        // expect(serialize(null, store, base, 'application/rdf+xml')).to.eql(xml1)
      })
    })

    describe('source jsonld', () => {
      let store, base
      before(done => {
        base = 'https://www.example.org/abc/def'
        const mimeType = 'application/ld+json'
        const content = jsonld1('0')
        store = graph()
        parse(content, store, base, mimeType, done)
      })

      it('store contains 7 statements', () => {
        expect(store.statements).to.have.length(7)
      })

      it('serialize to ttl', () => {
        expect(serialize(null, store, base, 'text/turtle')).to.eql(ttl1)
      })

      it('serialize to jsonld', async () => {
          expect(await serialize(null, store, base, 'application/ld+json')).to.eql(jsonld1('def'))
      })
    })
  })

  describe('collections', () => {
    const ttlCollection = `@prefix : </#>.
@prefix n: <https://example.org/ns#>.
@prefix exa: <http://example.com/>.

:me n:listProp ( "list item 0" 1 exa:2 ).

`    
    const jsonldCollection0 = `{
  "@context": {
    "n": "https://example.org/ns#",
    "exa": "http://example.com/",
    "n0": "https://www.example.org/#"
  },
  "@id": "n0:me",
  "n:listProp": {
    "@list": [
      "list item 0",
      1,
      {
        "@id": "exa:2"
      }
    ]
  }
}`
const jsonldCollection1 = `{
  "@context": {
    "n0": "https://www.example.org/#",
    "n": "https://example.org/ns#",
    "exa": "http://example.com/"
  },
  "@id": "n0:me",
  "n:listProp": {
    "@list": [
      "list item 0",
      1,
      {
        "@id": "exa:2"
      }
    ]
  }
}`

    describe('collections - source ttl', () => {
      let store, base
      before(done => {
        base = 'https://www.example.org/'
        const mimeType = 'text/turtle'
        const content = ttlCollection
        store = graph()
        parse(content, store, base, mimeType, done)
      })

      it('store contains 1 statement', () => {
        expect(store.statements).to.have.length(1)
      })

      it('serialize to ttl', () => {
        // console.log(serialize(null, store, base, 'text/turtle'))
        expect(serialize(null, store, base, 'text/turtle')).to.eql(ttlCollection)
      })
      it('serialize to jsonld', async () => {
        // console.log(await serialize(null, store, base, 'application/ld+json'))
        expect(await serialize(null, store, base, 'application/ld+json')).to.eql(jsonldCollection0)
      })
      it('serialize to n-triples terminates the list with rdf:nil', () => {
        // https://github.com/linkeddata/rdflib.js/issues/750
        const result = serialize(null, store, base, 'application/n-triples')
        expect(result).to.contain('<http://www.w3.org/1999/02/22-rdf-syntax-ns#nil>')
        expect(result).not.to.contain('<http://www.w3.org/1999/02/22-rdf-syntax-ns#nill>')
      })
    })

    describe('collections - source jsonld', () => {
      let store, base
      before(done => {
        base = 'https://www.example.org/'
        const mimeType = 'application/ld+json'
        const content = jsonldCollection0
        store = graph()
        parse(content, store, base, mimeType, done)
      })

      it('store contains 1 statement with object collection', () => {
        expect(store.statements).to.have.length(1)
      })

      it('serialize to ttl', () => {
        // console.log(serialize(null, store, base, 'text/turtle'))
        expect(serialize(null, store, base, 'text/turtle')).to.eql(ttlCollection)
      })
      it('serialize to jsonld', async () => {
        // console.log(await serialize(null, store, base, 'application/ld+json'))
        expect(await serialize(null, store, base, 'application/ld+json')).to.eql(jsonldCollection1)
      })
    })
  })

  describe('encoded URIs', () => {
    let srcStore
    const base = 'http://www.example.com/'

    before(() => {
      const srcTtl = '<http://example.com#myid> <http://example.com#my%20property> "myvalue" .'
      srcStore = graph()
      parse(srcTtl, srcStore, base, 'text/turtle')
    })

    it("convert to ttl without base", async () => {
      const res = await serialize(null, srcStore, undefined, 'text/turtle')
      expect(res?.toString()).to.contain("%20")
      expect(res?.toString()).not.to.contain("%2520")
    })

    it("convert to ttl with base", async () => {
      const res = await serialize(null, srcStore, base, 'text/turtle')
      expect(res?.toString()).to.contain("%20")
      expect(res?.toString()).not.to.contain("%2520")
    })
  })
})

describe('serialize application/ld+json', () => {
    const JSONLD = 'application/ld+json'
    const XSD = 'http://www.w3.org/2001/XMLSchema#'
    // the predicate is written with the prefix the serializer suggests for
    // its namespace, so take the value rather than the key
    const jsonldValueOf = (lexical, datatype) => {
        const doc = sym('https://example.net/doc')
        const kb = graph()
        kb.add(st(
            sym('https://subject.example'),
            sym('https://predicate.example/p'),
            lit(lexical, undefined, sym(XSD + datatype)),
            doc
        ))
        const jsonld = JSON.parse(serialize(doc, kb, null, JSONLD))
        return Object.entries(jsonld).find(([key]) => !key.startsWith('@'))[1]
    }

    it('keeps an integer ttl2jsonld cannot write as a JSON number', () => {
        // parseInt: "abc" is NaN (JSON null), "1.5" is 1, "0x10" is 16, "007"
        // is 7; 9007199254740993 does not fit in a JSON number
        for (const lexical of ['abc', '1.5', '0x10', '007', '+7', '', ' 42', '9007199254740993'])
            expect(jsonldValueOf(lexical, 'integer'))
                .to.eql({ '@value': lexical, '@type': XSD + 'integer' })
    })

    it('keeps an integer past 2^53 even when String(number) gives it back', () => {
        // 1000000000000000100 rounds to a double where number + 1 === number,
        // and String(number) is the lexical form again
        for (const lexical of ['1000000000000000100', '9007199254740992'])
            expect(jsonldValueOf(lexical, 'integer'))
                .to.eql({ '@value': lexical, '@type': XSD + 'integer' })
    })

    it('writes an integer it can write as a JSON number', () => {
        expect(jsonldValueOf('42', 'integer')).to.equal(42)
        expect(jsonldValueOf('-7', 'integer')).to.equal(-7)
        expect(jsonldValueOf('0', 'integer')).to.equal(0)
        expect(jsonldValueOf('9007199254740991', 'integer')).to.equal(9007199254740991)
    })

    it('guards literals nested in a collection', () => {
        const doc = sym('https://example.net/doc')
        const kb = graph()
        const list = kb.rdfFactory.collection([
            lit('abc', undefined, sym(XSD + 'integer')),
            lit('42', undefined, sym(XSD + 'integer')),
            lit('9007199254740993', undefined, sym(XSD + 'integer')),
        ])
        kb.add(st(
            sym('https://subject.example'),
            sym('https://predicate.example/p'),
            list,
            doc
        ))
        const jsonld = JSON.parse(serialize(doc, kb, null, JSONLD))
        const value = Object.entries(jsonld).find(([key]) => !key.startsWith('@'))[1]
        expect(value).to.eql({
            '@list': [
                { '@value': 'abc', '@type': XSD + 'integer' },
                42,
                { '@value': '9007199254740993', '@type': XSD + 'integer' }
            ]
        })
    })

    it('keeps a double whose lexical form is not a Turtle DOUBLE token', () => {
        // parseFloat: "INF" and "NaN" are not JSON numbers, "1" is 1, and a
        // JSON number carries no xsd:double datatype
        for (const lexical of ['1.5', '0.123', '1', 'NaN', 'INF', '-INF', 'abc'])
            expect(jsonldValueOf(lexical, 'double'))
                .to.eql({ '@value': lexical, '@type': XSD + 'double' })
    })

    it('keeps a Turtle DOUBLE token as it always was', () => {
        for (const lexical of ['3.141e0', '1.0e10', '.5e1', '1.e5'])
            expect(jsonldValueOf(lexical, 'double'))
                .to.eql({ '@value': lexical, '@type': XSD + 'double' })
    })

    it('does not restore a marker in a keyword entry such as @language', () => {
        // a language tag may be spelled like a marker: the marker stands for a
        // literal value, so the @language string must be left as it is
        const doc = sym('https://example.net/doc')
        const kb = graph()
        kb.add(st(
            sym('https://subject.example'),
            sym('https://predicate.example/lang'),
            lit('x', 'rdflib-jsonld-literal-0'),
            doc
        ))
        kb.add(st(
            sym('https://subject.example'),
            sym('https://predicate.example/p'),
            lit('abc', undefined, sym(XSD + 'integer')),
            doc
        ))
        const jsonld = JSON.parse(serialize(doc, kb, null, JSONLD))
        const byKey = (name) => Object.entries(jsonld).find(([key]) => key.endsWith(':' + name))[1]
        expect(byKey('lang')).to.eql({ '@value': 'x', '@language': 'rdflib-jsonld-literal-0' })
        expect(byKey('p')).to.eql({ '@value': 'abc', '@type': XSD + 'integer' })
    })

    it('leaves decimals and booleans alone', () => {
        expect(jsonldValueOf('5', 'decimal'))
            .to.eql({ '@value': '5', '@type': 'xsd:decimal' })
        expect(jsonldValueOf('12.0', 'decimal'))
            .to.eql({ '@value': '12.0', '@type': XSD + 'decimal' })
        expect(jsonldValueOf('yes', 'boolean'))
            .to.eql({ '@value': 'yes', '@type': 'xsd:boolean' })
        expect(jsonldValueOf('true', 'boolean')).to.equal(true)
    })

    describe('read back with parse', () => {
        const roundTrip = async (lexical, datatype) => {
            const doc = sym('https://example.net/doc')
            const kb = graph()
            kb.add(st(
                sym('https://subject.example'),
                sym('https://predicate.example/p'),
                lit(lexical, undefined, sym(XSD + datatype)),
                doc
            ))
            const jsonld = serialize(doc, kb, null, JSONLD)
            const back = graph()
            await new Promise((resolve, reject) => {
                parse(jsonld, back, doc.uri, JSONLD, (err) => err ? reject(err) : resolve())
            })
            const term = back.statements[0].object
            return `${term.value}^^${term.datatype.value}`
        }

        const cases = [
            ['integer', ['42', '-7', '007', '+7', '9007199254740993', 'abc', '1.5', '0x10']],
            ['double', ['3.141e0', '.5e1', '1.e5', '1.5', '1', 'NaN', 'INF', '-INF', 'abc']],
            ['decimal', ['12.0', '5', '2.', '.5']],
        ]
        for (const [datatype, lexicalForms] of cases) {
            for (const lexical of lexicalForms) {
                it(`keeps "${lexical}"^^xsd:${datatype}`, async () => {
                    expect(await roundTrip(lexical, datatype))
                        .to.equal(`${lexical}^^${XSD}${datatype}`)
                })
            }
        }
    })
})
