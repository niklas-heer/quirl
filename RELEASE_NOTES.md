# Quirl 0.8.1

A patch release with security updates to the SQLite, TLS certificate, and
system-call libraries built into Quirl. Commands and options are unchanged.

### Security

- The bundled SQLite library is updated through rusqlite 0.41.1 and
  libsqlite3-sys 0.39.1, which fixes
  [GHSA-72w2-rjgg-q729](https://github.com/advisories/GHSA-72w2-rjgg-q729).
  Quirl uses SQLite for its local completion and command-intelligence database.
- rustls-webpki is updated from 0.103.14 to 0.103.17 and webpki-roots from
  1.0.9 to 1.0.12. The update stops trusting distrusted emSign intermediate
  certificates
  ([RUSTSEC-2026-0381](https://rustsec.org/advisories/RUSTSEC-2026-0381.html)).
  Quirl uses them only when it downloads its completion database and command
  model over HTTPS.
- rustix is updated from 1.1.4 to 1.1.6, which fixes
  [GHSA-jh2m-fhpj-3vr7](https://github.com/advisories/GHSA-jh2m-fhpj-3vr7).
