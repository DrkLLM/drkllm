cask "drkllm-studio" do
  version "2.7.3"
  sha256 "b3c6e6ac3e8c8534cbfc4e4f430416ae9b0bc57c7f1d5565d83f66924ff95719"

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
