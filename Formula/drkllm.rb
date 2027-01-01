class Drkllm < Formula
  desc "DRKLLM Code (drk) — terminal AI coding agent with session-bound free quota"
  homepage "https://drkllm.com/indir"
  version "2.7.1"
  license "MIT"

  on_macos do
    if Hardware::CPU.arm?
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz"
      sha256 "9de3e9e4683f8dd50fbe28328845ce5774a7307f589c1deb2ed35a2c0d95ca1d"
    else
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz"
      sha256 "454bfabecfb5dd95d1c9517eda0942a95496080566976d1511687095a945e655"
    end
  end

  on_linux do
    if Hardware::CPU.intel?
      url "https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz"
      sha256 "c61f74307b1e4af5b90a2da1c0b0b9c67bb5af8578ec907d873ae9f5f894f591"
    end
  end

  def install
    bin_path = Dir["**/drk"].first
    odie "drk binary not found in archive" unless bin_path
    bin.install bin_path => "drk"
    bin.install_symlink "drk" => "drkcode"
  end

  test do
    assert_match "2.7.1", shell_output("#{bin}/drk --version")
  end
end
