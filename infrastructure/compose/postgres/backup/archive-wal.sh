#!/bin/sh
# PostgreSQL's archive_command under compose.backup.yaml: archive-wal.sh <%p> <%f>. It copies one finished WAL
# file into the archive volume, and exits non-zero on any doubt, because PostgreSQL then keeps the file and asks
# again, while an exit 0 for a file that is not safely archived loses it for good.
#
# Each database has a folder of its own, named by the identifier PostgreSQL gave it when its data folder was
# made. A data folder made again starts its WAL names again, so without that the first name it reused would be
# refused for ever, nothing would be archived, and PostgreSQL would keep every file until the disk was full.
#
# A name already in that folder is accepted only if the bytes are the same: PostgreSQL may ask twice after a
# crash, and a different file under the same name means two copies of one database share the archive, such as a
# data folder put back from a disk snapshot. That must stop here, because only one of them can be brought forward.
set -eu
archive=${ENSEMUS_WAL_ARCHIVE_DIR:-/wal-archive}
source_path=$1
name=$2
case $name in
  '' | */* | .*) echo '{"event":"pg_archive.refused","reasonCode":"NAME_INVALID"}' >&2; exit 1 ;;
esac
# PostgreSQL runs this in the data folder it is archiving.
system=$(LC_ALL=C pg_controldata . 2>/dev/null | sed -n 's/^Database system identifier: *\([0-9]\{1,20\}\)$/\1/p')
if [ -z "$system" ]; then
  echo '{"event":"pg_archive.refused","reasonCode":"SYSTEM_ID_UNREADABLE"}' >&2
  exit 1
fi
archive="$archive/$system"
mkdir -p "$archive"
target="$archive/$name"
if [ -e "$target" ]; then
  if cmp -s "$source_path" "$target"; then exit 0; fi
  echo '{"event":"pg_archive.refused","reasonCode":"DIFFERENT_FILE_ALREADY_ARCHIVED"}' >&2
  exit 1
fi
partial="$archive/.$name.partial"
rm -f "$partial"
cp "$source_path" "$partial"
# Flushed before the rename, so a crash cannot leave a short file under the final name.
sync "$partial" 2>/dev/null || sync
mv "$partial" "$target"
# The offsite copy keeps a file only once a copy that started after the file appeared has finished, and it
# tells by modification time. cp gave the time the copy started, so set it to now, after the rename.
touch "$target"
