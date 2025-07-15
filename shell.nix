{
  pkgs ? import <nixpkgs> { },
}:

let
  name = "tilde";
in
pkgs.mkShell ({
  name = "${name}-env";
  nativeBuildInputs = with pkgs; [
    python312
    go
    gopls
    gotools
    hugo
    dart-sass
    prettier-plugin-go-template
    black
    pyright
    taplo
    vscode-langservers-extracted
    zlib
    llvmPackages_19.libcxxClang
    zsh
  ];

  LD_LIBRARY_PATH = pkgs.lib.makeLibraryPath [
    pkgs.stdenv.cc.cc
    pkgs.zlib
  ];

  shellHook = ''
    BLUE='\033[0;34m'
    NC='\033[0m'
    export SHELL=$(which zsh)
    export VENV_DIR="$(pwd)/.venv"

    echo -e "${name} nix-shell activated: ''\${BLUE}$(which hugo)''\${NC}"
    exec $SHELL
  '';
})
