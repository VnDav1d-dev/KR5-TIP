#!/usr/bin/env bash
set -eu
export OUT="$PWD/proof"
mkdir -p "$OUT"
capture() {
  xterm -xrm 'XTerm*color4: #91cfff' -xrm 'XTerm*color2: #72e7be' -xrm 'XTerm*color8: #d2dfec' -fa 'DejaVu Sans Mono' -fs 15 -bg '#112034' -fg white -b 14 -geometry "$1" -e bash -ec '
    set -o pipefail
    cd "$1"
    first="$3"
    if [[ "$2" == 4 ]]; then first=$(head -n1 <<< "$3"); fi
    printf "\033[36;1m%s $ \033[0m%s\n" "$1" "$first"
    bash -eo pipefail -c "$3"
    sleep 0.5
    import -window "$WINDOWID" "$OUT/$2.png"
  ' shell "$2" "$3" "$4"
  test -s "$OUT/$3.png"
}
capture 58x7 practice-13 1 'node examples/transaction.js'
capture 84x14 practice-13 2 'node --test --test-reporter=spec tests/database/postgres.test.js'
capture 98x7 practice-14 3 'docker ps --filter name=practice-14 --format \
"table {{.Names}}\\t{{.Image}}\\t{{.Status}}\\t{{.Ports}}"'
capture 76x19 practice-14 4 'curl -fsS http://localhost:5505/api/health | jq .
echo "$ docker compose logs --no-log-prefix api | grep /api/health | tail -1"
docker compose logs --no-log-prefix api | grep /api/health | tail -1 | jq .'
