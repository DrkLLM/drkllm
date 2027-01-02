class Drkllm < Formula
  desc "DRKLLM Code (drk) — terminal AI coding agent with session-bound free quota"
  homepage "https://drkllm.com/indir"
  version "2.7.3"
  license "MIT"

  on_macos do
    if Hardware::CPU.arm?
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz"
      sha256 "40769a4373b68dfa3dd173c72a872feff6523f481dfdc7d38f7c0311479b7f10"
    else
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz"
      sha256 "5dda8fb7f349ee540eed6cceed24abe5bcc2b25249b75ff179757d84c68de03a"
    end
  end

  on_linux do
    if Hardware::CPU.intel?
      url "https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz"
      sha256 "eda740e4ff03004d9bb64ac993277c9bad212baab0ffb7b790d068878f141ea3"
    end
  end

  def install
    bin_path = Dir["**/drk"].first
    odie "drk binary not found in archive" unless bin_path
    bin.install bin_path => "drk"
    bin.install_symlink "drk" => "drkcode"
  end

  test do
    assert_match "2.7.3", shell_output("#{bin}/drk --version")
  end
end
