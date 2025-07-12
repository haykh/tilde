+++
title = "collections"
fancybox = true
dither = false
extra_scss = ["extra_fonts", "components/font-present"]
+++

## Fonts

For a very long time, fonts have been a passion of mine. I often find myself spending unreasonable amount of time picking just the right ones for the illustrations I make, presentations, or any type of text document where I have that freedom. Just like picking the right color combination, fonts can massively alter the perception of any text adding an invisible dimension and depth to its content. 

Below, I present a collection of fonts I love, which I often use in different contexts. Send ones you think I might like [to my e-mail](mailto:haykh.astro+nicefonts@gmail.com).

<script>
const setFont = (btn, font, id) => {
  const font_low = font.toLowerCase().replaceAll(" ", "-")
  for (let gr of document.getElementsByClassName("font-group")) {
    for (let b of gr.getElementsByTagName("button")) {
      b.classList.remove("active");
    }
  }
  btn.classList.add('active');
  const font_present = document.getElementById(id);
  font_present.classList.remove(...font_present.classList);
  font_present.classList.add('font-present', font_low);
};
</script>

{{< font-present 
      title_fonts="Podkova,Slabo 13px" 
      serif_fonts="EB Garamond,Triptych Roman,Hershey Complex"
      sans_serif_fonts="IBM Plex Sans,Proxima Nova"
      mono_fonts="JetBrains Mono,MonaspaceKr,MonaspaceRn"
      quirky_fonts="Hershey Simplex,Hershey Duplex,xkcd Script"
>}}

<br>

---

## Best scientific visualizations

### Selection criteria

1. Self-explanatory: (almost) no additional caption needed to understand the visualization.
2. Human-made: telescope images and nature photography are not allowed. Simulation images are allowed.
3. Interesting: the visualization is not just a pretty picture or a schematic illustration.
4. Beautiful: the visualization is aesthetically pleasing.

Send candidate submissions [to my e-mail](mailto:haykh.astro+bestscivis@gmail.com).

---

{{< img
  src="images/luminet-bh-enhanced.png" 
  viewable=true
  gallery="vis"
  caption="Image of a spherical black hole with thin accretion disk, [J.P. Luminet, 1979](https://ui.adsabs.harvard.edu/abs/1979A%26A....75..228L/abstract)." 
>}}

---

{{< img
  src="images/SDSS-map.png"
  viewable=true
  gallery="vis"
  caption="Galaxies out to around 2 billion lightyears away. [Figure Credit: M. Blanton and SDSS](https://classic.sdss.org/includes/sideimages/sdss_pie2.html)."
>}}

---

{{< img
  src="images/sun.png"
  viewable=true
  gallery="vis"
  caption="High-resolution spectrum of the Sun 4000 to 7000 angstroms. Courtesy of [N.A.Sharp, NOAO/NSO/Kitt Peak FTS/AURA/NSF](https://solarsystem.nasa.gov/resources/390/the-solar-spectrum/)."
>}}

---

{{< img
  src="images/sunspots.jpg"
  viewable=true
  gallery="vis"
  caption="Group of sun spots and veiled spots. Observed on June 17th 1875 at 7 h. 30 m. A.M. (Plate I from The Trouvelot Astronomical Drawings 1881), [E.L. Trouvelot, 1881](https://digitalcollections.nypl.org/items/510d47dd-e6c3-a3d9-e040-e00a18064a99)."
>}}

--- 

{{< img
  src="images/bh-reconnection.png"
  viewable=true
  gallery="vis"
  caption="General-relativistic collisionless plasma simulation showing the density of positrons near the event horizon of a rotating black hole. [Kyle Parfrey, Alexander Philippov, and Benoît Cerutti, 2019](https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.122.035101)."
>}}
