#!/bin/zsh
cd -- "${0:A:h}" || exit 1
url=http://127.0.0.1:4188/
if /usr/bin/curl --noproxy '*' -fsS --max-time 2 "$url" 2>/dev/null | /usr/bin/grep -q '校园游戏 · Campus Games'; then
  exec /usr/bin/open "$url"
fi

# Finder may start Terminal without the Node version manager on PATH.
if ! command -v npm >/dev/null && [[ -s "$HOME/.nvm/nvm.sh" ]]; then
  source "$HOME/.nvm/nvm.sh"
fi
if command -v npm >/dev/null && [[ -x node_modules/.bin/vite ]]; then
  echo "校园游戏启动后请保留这个窗口，按 Control + C 可停止服务。"
  npm start -- --open && exit 0
fi

if [[ -f campus-games.html ]]; then
  echo "本地服务未启动，打开离线游戏。"
  exec /usr/bin/open "$PWD/campus-games.html"
fi
echo '请在项目目录安装 Node.js 依赖后再启动。可执行 npm ci 和 npm start。'
exit 1
