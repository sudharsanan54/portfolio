#!/usr/bin/env bash
# Runs HL7's own validator on the built records. Needs Java 17 and about 200 MB the first time.
set -euo pipefail
cd "$(dirname "$0")/.."

version=7.0.11
sha256=db028266d7aab261abd72b586aa24e9846600e67f5337439d04a1e2d312ba4ec
jar=.cache/validator-$version.jar

mkdir -p .cache
if [ ! -f "$jar" ]; then
  curl -fsSL --retry 3 -o "$jar.part" "https://github.com/hapifhir/org.hl7.fhir.core/releases/download/$version/validator_cli.jar"
  mv "$jar.part" "$jar"
fi
echo "$sha256  $jar" | sha256sum -c --quiet

# Without HL7's online code service (-tx n/a), only FHIR's own code lists are checked. We use no others.
java -jar "$jar" "${1:-dist/fhir/bundle.json}" -version 4.0.1 -tx n/a | tee .cache/fhir-report.txt
# Warnings count too: the validator only fails on errors.
grep -q '^Success: 0 errors, 0 warnings' .cache/fhir-report.txt
