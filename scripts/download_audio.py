# download_audio.py —— 批量下载有道词典单词发音 mp3
# 用法：python3 scripts/download_audio.py

import json
import os
import time
import urllib.request
import urllib.parse

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
WORDS_JSON = os.path.join(ROOT_DIR, "data", "words.json")
OUTPUT_DIR = os.path.join(ROOT_DIR, "assets", "audio", "words")

DELAY = 0.3          # 每次请求间隔（秒），避免被限流
TIMEOUT = 10         # 单次请求超时（秒）

def main():
    # 读取词库
    with open(WORDS_JSON, "r", encoding="utf-8") as f:
        words = json.load(f)

    word_list = sorted(words.keys())
    total = len(word_list)
    print(f"共 {total} 个单词待下载")

    # 创建输出目录
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    ok_count = 0
    skip_count = 0
    fail_list = []

    for i, word in enumerate(word_list, 1):
        filename = f"{urllib.parse.quote(word, safe='')}.mp3"
        filepath = os.path.join(OUTPUT_DIR, filename)

        # 已存在则跳过
        if os.path.exists(filepath) and os.path.getsize(filepath) > 0:
            skip_count += 1
            print(f"[{i}/{total}] {filename} 已存在，跳过")
            continue

        url = f"https://dict.youdao.com/dictvoice?audio={urllib.parse.quote(word)}&type=2"
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
            })
            with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                data = resp.read()
                if len(data) < 100:
                    raise ValueError(f"文件太小 ({len(data)} bytes)，可能无效")
                with open(filepath, "wb") as out:
                    out.write(data)
            ok_count += 1
            print(f"[{i}/{total}] {filename} OK ({len(data)} bytes)")
        except Exception as e:
            fail_list.append((word, str(e)))
            print(f"[{i}/{total}] {filename} 失败: {e}")
            # 清理可能的空文件
            if os.path.exists(filepath):
                os.remove(filepath)

        time.sleep(DELAY)

    # 汇总
    print(f"\n{'='*50}")
    print(f"下载完成: {ok_count} 成功, {skip_count} 跳过, {len(fail_list)} 失败")
    if fail_list:
        print(f"\n失败的单词 ({len(fail_list)}):")
        for word, err in fail_list:
            print(f"  - {word}: {err}")

if __name__ == "__main__":
    main()
