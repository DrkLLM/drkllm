class Drkllm < Formula
  desc "DRKLLM Code (drk) — terminal AI coding agent with session-bound free quota"
  homepage "https://drkllm.com/indir"
  version "2.7.2"
  license "MIT"

  on_macos do
    if Hardware::CPU.arm?
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz"
      sha256 "f2a3fd2ea5735d3812133a0923e78795b5df56fe37762e9ab47b90fa73ba7697"
    else
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz"
      sha256 "a333a45cbebcffed8425974bdb5150aa8f2506d4e784c2ea1f4f81de357b3afc"
    end
  end

  on_linux do
    if Hardware::CPU.intel?
      url "https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz"
      sha256 "fdebf20e4124948ecd7a121daa5f6edb16899ac25cc59c7684afd6da5ce38abd"
    end
  end

  def install
    bin_path = Dir["**/drk"].first
    odie "drk binary not found in archive" unless bin_path
    bin.install bin_path => "drk"
    bin.install_symlink "drk" => "drkcode"
  end

  test do
    assert_match "2.7.2", shell_output("#{bin}/drk --version")
  end
end
