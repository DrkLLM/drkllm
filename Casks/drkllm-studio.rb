cask "drkllm-studio" do
  version "2.7.2"
  sha256 "5703202d5c2e027f239c33d5219cd3af84b7456a74f9969758f3af3f39f219a9"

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
