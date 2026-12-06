# typed: false
# frozen_string_literal: true

class Ftl < Formula
  desc "Interactive systems studio, scenario exams, and tamper-locked labs"
  homepage "https://freetolearn.world"
  version "0.3.0"
  license "MIT"

  depends_on "node"

  on_macos do
    if Hardware::CPU.arm?
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.3.0/ftl_0.3.0_darwin_arm64.tar.gz"
      sha256 "d05a6fb757febc84eb7339024692a1c8de620444d1a34144250e378d943fd5c0"
    else
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.3.0/ftl_0.3.0_darwin_amd64.tar.gz"
      sha256 "30db1b3fc8b75aa30ca61645b4934f32ef2d4a102aad62a53c5568375e07d886"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.3.0/ftl_0.3.0_linux_arm64.tar.gz"
      sha256 "2842d4d660104b2405ed5ab0ee29f4a527d49015087f2df38dc79035064951d8"
    else
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.3.0/ftl_0.3.0_linux_amd64.tar.gz"
      sha256 "7ecac49ce6d21bd1a31f68a7c0772179df6d86610a54713106dab00d7aa49925"
    end
  end

  def install
    bin.install "ftl"
  end

  test do
    ENV["FTL_HOME"] = (testpath/".ftl").to_s
    assert_match "0.3.0", shell_output("#{bin}/ftl version")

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
