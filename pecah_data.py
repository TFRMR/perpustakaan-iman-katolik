import json, sys
from pathlib import Path

if len(sys.argv) > 1:
    data = json.load(open(sys.argv[1], encoding='utf-8'))
    out = Path('data-lokal')
else:
    data = {'books': [{'id': i, 'name': f'Kitab Contoh {i}', 'testament': 'PL',
        'chapters': [{'chapter': 1, 'verses': [
            {'verse': v, 'text': f'Ini teks contoh {i}, ayat {v}.'} for v in range(1, 6)]}]}
        for i in (1, 2)]}
    out = Path('data')

(out / 'kitab').mkdir(parents=True, exist_ok=True)

def simpan(path, isi):
    path.write_text(json.dumps(isi, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

daftar = []
for b in data['books']:
    simpan(out / 'kitab' / f"{b['id']}.json", b)
    daftar.append({'id': b['id'], 'name': b['name'],
                   'chapters': [c['chapter'] for c in b['chapters']]})
simpan(out / 'books.json', daftar)
print('Selesai:', out)
