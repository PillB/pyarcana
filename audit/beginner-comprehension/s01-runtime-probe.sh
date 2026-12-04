#!/usr/bin/env bash
set -euo pipefail
expect_equal() {
  if [[ "$2" != "$3" ]]; then
    printf '%s: expected <%s>, got <%s>\n' "$1" "$2" "$3" >&2
    exit 1
  fi
}

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
origin="$scratch/origin.git"
nairobi="$scratch/nairobi"
berlin="$scratch/berlin"
build="$scratch/review"
git init --bare -b main "$origin"
git clone "$origin" "$nairobi"
git -C "$nairobi" config user.name "PyArcana lesson probe"
git -C "$nairobi" config user.email "pyarcana-probe@example.invalid"
printf 'requests==2.32.3\n' > "$nairobi/requirements.txt"
printf "print('Hola desde mi primer script')\n" > "$nairobi/hello.py"
printf '.venv/\n' > "$nairobi/.gitignore"
git -C "$nairobi" add requirements.txt hello.py .gitignore
git -C "$nairobi" commit -m "Add shared lesson files"
expected="$(git -C "$nairobi" rev-parse HEAD)"
expect_equal "Remote before the first push" "" "$(git ls-remote "$origin" refs/heads/main)"
printf 'Local commit exists before remote ref: %s\n' "$expected"
git -C "$nairobi" push -u origin main
git clone "$origin" "$berlin"
expect_equal "Berlin commit" "$expected" "$(git -C "$berlin" rev-parse HEAD)"
printf 'A and B git rev-parse HEAD after main push and clone: %s\n' "$expected"
git -C "$nairobi" switch -c feat/hello-env
printf 'Course probe\n' > "$nairobi/README.md"
git -C "$nairobi" add README.md
git -C "$nairobi" commit -m "Describe the course probe"
feature="$(git -C "$nairobi" rev-parse HEAD)"
git -C "$nairobi" push -u origin feat/hello-env
git clone "$origin" "$build"
expect_equal "Remote feature commit" "$feature" "$(git -C "$build" rev-parse origin/feat/hello-env)"
expect_equal "Local main before integration" "$expected" "$(git -C "$build" rev-parse HEAD)"
expect_equal "Feature diff" README.md "$(git -C "$build" diff --name-only origin/main...origin/feat/hello-env)"
printf 'Feature published and review diff shows README.md; main still %s\n' "$expected"
git -C "$build" -c user.name="PyArcana lesson probe" -c user.email="pyarcana-probe@example.invalid" merge --no-ff origin/feat/hello-env -m 'Integrate reviewed documentation'
git -C "$build" push origin main
expect_equal "Merged README" 'Course probe' "$(git -C "$build" show HEAD:README.md)"
printf 'Separate integration updates main to %s\n' "$(git -C "$build" rev-parse HEAD)"
git -C "$nairobi" switch main
expect_equal "Nairobi commit before Python probe" "$expected" "$(git -C "$nairobi" rev-parse HEAD)"
expect_equal "Berlin commit" "$expected" "$(git -C "$berlin" rev-parse HEAD)"
printf 'Both environment probes run at the same commit: %s\n' "$expected"
probe='import requests; print(requests.__version__)'
(
  cd "$nairobi"
  python3.12 -m venv .venv
  source .venv/bin/activate
  python -V
  python -m pip install --disable-pip-version-check -r requirements.txt > "$scratch/nairobi-install.log"
  expect_equal "requests version in $PWD" 2.32.3 "$(python -c "$probe")"
  expect_equal "hello.py output" 'Hola desde mi primer script' "$(python hello.py)"
  printf 'Nairobi %s; hello.py => %s\n' "$(python -c "$probe")" "$(python hello.py)"
)
(
  cd "$berlin"
  python3.12 -m venv .venv
  source .venv/bin/activate
  python -V
  if python -c "$probe" > "$scratch/berlin-before.log" 2>&1; then
    printf 'ERROR Berlin import unexpectedly succeeded without installation\n' >&2
    exit 1
  fi
  expect_equal "Berlin without requests" "ModuleNotFoundError: No module named 'requests'" \
    "$(tail -1 "$scratch/berlin-before.log")"
  tail -1 "$scratch/berlin-before.log"
  python -m pip install --disable-pip-version-check -r requirements.txt > "$scratch/berlin-install.log"
  expect_equal "requests version in $PWD" 2.32.3 "$(python -c "$probe")"
  printf 'Berlin after repair %s\n' "$(python -c "$probe")"
)
