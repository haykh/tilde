+++
slug = "manual-for-genrel_m"
title = "Manual for the `genrel.m` library"
date = "2013-11-20"
blog = "devlog"
tags = ["science", "physics", "code"]
+++

This library contains the full package of Wolfram Mathematica commands to work with the mathematical apparatus of general theory of relativity. It is an open source library and can be downloaded from [here](files/GenRel.m).

> Russian manual can be found [here](files/GenRel_manual.pdf).

{{< img
  src="images/pic1.jpeg"
  alt="pic1"
  width="50%"
  nodither=true
>}}

First one needs to import this library by using:

```mathematica
Get["full/path/to/GenRel.m"]
```

or simply:

```mathematica
<< full/path/to/GenRel.m
```

The following text should appear after that:

```mathematica
"GenRel functions are: IMetric, Christoffel, ChristoffelCmp, RiemannCmp,
Riemann, Ricci, SCurvature, EinsteinTensor, SqRicci, SqRiemann."

Enter helpGenRel for this list of funcions
```

These are all the functions represented in this library.

Ok, first, one should introduce the coordinate frame, i.e., in case of spherical coordinates:

```mathematica
coord = {t, r, \[Theta], \[Phi]};
```

The `coord` name is of course not important, it's just a notation for this particular list of the format `{*, *, *, *}`.

Next we should define the metric tensor - usually square {{< katex "n\times n" true />}} matrix (i.e.  {{< katex "4\times 4" true />}}) consisted of the components of metric tensor:

```mathematica
metric = { {-1,0,0,0}, {0,1,0,0}, {0,0,1,0}, {0,0,0,1} };
```

Or for diagonal matrix we may also use:

```mathematica
metric = DiagonalMatrix[{-1, 1, 1, 1}];
```

Again the `metric` name is not so important here. We now can calculate all the necessary functions and parameters for our geometry.

- inverse metric tensor:
```mathematica
IMetric[metric]
```
- Christoffel coefficients in the for of multidimensional list:
```mathematica
Christoffel[metric,coord]
```
- nonzero components of `Г[1,2,3]`:
```mathematica
ChristoffelCmp[metric,coord]
```
- nonzero components for the Riemann tensor `R[1,2,3,4]`:
```mathematica
RiemannCmp[metric,coord]
```
- Riemann tensor itself:
```mathematica
Riemann[metric, coord]
```
- Ricci tensor:
```mathematica
Ricci[metric,coord]
```
- scalar curvature:
```mathematica
SCurvature[metric,coord]
```
- Einstein tensor:
```mathematica
EinsteinTensor[metric,coord]
```
- square of Ricci tensor's norm:
```mathematica
SqRicci[metric,coord]
```
- square of Riemann tensor's norm:
```mathematica
SqRiemann[metric,coord]
```

### Example

As an example we can consider the RWJ-metrics for a homogeneous and isotropic universe in spherical coordinates:
```katex
ds^2=-c^2\mathrm{d}t^2 + a^2(t)\left[\frac{\mathrm{d}r^2}{1-kr^2}+r^2\left(\mathrm{d}\theta^2 + \sin^2{\theta}\mathrm{d}\phi^2\right)\right]
```

Let's first import our library, define the coordinate reference frame and metric:

```mathematica
<< GenRel.m

sph={t,r,\[Theta],\[Phi]};

met=DiagonalMatrix[{-c^2,a[t]^2/(1-k r^2),a[t]^2 r^2,a[t]^2 r^2 Sin[\[Theta]]^2}];

(* comment:  a[t] - scalar factor, k - curvature parameter *)

met // MatrixForm (* comment: this will display metric in matrix form *)
```

Now we can easily obtain nonzero components of Christoffel tensor for our metric:

```mathematica
ChristoffelCmp[met,sph]
```

We can also get the Ricci tensor and the scalar curvature:

```mathematica
Ricci[met,sph] //MatrixForm

SCurvature[met,sph] //Expand

(* comment: 'Expand' separates factors *)
```

## Comments

By typing `helpGenRel` one can get the whole list of functions. The command `?FunctionName` (e.g. `?Christoffel`) gives the definition of the function.

Greek letters can be entered by using: `Esc + ? + Esc` without plus signs. I.e. `Esc + a + Esc` (without spaces) gives us {{< katex "\alpha" true />}}.
