# Quirl 0.9.2

A maintenance release. Quirl's commands, options, and built-in libraries are
unchanged from 0.9.1.

### Security

- js-yaml, a development tool dependency of the website, is updated to 4.3.3,
  which fixes
  [GHSA-2xrw-5p2q-h55j](https://github.com/advisories/GHSA-2xrw-5p2q-h55j).
  The `quirl` binary does not contain it.
