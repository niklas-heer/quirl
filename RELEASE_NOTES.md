# Quirl 0.9.1

A maintenance release. Quirl's commands, options, and built-in libraries are
unchanged from 0.9.0.

### Fixed

- The query box on the [Quirl website](https://www.quirl.dev) shows the whole
  query at every page width.

### Security

- minimatch, a development tool dependency of the website, is updated to
  11.0.31, which fixes
  [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr).
  The `quirl` binary does not contain it.
