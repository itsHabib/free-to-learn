# typed: false
# frozen_string_literal: true

class Ftl < Formula
  desc "Interactive systems studio, scenario exams, and tamper-locked labs"
  homepage "https://freetolearn.world"
  version "0.7.0"
  license "MIT"

  depends_on "node"

  on_macos do
    if Hardware::CPU.arm?
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.7.0/ftl_0.7.0_darwin_arm64.tar.gz"
      sha256 "9009e8785dcb4003cf9e4926b79d070d979057e0207f0d7bacba79b4f51bd465"
    else
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.7.0/ftl_0.7.0_darwin_amd64.tar.gz"
      sha256 "32fdc19b49abda069455fb465853d1475b6258a159f86f52acfcfc225587c623"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.7.0/ftl_0.7.0_linux_arm64.tar.gz"
      sha256 "9a1d168d55ef51371270d4e55c2df6f20689605e7766c4651dbdf0519e9f1589"
    else
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.7.0/ftl_0.7.0_linux_amd64.tar.gz"
      sha256 "52c63756e1e4f8c519aa2554947fe967255ac3eb011a92c84e1c3dbb0ea5a7f9"
    end
  end

  def install
    bin.install "ftl"
  end

  test do
    ENV["FTL_HOME"] = (testpath/".ftl").to_s
    assert_match "0.7.0", shell_output("#{bin}/ftl version")

    output = shell_output("#{bin}/ftl list")
    assert_match "post-quantum-cryptography", output
    assert_match "rule-lab-masterclass", output
    assert_match "one-file-world", output
    assert_match "ocean-lab", output
    assert_match "replay-booth", output
    assert_match "living-coast", output

    catalog_out = shell_output("#{bin}/ftl catalog")
    assert_match "50 total Free to Learn courses", catalog_out

    author_dir = testpath/"ring-buffer-smoke"
    system bin/"ftl", "author", "init", "ring-buffer-smoke", "--dir", author_dir
    system bin/"ftl", "author", "check", author_dir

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
