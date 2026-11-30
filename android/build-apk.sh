#!/usr/bin/env bash
# 飞机百科 — 不依赖 Gradle 的 Android 构建脚本
#
# 依赖：JDK 17 + Android SDK（build-tools;34.0.0、platforms;android-34）
# 工具链默认复用 D:/Workbuddy/.tools，可通过 AIRCRAFTATLAS_TOOLS 覆盖。
#
# 用法：
#   bash android/build-apk.sh                  # 先构建网页再打包
#   SKIP_WEB_BUILD=1 bash android/build-apk.sh # 复用已有 dist，只打包
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# 工具链查找顺序：AIRCRAFTATLAS_TOOLS > 统一目录 D:/Workbuddy/.tools
DEFAULT_TOOLS=""
for cand in \
  "$SCRIPT_DIR/../../../.tools" \
  "$SCRIPT_DIR/../../.tools"; do
  if [ -d "$cand" ]; then
    DEFAULT_TOOLS="$(cd "$cand" && pwd)"
    break
  fi
done
TOOLS="${AIRCRAFTATLAS_TOOLS:-$DEFAULT_TOOLS}"
if [ -z "$TOOLS" ] || [ ! -d "$TOOLS" ]; then
  echo "找不到 Android 工具链，请设置 AIRCRAFTATLAS_TOOLS 指向统一工具链目录（如 D:/Workbuddy/.tools）。"
  exit 1
fi
# 兼容两种布局：统一目录（jdk/jdk-17.0.2 + android-sdk）与旧布局（jdk-17.0.2 + sdk）
if [ -d "$TOOLS/android-sdk" ]; then SDK_DEFAULT="$TOOLS/android-sdk"; else SDK_DEFAULT="$TOOLS/sdk"; fi
if [ -d "$TOOLS/jdk/jdk-17.0.2" ]; then JDK_DEFAULT="$TOOLS/jdk/jdk-17.0.2"; else JDK_DEFAULT="$TOOLS/jdk-17.0.2"; fi
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$SDK_DEFAULT}}"
[ -n "${JAVA_HOME:-}" ] || export JAVA_HOME="$JDK_DEFAULT"

case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*|Windows_NT) EXE=".exe"; BAT=".bat" ;;
  *) EXE=""; BAT="" ;;
esac

BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
JAVA="$JAVA_HOME/bin/java$EXE"
JAVAC="$JAVA_HOME/bin/javac$EXE"
KEYTOOL="$JAVA_HOME/bin/keytool$EXE"
AAPT2="$BT/aapt2$EXE"
D8="$BT/d8$BAT"
ZIPALIGN="$BT/zipalign$EXE"
APKSIGNER="$BT/apksigner$BAT"

PY=""
for c in python3 python; do
  if command -v "$c" > /dev/null 2>&1; then PY="$c"; break; fi
done

OUT="build"
KS="debug.keystore"
APK_NAME="飞机百科.apk"

if [ ! -f version.txt ]; then
  echo "缺少 version.txt（第一行 versionCode，第二行 versionName）"
  exit 1
fi
VERSION_CODE="$(sed -n '1p' version.txt | tr -d '[:space:]')"
VERSION_NAME="$(sed -n '2p' version.txt | tr -d '[:space:]')"
if [ -z "$VERSION_CODE" ] || [ -z "$VERSION_NAME" ]; then
  echo "version.txt 格式不对"
  exit 1
fi

echo "== 环境检查 =="
missing=""
for f in "$JAVA" "$JAVAC" "$AAPT2" "$ANDROID_JAR"; do
  [ -e "$f" ] || missing="$missing\n    $f"
done
[ -n "$PY" ] || missing="$missing\n    python（用于写入 dex 与 assets）"
if [ -n "$missing" ]; then
  echo -e "缺少以下依赖：$missing"
  exit 1
fi
echo "  JDK  : $JAVA_HOME"
echo "  SDK  : $SDK"

if [ "${SKIP_WEB_BUILD:-0}" != "1" ]; then
  echo "== 0/7 构建网页 =="
  # 不用 npm run build：它会清空 dist，在部分沙箱环境里删目录会被拦。
  (cd "$SCRIPT_DIR/.." && npx tsc --noEmit && npx vite build --emptyOutDir=false)
fi

echo "== 1/7 同步网页资源 =="
# vite 用 --emptyOutDir=false 构建，上一版带哈希的 JS/CSS 会留在 dist/assets 里，
# 这里按 index.html 的实际引用清掉，避免 APK 里带一份用不到的死资源。
"$PY" - ../dist <<'PY'
import os, sys
dist = sys.argv[1]
index = os.path.join(dist, "index.html")
if os.path.isfile(index):
    html = open(index, encoding="utf-8").read()
    assets = os.path.join(dist, "assets")
    if os.path.isdir(assets):
        for f in os.listdir(assets):
            if f not in html:
                os.remove(os.path.join(assets, f))
                print("  清理旧产物:", f)
PY
# 做镜像同步：删掉 dist 里已经不存在的旧文件（含上次构建残留的 APK），再复制新文件。
# 不用 rm -rf 整目录，避免 Windows 下目录被移入回收站失败导致构建中断。
"$PY" - ../dist assets/www <<'PY'
import os, shutil, sys

src, dst = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
os.makedirs(dst, exist_ok=True)

want = set()
for root, _, files in os.walk(src):
    for f in files:
        want.add(os.path.relpath(os.path.join(root, f), src).replace(os.sep, "/"))

removed = copied = 0
for root, dirs, files in os.walk(dst, topdown=False):
    for f in files:
        rel = os.path.relpath(os.path.join(root, f), dst).replace(os.sep, "/")
        if rel not in want:
            os.remove(os.path.join(root, f))
            removed += 1
    for d in dirs:
        p = os.path.join(root, d)
        if not os.listdir(p):
            os.rmdir(p)

for rel in want:
    s = os.path.join(src, rel)
    d = os.path.join(dst, rel)
    os.makedirs(os.path.dirname(d), exist_ok=True)
    shutil.copy2(s, d)
    copied += 1

total = sum(len(files) for _, _, files in os.walk(dst))
print(f"  同步 {copied} / 清理 {removed}，共 {total} 个文件")
PY

echo "== 2/7 清理 =="
# build 目录按文件逐个删除：Windows 环境下整目录删除会被"移入回收站"策略打断
"$PY" - "$OUT" <<'PY'
import os, sys
out = sys.argv[1]
if os.path.isdir(out):
    for root, dirs, files in os.walk(out, topdown=False):
        for f in files:
            try:
                os.remove(os.path.join(root, f))
            except OSError:
                pass
        for d in dirs:
            try:
                os.rmdir(os.path.join(root, d))
            except OSError:
                pass
for sub in ("gen", "classes", "dex"):
    os.makedirs(os.path.join(out, sub), exist_ok=True)
PY
echo "  已重建 $OUT"

echo "== 3/7 编译资源 (aapt2) =="
"$AAPT2" compile --dir res -o "$OUT/res.zip"
"$AAPT2" link \
  -o "$OUT/app-unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest AndroidManifest.xml \
  -R "$OUT/res.zip" \
  --java "$OUT/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION_NAME" \
  --auto-add-overlay

echo "== 4/7 编译 Java =="
find src "$OUT/gen" -name "*.java" > "$OUT/sources.txt"
"$JAVAC" \
  -source 11 -target 11 -encoding UTF-8 -nowarn -Xlint:-options \
  -classpath "$ANDROID_JAR" \
  -d "$OUT/classes" \
  @"$OUT/sources.txt"

echo "== 5/7 生成 dex (d8) =="
find "$OUT/classes" -name "*.class" > "$OUT/classes.txt"
"$D8" --release --min-api 24 --lib "$ANDROID_JAR" \
  --output "$OUT/dex" @"$OUT/classes.txt"

echo "== 6/7 写入 dex 与 assets，并对齐 =="
"$PY" - "$OUT" <<'PY'
import os, sys, zipfile
out = sys.argv[1]
apk = os.path.join(out, "app-unsigned.apk")
dex = os.path.join(out, "dex", "classes.dex")
count = 0
with zipfile.ZipFile(apk, "a", zipfile.ZIP_DEFLATED) as z:
    z.write(dex, "classes.dex")
    for root, _, files in os.walk("assets"):
        for f in files:
            full = os.path.join(root, f)
            z.write(full, full.replace(os.sep, "/"))
            count += 1
print("  dex:", os.path.getsize(dex), "bytes, assets:", count, "个文件")
PY
"$ZIPALIGN" -f -p 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"

echo "== 7/7 签名 =="
if [ ! -f "$KS" ]; then
  "$KEYTOOL" -genkeypair -v \
    -keystore "$KS" -alias aircraftatlas \
    -storepass android -keypass android \
    -keyalg RSA -keysize 2048 -validity 10950 \
    -dname "CN=AircraftAtlas, OU=Personal, O=AircraftAtlas, L=Beijing, C=CN" > /dev/null 2>&1
  echo "  已生成本地签名证书 debug.keystore（仅本机，不入库）"
fi

mkdir -p ../release
"$APKSIGNER" sign \
  --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --v1-signing-enabled true --v2-signing-enabled true \
  --out "../release/$APK_NAME" \
  "$OUT/app-aligned.apk"

echo "== 校验 =="
"$APKSIGNER" verify --print-certs "../release/$APK_NAME" | head -4
"$AAPT2" dump badging "../release/$APK_NAME" | head -6

ls -lh "../release/$APK_NAME"
echo "完成"
