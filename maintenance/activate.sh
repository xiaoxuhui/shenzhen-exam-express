set -eu
root=/opt/1panel/apps/openresty/openresty/www/sites/games/index/pengcheng
app=/opt/pengcheng-feedback
test -d "$root" && test ! -L "$root" || exit 1
sha256sum -c <<SUMS
$2  index.html
$3  exam-express-$1.apk
$4  catalog.json
SUMS
python3 - "$1" <<'CHECK'
import sys,json
from pathlib import Path
current=json.loads(Path('/opt/pengcheng-feedback/catalog.json').read_text())
new=json.loads(Path('catalog.json').read_text())
assert sys.argv[1] in new['versions'] and current['maxVariant'].keys()<=new['maxVariant'].keys()
new['versions']=sorted(set(new['versions']+current['versions']))
Path('catalog.json').write_text(json.dumps(new))
CHECK
mkdir previous
cp -p "$root/index.html" "$root/exam-express.apk" "$app/catalog.json" previous/
rollback(){
  cp -p previous/catalog.json "$app/catalog.json"
  cp -p previous/exam-express.apk previous/index.html "$root/"
  systemctl restart pengcheng-feedback.service
}
trap 'rollback' EXIT
if ! cmp -s catalog.json "$app/catalog.json"; then
 install -m 644 catalog.json "$app/catalog.new"
 mv "$app/catalog.new" "$app/catalog.json"
 systemctl restart pengcheng-feedback.service
 sleep 1
fi
systemctl is-active --quiet pengcheng-feedback.service
url=https://38.47.238.74/pengcheng
test "$(curl -sS --max-time 10 --resolve 38.47.238.74:443:127.0.0.1 -o /dev/null -w '%{http_code}' -X OPTIONS -H 'Origin: https://appassets.androidplatform.net' -H 'Access-Control-Request-Method: POST' "$url/api/report")" = 204
install -m 644 index.html "$root/.game-new"
install -m 644 "exam-express-$1.apk" "$root/.apk-new"
mv "$root/.apk-new" "$root/exam-express.apk"
mv "$root/.game-new" "$root/index.html"
curl -fsS --max-time 20 --resolve 38.47.238.74:443:127.0.0.1 "$url/" | cmp - index.html
curl -fsS --max-time 20 --resolve 38.47.238.74:443:127.0.0.1 "$url/exam-express.apk" | cmp - "exam-express-$1.apk"
trap - EXIT
echo "HTTPS release verified. Previous files in $PWD/previous"
