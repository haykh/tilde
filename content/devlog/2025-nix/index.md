+++
slug = "nix"
title = "nixOS -- the last operating system you'll need [or] is it?"
date = "2025-04-05"
blog = "devlog"
tags = ["linux", "nix"]
dither = false
+++

# Prologue

It was a rainy weekend, and after brewing a mugfull of coffee I sat comfortably and opened my laptop that I powered off yesterday after running an `sudo pacman -Syuu` yesterday to keep my Arch up to date. I like keeping things nice and up-to-date you know. The first red flags came when my fingerprint recognition wasn't working when I tried to log in -- but that's fine, I can fix that later, not a biggie. Then the bluetooth was not seeing any devices; after 20 minutes of twiggling, reinstalling, restarting services, it did ultimately find, but didn't cast audio through that. That's ok, we've been there before, right? Wait why does my dGPU not turn on? Ok, let's try reinstalling the drivers and cleaning some of processes, restarting. Ok now my bluetooth doesn't work again -- odd. Wait dGPU also still doesn't work, let me remove the drivers completely... oh wait you also want to remove HIP SDK? But I need that for work... I mean, sure, ok I'll install it again. 

Morning slowly drifted to late afternoon, while I realized I have not spent a minute of that time on what I originally intended to do -- recreational coding (that's what all the normal people do on weekends, right?). After ultimately fixing all my issues I sat silently staring at my laptop, realizing I'm now roughly where I left things yesterday evening, except I burnt through a good fraction of my weekend scrolling through the Arch wiki and oftentimes toxic forums, the recurring suggestion from which was "if you can't handle it, maybe you shouldn't have used Arch to begin with." 

Well... maybe I shouldn't have.

> For the background -- I do a lot of coding for work. I don't consider myself a programmer (a good one anyway), yet I spend an unreasonable amount of time writing software that ultimately runs on some of the largest supercomputers in the world burning through millions of CPU- and (slightly less) GPU-hours. The reason I bring this up, is because one of the rules I learned about writing codes used by many people -- is that the usability of a software is the responsibility of the developer. Just as much as writing the actual code logic itsel, making it usable, documenting, and minimizing the scope of misuse and errors is the integral part of the development process. Yes, there is only so much a developer can do, especially one working on the code during their free time. Yet I still think diverting the usability issues of a software on "you should have read through tons of literature before using it" is commiting a disservice not only to the open source community, but also the software itself and, obviously, to its userbase.

# NixOS

During that rainy weekend after the unsatisfying victory over my own ADD and the unyielding systemd, I remembered about that one operating system everyone was talking about -- the NixOS. The stable and reproducible. The declarative and the most reliable. The last one you will ever need. All these promises did indeed scratch just the right itches I've been having at the moment, so the decision was made then and there to go for it.

After reading a couple of guides on how to install NixOS, and what its `configuration.nix` entails, I decided to simply let it happen and figure things out on the go. I installed a bare-bones version (no flakes/home-manager) with no desktop environment, and after a short while was left with a command line interface and with only a `man` page describing that all I needed to do now, was to populate the `/etc/nixos/configuration.nix`, which, at the time, looked rather minimal.

{{< details "`/etc/nixos/configuration.nix`" >}}
```nix
{ config, lib, pkgs, ... }:

{
  imports =
    [
      ./hardware-configuration.nix
    ];

  boot.loader.systemd-boot.enable = true;
  boot.loader.efi.canTouchEfiVariables = true;

  networking.hostName = "nixwrk";
  networking.networkmanager.enable = true;

  time.timeZone = "America/New_York";
  i18n.defaultLocale = "en_US.UTF-8";

  users.users.hayk = {
    isNormalUser = true;
    home = "/home/hayk";
    extraGroups = [ "wheel" ];
  };

  programs.firefox.enable = true;

  system.copySystemConfiguration = true;
  system.stateVersion = "24.11";
}
```
{{</ details >}}

After some quick search over what each of the relevant lines were responsible for, I realized that I had no fucking clue what I was doing, and had no intuition whatsoever on how internally each of these toggles were doing. Like, sure, if you add magical

```nix
  environment.systemPackages = with pkgs; [
    vim
  ];
```

into the main curly braced scope, the system will, unsurprisingly, install vim which will be available at a rather unusual path `...`.
