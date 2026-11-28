#!/usr/bin/env bash
set -euo pipefail
root=$(cd -- "$(dirname -- "$0")" && pwd)
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
cd "$scratch"
for name in first second; do
  mkdir "$name"
  n=4
  if [ "$name" = second ]; then n=7; fi
  printf 'double %s_value(void) { return %s; }\n' "$name" "$n" > "$name/native.c"
  printf 'export declare function %sValue(): number;\n' "$name" > "$name/index.ts"
  printf '{"ffi_format":1,"functions":[{"name":"%sValue","symbol":"%s_value","params":[],"returns":"f64"}],"libraries":["./libdemo.a"],"system_libraries":["m"]}\n' "$name" "$name" > "$name/ffi.json"
  printf '{"name":"example-%s","version":"0.0.0","type":"module","private":true,"exports":{".":{"scriptc":"./index.ts"},"./ffi.json":"./ffi.json"},"files":["index.ts","ffi.json","libdemo.a"],"scriptc":{"source":true}}\n' "$name" > "$name/package.json"
  clang -c "$name/native.c" -o "$name/native.o"
  ar rcs "$name/libdemo.a" "$name/native.o"
  (cd "$name" && npm pack --ignore-scripts --offline --pack-destination ..)
done
mkdir -p app/native outside
cd app
npm install --ignore-scripts --offline --no-audit --no-fund --no-package-lock ../example-first-0.0.0.tgz ../example-second-0.0.0.tgz
printf 'double local_value(void) { return 11; }\n' > native/native.c
clang -c native/native.c -o native/native.o
ar rcs native/libdemo.a native/native.o
printf '{"ffi_format":1,"functions":[{"name":"localValue","symbol":"local_value","params":[],"returns":"f64"}],"libraries":["./libdemo.a"],"system_libraries":["m"]}\n' > native/ffi.json
cat > main.ts <<'TYPESCRIPT'
import { firstValue } from "example-first";
import { secondValue } from "example-second";
declare function localValue(): number;
console.log(firstValue(), secondValue(), localValue());
TYPESCRIPT
one=$(node -p 'require.resolve("example-first/ffi.json")')
two=$(node -p 'require.resolve("example-second/ffi.json")')
node "$root/merge-ffi.mjs" "$one" "$two" native/ffi.json > ffi.json
node -e 'const data = require("./ffi.json"); if (data.libraries.length !== 3 || JSON.stringify(data.system_libraries) !== "[\"m\"]") process.exit(1);'
scriptc build main.ts --ffi ffi.json -o ../outside/app
test "$(cd ../outside && ./app)" = '4 7 11'
printf '%s\n' 'Independent package archives and consumer archive returned 4 7 11 outside the project.'
if node "$root/merge-ffi.mjs" "$one" "$one" > duplicate.json 2> duplicate.err; then exit 1; fi
grep -q 'Duplicate FFI binding' duplicate.err
mv native/libdemo.a native/libdemo.moved
if scriptc build main.ts --ffi ffi.json -o broken > invalid.log 2>&1; then exit 1; fi
grep -q 'libdemo.a' invalid.log
printf '%s\n' 'Duplicate entries and a missing consumer archive fail.'
