#!/system/bin/sh
# Run only in authorized Android shell / ADB. Read-only for original APP.
# Archive is kept in shell-private storage, never uploaded to a public repository.
set -eu
PKG=com.xs.winderosion
DIR=/data/local/tmp/wind-migration
ARCHIVE=$DIR/original-data.tar
umask 077
if [ "$(id -u)" != 2000 ]; then
  echo "BLOCKED: authorized Android shell (uid 2000) required" >&2
  exit 10
fi
run-as "$PKG" id >/dev/null
mkdir -p "$DIR"
chmod 700 "$DIR"
if [ -e "$ARCHIVE" ]; then
  echo "BLOCKED: existing backup retained; verify it or manually choose a new destination." >&2
  exit 11
fi
# Avoid a moving snapshot: user must close the APP first; never force-stop here.
if pidof "$PKG" >/dev/null 2>&1; then
  echo "BLOCKED: close the original APP before backup." >&2
  exit 12
fi
TMP="$ARCHIVE.part"
trap 'rm -f "$TMP"' EXIT HUP INT TERM
run-as "$PKG" sh -c 'set -e; set --; for d in files shared_prefs databases no_backup; do if [ -d "$d" ]; then set -- "$@" "$d"; fi; done; if [ "$#" -eq 0 ]; then echo "No persistent directories" >&2; exit 13; fi; tar -cf - "$@"' > "$TMP"
test -s "$TMP"
tar -tf "$TMP" > "$DIR/archive-inventory.txt"
# Require the backup to actually contain persistent data.
grep -Eq '^(files|shared_prefs|databases|no_backup)/' "$DIR/archive-inventory.txt"
mv "$TMP" "$ARCHIVE"
(cd "$DIR" && sha256sum original-data.tar > original-data.sha256 && sha256sum -c original-data.sha256)
chmod 600 "$ARCHIVE" "$DIR/archive-inventory.txt" "$DIR/original-data.sha256"
echo "BACKUP_CREATED_AND_HASH_VERIFIED"
echo "Keep original APP installed until independent restore verification and migration approval."
