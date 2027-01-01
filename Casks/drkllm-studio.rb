cask "drkllm-studio" do
  version "2.7.0"
  sha256 "c991408f012085742abb2682f660d76ab086698ac9f824506f5a7c61ea7e409b"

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
