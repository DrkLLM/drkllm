class Drkllm < Formula
  desc "DRKLLM Code (drk) — terminal AI coding agent with session-bound free quota"
  homepage "https://drkllm.com/indir"
  version "2.7.0"
  license "MIT"

  on_macos do
    if Hardware::CPU.arm?
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-arm64.tar.gz"
      sha256 "17ac8097c6e4622a7133cbffc718525357fa2b88ab65b8e7a5cb54f4daf6b4f4"
    else
      url "https://drkllm.com/downloads/releases/drkllm-code-darwin-x64.tar.gz"
      sha256 "07db89157bc4657468a59b871d4444649ab424778b8a85a7f1f74d667b6a01d5"
    end
  end

  on_linux do
    if Hardware::CPU.intel?
      url "https://drkllm.com/downloads/releases/drkllm-code-linux-x64.tar.gz"
      sha256 "91ba7977f93400d5bd82183628f45e6528697f16b33e5ff68fc54c52fc08fce1"
    end
  end

  def install
    bin_path = Dir["**/drk"].first
    odie "drk binary not found in archive" unless bin_path
    bin.install bin_path => "drk"
    bin.install_symlink "drk" => "drkcode"
  end

  test do
    assert_match "2.7.0", shell_output("#{bin}/drk --version")
  end
end
