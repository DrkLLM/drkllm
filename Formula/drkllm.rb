class Drkllm < Formula
  desc "DRKLLM Code (drk) — terminal AI coding agent with session-bound free quota"
  homepage "https://drkllm.com/indir"
  version "2.6.7"
  license "MIT"

  on_macos do
    if Hardware::CPU.arm?
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz"
      sha256 "72da91efedf9ba5b33aa73cf1e9b27d5a4e04e4d09e0c35f053bca9e75af6d2d"
    else
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz"
      sha256 "3ae75677b8c5b6d820c48676ea9b0853255df211ae4b76c0010efb973f739893"
    end
  end

  on_linux do
    if Hardware::CPU.intel?
      url "https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz"
      sha256 "ebd6a528788d87526192d72e7170c9657215cf8776ea86697aa103e30026d12f"
    end
  end

  def install
    bin_path = Dir["**/drk"].first
    odie "drk binary not found in archive" unless bin_path
    bin.install bin_path => "drk"
    bin.install_symlink "drk" => "drkcode"
  end

  test do
    assert_match "2.6.7", shell_output("#{bin}/drk --version")
  end
end
