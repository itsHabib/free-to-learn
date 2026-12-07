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
      sha256 "279b8e89a52520cd29ebdc72dbfca2cc6aa52669e5f909351fa8f29830b16076"
    else
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.3.0/ftl_0.3.0_darwin_amd64.tar.gz"
      sha256 "a9d4b3e4299dd0998bad3a9fd008cc55c1a9c14eb8689b71297df339295c1730"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.3.0/ftl_0.3.0_linux_arm64.tar.gz"
      sha256 "5259bf8b2ae7408dce06d15be665769952afe6969eac64aba709f3deb713c6d6"
    else
      url "https://github.com/itsHabib/free-to-learn/releases/download/v0.3.0/ftl_0.3.0_linux_amd64.tar.gz"
      sha256 "1868f6a3d4bfe33201c5e99ed9900db51034a0b563c918d3cac1805c97e47048"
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
