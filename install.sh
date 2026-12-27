#!/usr/bin/env sh
set -eu

ORIGIN="${DRKLLM_ORIGIN:-https://drkllm.com}"
INSTALL_DIR="${HOME}/.drkllm/bin"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

RAW_OS="$(uname -s)"
RAW_ARCH="$(uname -m)"

case "${RAW_OS}" in
  Darwin) OS="darwin" ;;
  Linux)  OS="linux" ;;
  *)
    echo "Desteklenmeyen işletim sistemi: ${RAW_OS}" >&2
    exit 1
    ;;
esac

case "${RAW_ARCH}" in
  arm64|aarch64) ARCH="arm64" ;;
  x86_64|amd64)  ARCH="x64" ;;
  *)
    echo "Desteklenmeyen mimari: ${RAW_ARCH}" >&2
    exit 1
    ;;
esac

mkdir -p "${INSTALL_DIR}"

if [ "${OS}" = "linux" ] && [ "${ARCH}" = "arm64" ]; then
  echo ">> Uyarı: linux-arm64 için yerel binary henüz yayınlanmadı; hafif Node.js istemcisi kuruluyor."
  if ! command -v node >/dev/null 2>&1; then
    echo "Hata: Node.js 18+ gerekli (https://nodejs.org)." >&2
    exit 1
  fi
  curl -fsSL "${ORIGIN}/downloads/drkllm.mjs" -o "${INSTALL_DIR}/drkllm"
  chmod +x "${INSTALL_DIR}/drkllm"
  ln -sf "${INSTALL_DIR}/drkllm" "${INSTALL_DIR}/drk"
else
  ARCHIVE_URL="${ORIGIN}/downloads/releases/drkllm-code-${OS}-${ARCH}.tar.gz"
  echo ">> DRKLLM Code (${OS}-${ARCH}) indiriliyor..."
  curl -fL --progress-bar "${ARCHIVE_URL}" -o "${TMP_DIR}/drkllm-code.tar.gz"
  tar -xzf "${TMP_DIR}/drkllm-code.tar.gz" -C "${INSTALL_DIR}"
  chmod +x "${INSTALL_DIR}/drk"
  ln -sf drk "${INSTALL_DIR}/drkcode"
  ln -sf drk "${INSTALL_DIR}/drk-cli"
  # Best-effort legacy helper script
  curl -fsSL "${ORIGIN}/downloads/drkllm.mjs" -o "${INSTALL_DIR}/drkllm" 2>/dev/null && chmod +x "${INSTALL_DIR}/drkllm" || true
fi

if [ -w "/usr/local/bin" ]; then
  ln -sf "${INSTALL_DIR}/drk" "/usr/local/bin/drk"
  ln -sf "${INSTALL_DIR}/drkcode" "/usr/local/bin/drkcode"
  echo ">> Kurulum tamamlandı: /usr/local/bin/drk"
else
  case ":${PATH}:" in
    *":${INSTALL_DIR}:"*) ;;
    *)
      for rc in "${HOME}/.zshrc" "${HOME}/.bashrc" "${HOME}/.profile"; do
        if [ -f "${rc}" ]; then
          grep -q ".drkllm/bin" "${rc}" 2>/dev/null || printf '\nexport PATH="%s:$PATH"\n' "${INSTALL_DIR}" >> "${rc}"
        fi
      done
      echo ">> PATH güncellendi: export PATH=\"${INSTALL_DIR}:\$PATH\""
      ;;
  esac
fi

echo ">> DRKLLM Code kuruldu!"
"${INSTALL_DIR}/drk" --version 2>/dev/null || true
echo ">> 1. Tek linkle giriş yapın:  drk login"
echo ">> 2. Ajanı başlatın:          drk"
