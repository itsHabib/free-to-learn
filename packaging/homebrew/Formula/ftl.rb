# typed: false
# frozen_string_literal: true

class Ftl < Formula
  desc "Interactive systems studio, scenario exams, and tamper-locked labs"
  homepage "https://freetolearn.world"
  version "0.4.1"
  license "MIT"

  depends_on "node"

  on_macos do
    if Hardware::CPU.arm?
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.4.1/ftl_0.4.1_darwin_arm64.tar.gz"
      sha256 "90398834b3d38607b0cede7484e9f670f83b8118acdf6851ec1b9f4d6562252e"
    else
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.4.1/ftl_0.4.1_darwin_amd64.tar.gz"
      sha256 "92790d7ce8e18c747d5a15dfc0385c648564f8bec3df354932ce8d3d060f9b1f"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.4.1/ftl_0.4.1_linux_arm64.tar.gz"
      sha256 "f4b96b2420ff32a963e842c07d776f00cdc503c7eb6f708fc05da0022caaa93c"
    else
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.4.1/ftl_0.4.1_linux_amd64.tar.gz"
      sha256 "3b0f5f621e24f38e9dce61b64866558947a85c7d1d2790706f7f889846dbc1b9"
    end
  end

  def install
    bin.install "ftl"
  end

  test do
    ENV["FTL_HOME"] = (testpath/".ftl").to_s
    assert_match "0.4.1", shell_output("#{bin}/ftl version")

    output = shell_output("#{bin}/ftl list")
    assert_match "post-quantum-cryptography", output
    assert_match "rule-lab-masterclass", output
    assert_match "one-file-world", output

    catalog_out = shell_output("#{bin}/ftl catalog")
    assert_match "43 total Free to Learn courses", catalog_out

    dash_out = shell_output("#{bin}/ftl dash --snapshot --select tiny-gpu")
    assert_match "SYSTEMS ENGINEERING STUDIO", dash_out

    learn_out = shell_output("#{bin}/ftl learn post-quantum-cryptography --module 1")
    assert_match "PRODUCTIVE PREDICTION CHALLENGE", learn_out

    jam_dir = testpath/"lab-smoke"
    system bin/"ftl", "jam", "post-quantum-cryptography", "--case", "1", "--dir", jam_dir
    verify_out = shell_output("#{bin}/ftl verify --dir #{jam_dir}", 1)
    assert_match "Tamper Guard:   INTACT", verify_out
  end
end
