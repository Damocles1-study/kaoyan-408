"""复核运行结果。只在临时目录中编译，不读取浏览器记录。"""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def run(args, cwd):
    proc = subprocess.run(args, cwd=cwd, capture_output=True, text=True, timeout=120)
    lines = (proc.stdout + proc.stderr).strip()
    if proc.returncode:
        raise SystemExit(lines or f'退出码 {proc.returncode}')
    return lines


def main():
    for name, expected in [('m_classic', '全部通过：True'), ('m_exam', '全部符合预期：True')]:
        output = run([sys.executable, '-B', f'{name}.py'], ROOT / '工具')
        if expected not in output:
            raise SystemExit(output)
        print(output.splitlines()[-1])
    memory = run([sys.executable, '-B', 'mem_verify_ch3.py'], ROOT / '工具')
    print('内存管理核验通过', memory.count('✅'), '项')

    compiler = shutil.which('clang') or shutil.which('gcc')
    if not compiler:
        raise SystemExit('C 对照测试需要 Clang 或 GCC')
    base = ROOT / '术式408' / '_build'
    sources = [base / 'algo_fast/algo.c'] + [
        base / 'mock/chk' / f'{name}.c' for name in ('common3', 'listrot', 'width')
    ]
    with tempfile.TemporaryDirectory() as tmp:
        for source in sources:
            exe = Path(tmp) / source.stem
            run([compiler, '-std=c11', '-O1', '-Wall', '-Wextra', source, '-o', exe], tmp)
            print(source.name, run([exe], tmp).splitlines()[-1])


if __name__ == '__main__':
    main()
