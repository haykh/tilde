{
  pkgs ? import <nixpkgs> { },
}:

pkgs.mkShell rec {
  name = "tilde";
  nativeBuildInputs = with pkgs; [
    go
    gopls
    gotools
    hugo
    prettier-plugin-go-template
    taplo
    vscode-langservers-extracted
    yaml-language-server
    typescript-language-server
    emmet-ls
    markdown-oxide
    zlib
  ];
  LD_LIBRARY_PATH = pkgs.lib.makeLibraryPath [
    pkgs.stdenv.cc.cc
    pkgs.zlib
  ];

  shellHook = ''
    echo "${name} nix-shell activated: $(which hugo)"
  '';
}
