cask "drkllm-studio" do
  version "2.7.0"
  sha256 "68ab61b92669d2dfc4753b3ea674b37dfa635b14c8e6969a3a6cd6259b24a3ca"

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
