#!/bin/bash
# Lädt ein Land von Geofabrik und zieht Sportorte und Ortsnamen heraus. Aufruf: land.sh <pfad> <Name>
set -euo pipefail
p=$1; b=$(basename "$p"); f=/tmp/$b.osm.pbf
for u in "https://download.geofabrik.de/$p-latest.osm.pbf" "https://download.geofabrik.de/$p/$b-latest.osm.pbf"; do
  if curl -fsSL --retry 4 --retry-delay 20 -A "athletes-place (GitHub Actions)" -o "$f" "$u"; then break; fi
done
test -s "$f"
osmium tags-filter -o /tmp/f.osm.pbf --overwrite --no-progress "$f" \
  nwr/leisure=fitness_centre,sports_centre,sports_hall,swimming_pool,water_park,ice_rink,stadium,track,pitch,fitness_station,golf_course,horse_riding,dance,swimming_area,disc_golf_course,bowling_alley \
  'nwr/sport=*climbing*' 'nwr/sport=*bouldering*' 'nwr/sport=*surfing*' 'nwr/sport=*scuba*' 'nwr/sport=*sailing*' 'nwr/sport=*rowing*' 'nwr/sport=*canoe*' 'nwr/sport=*skiing*' nwr/landuse=winter_sports nwr/natural=beach nwr/club=sport n/place=city,town,village,hamlet
rm "$f"
osmium export /tmp/f.osm.pbf -f geojsonseq -x print_record_separator=false -u type_id -o /tmp/f.jsonl --overwrite --no-progress
python3 werkzeug/orte.py land /tmp/f.jsonl "$2" teile
