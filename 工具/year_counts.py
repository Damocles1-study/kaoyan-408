"""只按年份和科目计数。运行时不用下载题库，生成文件不含题面或解答。"""
from collections import Counter
from pathlib import Path
import argparse
import json
import re

HERE = Path(__file__).resolve().parents[1] / '练习系统'
SUBJECTS = {'ds': '数构', 'co': '组原', 'os': 'OS', 'net': '网络'}


def counts():
    by_year = {}
    for code, name in SUBJECTS.items():
        data = (HERE / f'data_{code}.js').read_text(encoding='utf-8')
        # 每题的 id 和年份在同一行。不要把注释中的 exam 字段示例算成题。
        hits = Counter(re.findall(r'(?m)^[ \t]*\{\s*id\s*:[^\n]*?\bexam\s*:\s*(\d{4})\b', data))
        if not hits:
            raise ValueError(f'{code} 未读到年份，请检查数据格式')
        for year, count in hits.items():
            by_year.setdefault(year, {})[name] = count
    return dict(sorted(by_year.items()))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='仅核验，不写入')
    args = parser.parse_args()
    out = HERE / 'year-counts.js'
    data = counts()
    rows = ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False)
                      for k, v in data.items())
    body = '// 由工具/year_counts.py 生成，更新题库后请重新运行。\n'
    body += 'window.YEAR_COUNTS = {\n' + rows + '\n};\n'
    if args.check:
        if not out.exists() or out.read_text(encoding='utf-8') != body:
            raise SystemExit('年份统计与题库不一致，请运行 python3 工具/year_counts.py')
    else:
        out.write_text(body, encoding='utf-8')
    print(f'已核对 {len(data)} 个年份、{len(SUBJECTS)} 个科目')
