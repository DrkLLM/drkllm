cask "drkllm-studio" do
  version "2.6.7"
  sha256 "776c145879951321c3c440d1f1b8a388cb552f4d651722518069d391da822d25"

  url "https://drkllm.com/downloads/releases/DRKLLM-Studio-darwin-arm64.dmg"
  name "DRKLLM Studio"
  desc "Native macOS AI coding studio with loopback sidecar and single-link auth"
  homepage "https://drkllm.com/indir"

  depends_on arch: :arm64
  depends_on macos: ">= :ventura"

  app "DRKLLM Studio.app"

  postflight do
    system_command "/usr/bin/xattr", args: ["-cr", "#{appdir}/DRKLLM Studio.app"], sudo: false
  end

  zap trash: [
    "~/.drkllm",
    "~/.config/drkllm",
    "~/Library/Application Support/drkllm-studio.stable",
  ]
end
