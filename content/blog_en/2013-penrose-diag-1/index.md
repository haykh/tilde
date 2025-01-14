+++
slug = "penrose-diagrams-pt1"
title = "Penrose diagrams - quick review [part 1]"
date = "2013-11-27"
blog = "blog:en"
tags = ["science", "physics"]
dither = false
+++

This post is aimed for a little bit advanced reader, though those who have at least any interest towards theoretical physics will find it interesting and rather useful. Here I'm going to introduce an interesting physics apparatus called Penrose diagrams, which is intensively used in general theory of relativity and especially in black hole thermodynamics. As I didn't find any quick and detailed explanation, once I really required it, I now decided to write a brief review on how to derive and use right this pretty necessary stuff.

{{< img
  src="images/pic1.webm"
  alt="pic1"
  width="60%"
>}}

## Schwarzschild Black Hole & Kruskal-Szekeres Coordinates

Let's first define what a black hole is. Of course, speaking lyrically, black hole (BH) is a physical object so dense that even light can't escape. BH has several parameters: mass {{< katex "M" true />}}, angular momentum {{< katex "J" true />}} and charge {{< katex "Q" true />}}; and there is a Hawking theorem which states that no additional parameters are demanded to describe physical properties of the BH. For more advanced ones, BH is a special solution (for a Schwarzschild case – spherically symmetric solution) of Einstein's equation. Further in our consideration we will take BH with {{< katex "J=0" true />}} and {{< katex "Q=0" true />}}, nonrotating and uncharged. This is the so-called Schwarzschild black hole, and the solution of Einstein's equation (Schwarzschild metric) in spherical coordinates is given by the following equation:

```katex
\mathrm{d}s^2 = \left(1-\frac{r_g}{r}\right)\mathrm{d}t^2-\left(1-\frac{r_g}{r}\right)^{-1}\mathrm{d}r^2-r^2\mathrm{d}\Omega^2
```

Here and further I put {{< katex "c=1" true />}}, {{< katex "r_g=2GM" true />}} ({{< katex "M" true />}} – physically, is the mass of BH). One can notice, that metric has singularity on a particular coordinate {{< katex "r=r_g" true />}}. If you consider radial motion, hence put 0 on the right side where angular components of the metric are, you will find out that when passing through the {{< katex "r_g" true />}} the sign by time component and radial component invert. Speaking in a physical way, this means that time and space somehow exchange their roles inside this {{< katex "r_g" true />}} (which is also called the gravitational radius, or the BH event horizon). However, it should be mentioned, that a freely falling observer would not experience any kind of singularity in terms of gravitational force on {{< katex "r=r_g" true />}}. But if you try to hang an astronaut from a distant spaceship and try to slowly bring him closer to the horizon, you'll notice that the tension of the string is getting higher and higher until string finally breaks, when you get too close to the horizon. And one can easily obtain from general thoughts, that there are no physical trajectories going out of the event horizon.

So more accessibly, you cannot get out of the event horizon of the black hole once you get inside. Moreover, once your r coordinate gets less than {{< katex "r_g" true />}}, you cannot stop the r coordinate from the decrease, which means you cannot prevent your falling to the center of the BH ('cannot' means you'd require infinite energies or superluminal velocities). One way to demonstrate more visually these assertions is to do a convenient coordinates transformation, just to get things more visual. Those who are not familiar to coordinate transformations can skip this part, as it's not so important to understand the further story. This convenient (conformal) transformation leads to Kruskal-Szekeres coordinates:

```katex
r>r_g:~
\begin{cases}
V&=&(\frac{r}{r_g}-1)^{1/2}e^{r/2r_g}\sinh{\frac{t}{2r_g}}\\
U&=&(\frac{r}{r_g}-1)^{1/2}e^{r/2r_g}\cosh{\frac{t}{2r_g}}
\end{cases}
```

```katex
r_g>r>0:~
\begin{cases}
V&=&(1-\frac{r}{r_g})^{1/2}e^{r/2r_g}\cosh{\frac{t}{2r_g}}\\
U&=&(1-\frac{r}{r_g})^{1/2}e^{r/2r_g}\sinh{\frac{t}{2r_g}}
\end{cases}
```

Angular coordinates are not taken into consideration for simplicity. As one can notice, the point representing the center of the BH {{< katex "r=0" true />}}, is transferred into (shaded) hyperbola, as in this case ({{< katex "r=0" true />}}) {{< katex "V^2-U^2=1" true />}}. And the event horizon {{< katex "r=r_g" true />}} is {{< katex "V^2=U^2" true />}} in new coordinates. So the black hole in Kruskal-Szekeres coordinates will look like a picture above (in {{< katex "V" true />}}-{{< katex "U" true />}} coordinates).

The shaded area effectively represents the center of the BH, two straight lines, {{< katex "U=V" true />}} and {{< katex "U=-V" true />}}, are the event horizons in the timelike 'past' and timelike 'future' (we'll discuss further what timelike 'past' and 'future' mean). One should also notice, that the part of this diagram that is lower than {{< katex "U=-V" true />}} line has no physical meaning, as it is not causally connected to the upper side of {{< katex "U=-V" true />}}. The blue hyperbolas running in the animation are the trajectories representing {{< katex "r=const" true />}}.

At first, it would be complicated to understand how this stuff works and how to "read" this diagram, but with time, you would get on with it. Just try to remember that this diagram takes into account not only spatial coordinates but the time-coordinate as well, so the point on this diagram is a particular point in the space at a particular moment of time. Thus you cannot get to, say, given point B from an arbitrary point A, by the same as you can time-travel only and only forward and you're not allowed to move faster than the speed of light. So, for example, if you consider a particle or an astronaut in the red point (on pic below), the only available space-time points that he can ever reach are shaded in red, no matter how hard he tries or how long he waits.

{{< img
  src="images/pic2.png"
  alt="pic2"
  width="60%"
>}}

This is the so-called causality principle (or the light cone), which means, that the whole "life" of the particle in the red point is restricted by the red shaded area. How sad, isn't it? But let's review now a more interesting possible motion of the particle that is inside the BH horizon. As seen on the picture below (purple point and cone), the possible trajectories inside the BH are pretty restricted, as any kind of trajectory leads to the ultimate falling to the center of the BH for a finite time (finiteness of fall time simply means that the length of the trajectory is finite in terms of {{< katex "U" true />}}-{{< katex "V" true />}} coordinates). So once you're inside the black hole, you're pretty much doomed to hit the singularity after some period of time. One should also keep in mind, that once particle moves from purple point even infinitesimally, it would then have a new 'purple' light cone that restricts its further motion.

{{< img
  src="images/pic3.png"
  alt="pic3"
  width="60%"
>}}

## Hyperbolic Tangent Transformation

Now let's forget for a little while about our black hole, and just review a kind of coordinate transformation that we'll require later in our analysis. Imagine an arbitrary light trajectory {{< katex "r(t)" true />}} in an empty space (straight line), that is characterized by a parameter {{< katex "b" true />}}, called aiming parameter<sup id="a1">[[1]](#f1)</sup>.

{{< img
  src="images/pic4.png"
  alt="pic4"
  width="60%"
>}}

The motion of, say, photon with the speed of light along this trajectory can be represented in {{< katex "t" true />}}-{{< katex "r" true />}} coordinates by the plot below. Two curves – purple and blue – represent two kinds of trajectories with {{< katex "b=0" true />}}, and nonzero {{< katex "b" true />}} (here we assume that at {{< katex "t=0" true />}} light passes through the closest point from coordinate origin). Thus the intersection of light trajectory ('blue' and 'purple') with {{< katex "r" true />}} coordinate axis is the {{< katex "(b,0)" true />}} point. The equation of light trajectory with arbitrary {{< katex "b" true />}} is represented on a plot.

{{< img
  src="images/pic5.png"
  alt="pic5"
  width="60%"
>}}

Now we want to do a coordinate transformation {{< katex "T^+=t+r" true />}} and {{< katex "T^-=t-r" true />}}, the new coordinate axes are represented above in red. These new coordinates are called the lightlike coordinates, as light moves along them in 4-dimensional space (if {{< katex "b=0" true />}}). The one bad thing for these coordinates is that we can't really represent the infinity on our plot, thus it's not quite convenient to use them and we want to conformally<sup id="a2">[[2]](#f2)</sup> transform and squeeze our infinity into something limited, hence representable on the plot. The good function we may use for this purpose is a hyperbolic tangent that transforms the {{< katex "x" true />}} from {{< katex "-\infty" true />}} to {{< katex "\infty" true />}}, to the {{< katex "\tanh{x}" true />}} interval {{< katex "-1" true />}} to {{< katex "1" true />}}. And for every single {{< katex "y=\tanh{x}" true />}} there is only one {{< katex "x=\tan^{-1}{x}" true />}}.

{{< img
  src="images/pic6.png"
  alt="pic6"
  width="60%"
>}}

So we do a tanh transformation {{< katex "U^+=\tanh{T^+}" true />}} and {{< katex "U^-=\tanh{T^-}" true />}} (surely, we could have used an arctan transformation, that is also restricted between {{< katex "-\pi/2" true />}} and {{< katex "\pi/2" true />}}, so one should keep in mind that there's nothing special with {{< katex "\tanh" true />}}, it's just a function that is usually used). And now we're happy, because in this coordinates we can visually represent the infinity on our plot.

Here we have several important things to notice on our diagram. Our infinity is now smudged along the frame line having two timelike infinities and two spacelike infinities. The vertical curves on a picture represent {{< katex "r=const" true />}} trajectories (eternal spheres), the horizontal ones are {{< katex "t=const" true />}}, 'spatial' hyperspheres. So what we've done is we squished the spatial and time infinities into points and mapped all the infinite four-dimensional space-time into a finite region (very similar as in complex analysis we squish complex infinity which with the help of Riemann sphere). In our new coordinates, light rays come out along diagonal lines as represented below, thus we also have two lightlike infinities ('past' and 'future'). This process of squeezing everything in a finite region is called "compactification", or making a Carter-Penrose diagram.

{{< img
  src="images/pic7.png"
  alt="pic7"
  style="background-color:white;"
  width="60%"
>}}

---

<b id="f1">[1]</b> Of course this parameter has no physical meaning, as you can always put your coordinate origin wherever you wish. [↩](#a1)

<b id="f2">[2]</b> Here 'conformally' just means, that for a transformation {{< katex "f(x)" true />}}, for every {{< katex "f(x)" true />}} there is only one {{< katex "x=f(x)" true />}}. [↩](#a2)
