#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""真题快刷：从 2009–2026 真题里挑「纯记忆判断 / 一两步口算」的选择题，配解析和要背的知识点，做成一页快刷。

用法：python3 _build/kuaishua_build.py
输入：_build/kuaishua/list.txt（选题调整，语法见文件开头）、_build/kuaishua/page.html（页面壳）
      assets/exam/yYYYY.js（题面、选项、答案、原书解析）、rich/rYYYY.js（文字题面）、
      kpq/qYYYY.js（秒解 use / 坑 trap / 带走 take / 题眼 cue / 卡 k / 去讲解 ep）、rich/kp.js（卡片正文）、
      kpq/cards.js（口诀）、tier.js（分档与限时）
输出：真题快刷.html、assets/kuaishua/data.js、assets/kuaishua/ks.js（页面逻辑，源在 _build/kuaishua/ks.js）
校验（不过退出码 1）：题号存在、是选择题、答案是 A–D、引用的卡片存在、HTML 标签配平。
"""
import json, os, re, sys, html as H

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
EX = os.path.join(ROOT, 'assets', 'exam')
YEARS = range(2009, 2027)
SUBJ_ORDER = {'ds': 0, 'co': 1, 'os': 2, 'net': 3}


def js_obj(path):
    s = open(path, encoding='utf-8').read()
    i = s.index(']=') + 2 if ']=' in s[:120] else s.index('=') + 1
    body = s[i:].strip()
    # 有的文件后面还跟着别的赋值语句：只取第一个 JSON 值
    dec = json.JSONDecoder()
    obj, _ = dec.raw_decode(body)
    return obj


def kp_cards():
    s = open(os.path.join(EX, 'rich', 'kp.js'), encoding='utf-8').read()
    m = re.search(r'window\.EXAM_KP\s*=\s*', s)
    obj, _ = json.JSONDecoder().raw_decode(s[m.end():])
    return obj


def plain(s):
    return H.unescape(re.sub(r'<[^>]+>', '', s or ''))


def auto_type(q):
    n = 0
    for o in q['opts']:
        t = plain(o)
        if re.search(r'\d', t) and not re.search(r'[一-鿿]{4,}', t):
            n += 1
    return '算' if n >= 3 else '记'


TAGS = r'<(/?)(u|b|i|em|strong|mark|sub|sup|span|code|pre|p|div|ul|ol|li|table|tr|td|th|details|summary|section|small|button)\b[^>]*?>'


def balanced(s):
    st = []
    for m in re.finditer(TAGS, s or ''):
        if m.group(0).endswith('/>'): continue
        t = m.group(2).lower()
        if m.group(1):
            if not st or st[-1] != t: return False
            st.pop()
        else:
            st.append(t)
    return not st


def main():
    errs = []
    tier = js_obj(os.path.join(EX, 'tier.js'))
    papers, rich, kpq, yearkp = {}, {}, {}, {}
    for y in YEARS:
        papers[y] = {q['no']: q for q in js_obj(os.path.join(EX, 'y%d.js' % y))['q']}
        p = os.path.join(EX, 'rich', 'r%d.js' % y)
        ro = js_obj(p) if os.path.exists(p) else {}
        rich[y] = ro.get('q', {})
        for c, v in (ro.get('kp') or {}).items(): yearkp.setdefault(c, v)   # 本年文件里的卡（还没提到 kp.txt 的）
        kpq[y] = js_obj(os.path.join(EX, 'kpq', 'q%d.js' % y))
    cards = kp_cards()
    for c, v in yearkp.items(): cards.setdefault(c, v)
    mn = js_obj(os.path.join(EX, 'kpq', 'cards.js')).get('mn', {})

    # 1) 基础池
    pick = {}
    for y in YEARS:
        for no, q in papers[y].items():
            if q['type'] != 'choice': continue
            t = tier[str(y)]['q'][str(no)]
            lv = '必常冲弃'[t['p'].index(max(t['p']))]
            if (lv == '必' and t['m'] <= 1.5) or (lv == '常' and t['m'] <= 1):
                pick[(y, no)] = None
    # 2) 手工调整
    for i, ln in enumerate(open(os.path.join(HERE, 'kuaishua', 'list.txt'), encoding='utf-8'), 1):
        ln = ln.split('//')[0].strip()
        if not ln: continue
        m = re.match(r'([+=-])\s*(\d{4})-(\d+)\s*(记|算)?$', ln)
        if not m:
            errs.append('list.txt 第 %d 行看不懂：%s' % (i, ln)); continue
        op, y, no, ty = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)
        q = papers.get(y, {}).get(no)
        if not q or q['type'] != 'choice':
            errs.append('list.txt 第 %d 行：%d-%d 不是选择题' % (i, y, no)); continue
        if op == '+':
            if (y, no) in pick and pick[(y, no)] is None and not ty:
                errs.append('list.txt 第 %d 行：%d-%d 已在基础池' % (i, y, no))
            pick[(y, no)] = ty
        elif op == '-':
            pick.pop((y, no), None)
        else:
            if (y, no) not in pick: errs.append('list.txt 第 %d 行：%d-%d 不在池里，不能改类型' % (i, y, no))
            pick[(y, no)] = ty

    # 3) 组装
    out, used = [], set()
    for (y, no), ty in pick.items():
        q, r, k = papers[y][no], rich[y].get(str(no), {}), kpq[y].get(str(no), {})
        if q.get('ans') not in list('ABCD'):
            errs.append('%d-%d 答案不是 A–D' % (y, no)); continue
        stem = r.get('stem') or q['stem']
        opts = r.get('opts') or q['opts']
        ep = k.get('ep') or {}
        ids = [c for c in (k.get('k') or []) if c]
        for c in ids:
            if c not in cards: errs.append('%d-%d 引用了不存在的卡 %s' % (y, no, c))
        ids = [c for c in ids if c in cards]
        used.update(ids)
        t = tier[str(y)]['q'][str(no)]
        rec = {
            'id': '%d-%d' % (y, no), 'y': y, 'no': no, 's': q['subj'],
            't': ty or auto_type(q), 'tag': q.get('tag', ''),
            'm': t['m'], 'tn': t.get('n', ''),
            'ep': [ep.get('n', 0), ep.get('t', ''), ep.get('s', ''), ep.get('st', '')],
            'stem': stem, 'opts': opts, 'ans': q['ans'],
            'use': k.get('use', ''), 'trap': k.get('trap', ''), 'take': k.get('take', ''),
            'cue': k.get('cue', ''), 'mn': k.get('mn', ''),
            'sol': q.get('sol', ''), 'more': '' if k.get('use') else q.get('more', ''), 'k': ids,
        }
        for f in ('stem', 'use', 'trap', 'take', 'cue', 'sol', 'more'):
            if not balanced(rec[f]): errs.append('%s 的 %s 标签不配平' % (rec['id'], f))
        out.append(rec)
    out.sort(key=lambda r: (SUBJ_ORDER[r['s']], r['ep'][0], r['y'], r['no']))

    # 卡片里再引用的卡（kpb）也带上，弹窗里能接着点
    def refs(h): return re.findall(r'data-kp="([^"]+)"', h or '')
    todo = set(used)
    for r in out:
        for f in ('use', 'trap', 'take', 'cue', 'sol', 'more'): todo.update(refs(r[f]))
    seen = set()
    while todo:
        c = todo.pop()
        if c in seen or c not in cards: continue
        seen.add(c); todo.update(refs(cards[c].get('h')))
    cd = {c: {'t': cards[c]['t'], 'h': cards[c]['h'], 'k': cards[c].get('k', 'kp'), 'mn': mn.get(c, '')} for c in sorted(seen)}

    if errs:
        print('\n'.join('✗ ' + e for e in errs)); sys.exit(1)

    os.makedirs(os.path.join(ROOT, 'assets', 'kuaishua'), exist_ok=True)
    data = 'window.KS_Q=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n' \
         + 'window.KS_CARD=' + json.dumps(cd, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'assets', 'kuaishua', 'data.js'), 'w', encoding='utf-8').write(data)

    from collections import Counter
    cs = Counter(r['s'] for r in out); ct = Counter(r['t'] for r in out)
    page = open(os.path.join(HERE, 'kuaishua', 'page.html'), encoding='utf-8').read()
    import hashlib, shutil
    js = open(os.path.join(HERE, 'kuaishua', 'ks.js'), encoding='utf-8').read()
    open(os.path.join(ROOT, 'assets', 'kuaishua', 'ks.js'), 'w', encoding='utf-8').write(js)
    ver = hashlib.md5((data + js).encode()).hexdigest()[:8]
    page = page.replace('{{N}}', str(len(out))).replace('{{NJ}}', str(ct['记'])).replace('{{NS}}', str(ct['算'])) \
               .replace('{{V}}', ver)
    open(os.path.join(ROOT, '真题快刷.html'), 'w', encoding='utf-8').write(page)
    print('✓ 真题快刷：%d 题（记 %d · 算 %d；数构 %d · 组原 %d · OS %d · 网络 %d），卡片 %d 张，data.js %d KB'
          % (len(out), ct['记'], ct['算'], cs['ds'], cs['co'], cs['os'], cs['net'], len(cd), len(data.encode()) // 1024))


if __name__ == '__main__':
    main()
