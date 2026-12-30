# 2. Two FHIR checks

29 December 2026. Accepted.

Medplum's validator is quick and runs with the tests, but it let an invalid status code through. The official HL7 validator caught it, but needs Java and a large download. We run both, and the slow one can stop a release.
