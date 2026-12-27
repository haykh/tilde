+++
slug = "fluidsim"
title = "Writing your own fluid simulator [or] learning GPGPU the hard way"
date = "2025-12-03"
blog = "devlog"
tags = ["science", "code", "diy", "shaders", "gpu"]
dither = false
draft = true
+++

## Theory

First, let's check out the set of equations we're going to try to tackle. If you don't recognize any of the symbols here, don't worry, we'll go over each of them step by step. Here're the monsters:

```katex
\frac{\partial \rho}{\partial t} = -\nabla\cdot (\rho \bm{u}), \\
\rho\frac{\partial \bm{u}}{\partial t} =
  -\underbrace{
    \rho (\bm{u}\cdot\nabla)\bm{u}
  }_{
    \text{advection}
  }
  -\underbrace{
    \nabla P
  }_{
    \text{pressure}
  } + 
  \underbrace{
    \mu\nabla^2\bm{u}
  }_{
    \text{viscous diffusion}
  } + 
  \underbrace{\bm{F}_{\rm ext}}_{\text{external force}}.
```

Despite these formulas looking quite indimidating at first, in essence, they're telling a simple story. 

The first one, which is called the *continuity equation* is just telling us that the amount of matter is conserved, while the second one, also called the *Navier-Stokes equation* is just the Newton's second law, {{< katex "m\bm{a}=\bm{F}" true />}}, written in a slightly more complicated form. 

> Bold symbols here indicate vectors: {{< katex "\bm{u} = (u_x, u_y, u_z)" true />}}. We will get to what the {{< katex "\nabla" true />}} symbol means in a bit.

First, instead of considering a single body with mass {{< katex "m" true />}}, we consider an infinitessimally small volume of fluid with density {{< katex "\rho" true />}}, and velocity {{< katex "\bm{u}" true />}}. We want to think of a fluid as a continuous medium, so a fluid element at position {{< katex "\bm{x}" true />}} at time {{< katex "t" true />}} will have density {{< katex "\rho(\bm{x},t)" true />}} and density {{< katex "\bm{u}(\bm{x},t)" true />}} -- functions of both space and time. 

Thus, the rate of change in density at a location {{< katex "\bm{x}" true />}} is simply written as a partial derivative {{< katex "\partial \rho/\partial t" true />}}, while the rate of change in velocity, the acceleration, can be written as: {{< katex "\partial\bm{u}/\partial t" true />}}.

> Partial derivatives are just ways to indicate that we consider a change in function's value when varying one parameter, in this case {{< katex "t" true />}}, while keeping the other parameters constant, in this case {{< katex "\bm{x}" true />}}.

The continuity equation is simply a statement about how the amount of matter changes within each fluid element: it's simply stating that the rate of that change {{< katex "\partial \rho/\partial t" true />}} is simply due to the fluid flowing in and out: in other words, if it flows into the neighboring element, the amount should change in the current element. Mathematically, this is written in the form of a divergence of the mass flux: {{< katex "\rho \bm{u}" true />}}.

> The {{< katex "\nabla" true />}} symbol that we use here can be thought of as differential vector operator. A differential operator, is like a function -- it takes another function as an input, does some differentiation on it, and returns the result. Since {{< katex "\nabla" true />}} is a *vector* operator, it returns a vector, the components of which are some operations on the input function. An easy way to write the components of this operator is the following:  {{< katex "\nabla = (\partial/\partial x, \partial / \partial y, \partial / \partial z)" true />}}. 
> If you take a dot product of {{< katex "\nabla" true />}} with any other vector function, the result is just a scalar with each component of {{< katex "\nabla" true />}} applied to each component of the vector function and then summed up:
> ```katex
> \nabla\cdot(\rho\bm{u}) = \frac{\partial \rho u_x}{\partial x} + \frac{\partial \rho u_y}{\partial y} + \frac{\partial \rho u_z}{\partial z},
> ```
> which is also called the *divergence*. Note, that the derivatives are taken from a function {{< katex "\rho u_i" true />}}.


There are a few different ways the velocity of the fluid (at a given position) can be changed. First of all, the fluid has pressure, {{< katex "P(\bm{x},t)" true />}}, and the misbalance of pressure on different sides of the fluid element produces a force. The direction of the force coincides with the gradient of the pressure; and so we can write that force as simply {{< katex "-\nabla P" true />}} (with a negative sign to indicate that the force is directed towards lower pressure).

> If you apply {{< katex "\nabla" true />}} to some scalar function {{< katex "P(\bm{x},t)" true />}}, you get the following vector as an output: 
> $$
> \nabla P = \left(\frac{\partial P}{\partial x},~ \frac{\partial P}{\partial y},~ \frac{\partial P}{\partial z}\right),
> $$
> a vector pointing in the direction of the *gradient* (change) of the function w.r.t. each of the spatial components.

Second, particles in different fluid elements can intermix, and because of that the velocity can effectively "diffuse out." The process is also called viscosity, and the associated force is the viscous diffusion. You can think of it, as a tendency for the velocity in each fluid element to become more similar to those in neighboring fluid elements. In other words, the force that will try to do that equilibration is proportional to the gradient of the gradient of the velocity -- the difference between the velocity of the current fluid element, and the mean velocity in neighboring elements. Conveniently, this can be written as {{< katex "\nabla^2 \bm{u}" true />}}, where the symbol {{< katex "\nabla^2" true />}} is called the Laplace operator. Since this intermixing is an inherent property of the fluid itself which we can't easily measure without modeling each individual particle, we parametrize it using a proportionality constant, {{< katex "\mu" true />}}, also called the *viscosity* of the fluid.

> You can think of the Laplace operator, {{< katex "\nabla^2" true />}}, as the dot product of the regular {{< katex "\nabla" true />}} operator with itself: {{< katex "\nabla^2 = \partial^2/\partial x^2 + \partial^2 / \partial y^2 + \partial^2 / \partial z^2" true />}}, which is a scalar (i.e. returns a scalar function when applied to another scalar function). The result of applying the Laplacian to a vector function, such as {{< katex "\bm{u}" true />}}, is another vector function, the components of which are the sum of second derivatives in all direction for each component of {{< katex "\bm{u}" true />}}: {{< katex "\nabla^2 \bm{u} = (\nabla^2 u_x, \nabla^2 u_y, \nabla^2 u_z)" true />}}, where each of the components: 
> $$
> \nabla^2 u_i = \frac{\partial^2 u_i}{\partial x^2} + \frac{\partial^2 u_i}{\partial y^2} + \frac{\partial^2 u_i}{\partial z^2}.
> $$

The velocity of the given fluid element can also be subject to "external" forces not part of the fluid itself, which we denoted as {{< katex "\bm{F}_{\rm ext}" true />}}.

Finally, we need to remember that we are modeling, well... a fluid... and the fluid has a tendency of flowing. Because of that, the velocity in a given element can also be simply advected away due to the motion of the fluid itself. Basically, each of the components, {{< katex "(u_x, u_y, u_z)" true />}}, will change according to the gradient of each component *in the direction of the velocity*. Mathematically, this gradient in the direction of the velocity is expressed as a dot product: {{< katex "\bm{u}\cdot \nabla" true />}} --- which gives us a *scalar* differential operator which we apply to the velocity itself:  {{< katex "(\bm{u}\cdot \nabla)\bm{u}" true />}}.

> Component-wise, this operation has the following form: 
> ```katex
> (\bm{u}\cdot \nabla)\bm{u} = \left(
> (\bm{u}\cdot \nabla)u_x,~
> (\bm{u}\cdot \nabla)u_y,~
> (\bm{u}\cdot \nabla)u_z
> \right),
> ```
> where each of the components 
> ```katex
> (\bm{u}\cdot \nabla)u_i = u_x\frac{\partial u_i}{\partial x} + u_y\frac{\partial u_i}{\partial y} + u_z\frac{\partial u_i}{\partial z}.
> ```

## Simplifications

Now that we have some basic understanding of how to describe the evolution of the fluid, let's simplify the system a little bit. First of all, we will be considering an *incompressible fluid*, meaning a fluid the density of which is constant in both time and space. This turns out to be a pretty good approximation for most of the liquids we encounter in real life. Immediately, we see that the continuity equation simplifies a lot. In particular, {{< katex "\partial\rho/\partial t = 0" true />}}, and we can take out the density from under the divergence (since it's constant in space), and find

```katex
\nabla\cdot\bm{u} = 0,
```

which is also called the *incompressibility* condition. This formula is basically saying, that, since the density cannot change, anything that flows out from the current fluid element has to be balanced by whatever is flowing in from the neighboring elements and vice versa.

Let's also divide our Navier-Stokes equation by {{< katex "\rho" true />}}:

```katex
\frac{\partial \bm{u}}{\partial t} =
  -(\bm{u}\cdot\nabla)\bm{u}
  -\frac{1}{\rho}\nabla P + 
  \nu\nabla^2\bm{u} +
  \frac{1}{\rho}\bm{F}_{\rm ext},
```

where we also denoted {{< katex "\nu\equiv \mu / \rho" true />}} (also referred to as the *kinematic viscosity*). Since we are free to pick arbitrary units for our calculations (i.e., measure coordinates, time, and velocities in an arbitrary way), let us pick some nominal length, {{< katex "l_0" true />}}, and nominal time {{< katex "t_0" true />}}, which will also give us a nominal velocity {{< katex "u_0\equiv l_0/t_0" true />}} (in the world of numerical schemes, these are often called *fiducial* quantities). We can then rewrite our equation in a dimensionless form using the following substitutions (I'm using the same notation for normalized quantities simplify):

```katex
\nabla\to \frac{1}{l_0}\nabla,~~~\frac{\partial}{\partial t}\to \frac{1}{t_0}\frac{\partial}{\partial t},~~~\bm{u}\to u_0 \bm{u}.
```

to obtain

```katex
\frac{\partial \bm{u}}{\partial t} =
  -(\bm{u}\cdot\nabla)\bm{u}
  -\frac{1}{\rho u_0^2}\nabla P + 
  \frac{\nu}{u_0 l_0}\nabla^2\bm{u} +
  \frac{l_0}{\rho u_0^2}\bm{F}_{\rm ext},
```

Notice, that each individual member in this equation is now dimensionless! We can further introduce simplifying notations to make this even more dimensionless. Notice, that the dimensionality of pressure is secretely the same as {{< katex "\rho u_0^2" true />}} which is twice the kinetic energy density (nominal). Further, {{< katex "l_0 \bm{F}_{\rm ext}" true />}} is the work per unit volume performed by an external force over the distance {{< katex "l_0" true />}} which is then divided by the nominal kinetic energy density. Even better, the ratio {{< katex "\mathrm{Re}\equiv u_0 l_0 / \nu" true />}} is a dimensionless number called the *Reynolds number*, and can be conveniently used to parametrize how viscous our fluid is (low values of {{< katex "\mathrm{Re}" true />}} correspond to highly viscous fluids). Perfect! now let's introduce our final set of notations, by measuring the pressure {{< katex "P" true />}} in units of nominal kinetic energy density (we put the density inside {{< katex "\nabla" true />}}, since we assume it to be constant), and the external force, in units of {{< katex "\rho u_0^2 / l_0" true />}}. We finally arrive at a fully dimensionless expression for the Navier-Stokes equation of an incompressible fluid:

```katex
\frac{\partial \bm{u}}{\partial t} =
  -(\bm{u}\cdot\nabla)\bm{u}
  -\nabla p + 
  \mathrm{Re}^{-1}\nabla^2\bm{u} +
  \bm{f},
```

where {{< katex "p \equiv P / \rho u_0^2" true />}}, and {{< katex "\bm{f} \equiv \bm{F}_{\rm ext} l_0 / \rho u_0^2" true />}}. Ok, now let's get rid of these {{< katex "\nabla" true />}}'s and write down everything in terms of explicit components and partial derivatives. We will be working in 2D, so we only need to worry about two components, and while we're at it, let's simplify our life with indices by introducing {{< katex "u\equiv u_x" true />}}, and {{< katex "v\equiv u_x" true />}}.

Then we can rewrite the two components of our equation explicitly:

```katex
\frac{\partial u}{\partial t} = -\left(
  u\frac{\partial u}{\partial x} + v\frac{\partial u}{\partial y}
\right) -
\frac{\partial p}{\partial x} + 
\mathrm{Re}^{-1}\left( 
\frac{\partial^2 u}{\partial x^2} + \frac{\partial^2 u}{\partial y^2}
\right) + f_x, \\
\frac{\partial v}{\partial t} = -\left(
  u\frac{\partial v}{\partial x} + v\frac{\partial v}{\partial y}  
\right) -
\frac{\partial p}{\partial y} + \mathrm{Re}^{-1}\left( 
\frac{\partial^2 v}{\partial x^2} + \frac{\partial^2 v}{\partial y^2}
\right) + f_y.
```

Neat, now we're ready to solve this bad boy numerically!

## Numerical scheme

Before formulating the scheme, let's think about how exactly the evolution of the fluid velocities would happen. There are two equations we need to satisfy, the Navier-Stokes equation, and the incompressibility condition: {{< katex "\nabla\cdot\bm{u} = 0" true />}}. Notice, that there is no evolution equation on the pressure; you can think of it as being an auxiliary property of the fluid, which will change over time and space in such a way to ensure incompressibility is not violated. Thus, our hope is that by reconstructing the pressure in a very specific way we can automatically satisfy the incompressibility condition without actually having to solve any additional equation. 

Ok now how do we solve this thing numerically?

There are countless of different ways of doing it, some solutions have better qualities than others at a cost of efficiency (some references: [Harlow, & Welch (1965)](https://www.cs.rpi.edu/~cutler/classes/advancedgraphics/S10/papers/harlow_welch.pdf), [Rogers+ (1986)](https://ntrs.nasa.gov/api/citations/19870002531/downloads/19870002531.pdf), [Chorin (1997)](https://math.berkeley.edu/~chorin/chorin67.pdf), [Kocharina, & Chirkov (2026)](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5201324)). In our case, we will rely on the so-called operator splitting (or Chorin projection) scheme. Here's roughly how it goes. 

First, we split our space into discrete cells; I will assume that the cells have some sizes in {{< katex "x" true />}} and {{< katex "y" true />}}: {{< katex "\Delta x" true />}}, {{< katex "\Delta y" true />}}. This means, that the bottom left corner of a cell with indexes {{< katex "(i,~j)" true />}} will be located at a position: {{< katex "(x_i,~y_j) = (i\Delta x,~j\Delta y)" true />}}. We will also advance in discrete timesteps separated by an interval of {{< katex "\Delta t" true />}}, meaning that each timestep will describe the condition of our fluid at time {{< katex "t_n = n \Delta t" true />}} (where {{< katex "n" true />}} is a positive whole number).

We will keep track of the pressure at each timestep {{< katex "n" true />}} for each cell {{< katex "(i,~j)" true />}} in the center, denoting:

```katex
p^{i+1/2,~j+1/2;~n} \equiv p(x_i+\Delta x/2,~y_j + \Delta y/2;~t_n).
```

Instead of keepin track of the velocities in the same location, turns out it is more convenient to stagger them, storing the values on the edges of each cell:

```katex
u^{i,~j+1/2;~n} \equiv u(x_i,~y_j + \Delta y/2;~t_n),\\
v^{i+1/2,~j;~n} \equiv v(x_i + \Delta x/2,~y_j;~t_n).
```

Here's what it looks like:

{{< img
  src="images/fig1.png"
  alt="fig1"
  width="60%"
>}}

There is a reason why it makes sense to discretize it this way, and we will get back to it, but for now let's talk about timestepping. 

### Time discretization

As mentioned, we will be using the so-called Chorin projection method, which splits the update of the velocity into two parts. First, we ignore the pressure term and find an intermediate velocity, which we will denote as {{< katex "u^*" true />}}, and {{< katex "v^*" true />}}, using an explicit forward scheme:

```katex
\frac{u^*-u^n}{\Delta t} = -\left(
  u^n\frac{\partial u^n}{\partial x} + v^n\frac{\partial u^n}{\partial y}
\right) +
\mathrm{Re}^{-1}\left( 
\frac{\partial^2 u^n}{\partial x^2} + \frac{\partial^2 u^n}{\partial y^2}
\right) + f_x, \\
\frac{v^*-v^n}{\Delta t} = -\left(
  u^n\frac{\partial v^n}{\partial x} + v^n\frac{\partial v^n}{\partial y}  
\right) + \mathrm{Re}^{-1}\left( 
\frac{\partial^2 v^n}{\partial x^2} + \frac{\partial^2 v^n}{\partial y^2}
\right) + f_y.
```

We will then use pressure (nominally, at time {{< katex "t_{n+1}" true />}}) to find the velocity at a new timestep:

```katex
\frac{u^{n+1}-u^*}{\Delta t} = -\frac{\partial p^{n+1}}{\partial x}, \\
\frac{v^{n+1}-v^*}{\Delta t} = -\frac{\partial p^{n+1}}{\partial y}.
```

Where do we get the {{< katex "p^{n+1}" true />}}? Now remember, our goal is to make sure that the divergence of the velocity at {{< katex "t_{n+1}" true />}} is zero. As of this point, the divergence of the intermediate velocity, {{< katex "\bm{u}^*\equiv (u^*, v^*)" true />}} is, in general, not zero. So to get the proper pressure to correct for it, we can take the divergence of the equations above, assuming that {{< katex "\nabla\cdot\bm{u}^{n+1}=0" true />}}. We then get a parabolic Poisson's equation on the pressure:

```katex
\nabla^2 p^{n+1} = \frac{1}{\Delta t}\nabla\cdot \bm{u}^*.
```

So in short, the time-stepping scheme advances in the following way:

1. We first find the intermediate velocity using the explicit scheme ignoring the pressure.
2. We then solve the Poisson's equation on pressure using the intermediate velocity.
3. Then we correct the velocity using the newly found pressure to make the resulting velocity field divergence free.

### Spatial discretization

We can now discretize the derivatives for step (1), and write down the equation for the unknown intermediate velocity components (all terms are taken at time {{< katex "t_{n}" true />}}):

```katex
\frac{{\color{cyan}u^{*~i,~j+1/2}} - u^{i,~j+1/2}}{\Delta t} = -
  \left(
    u^{i,~j+1/2} \mathcal{D}_x^{i,~j+1/2}(u)+
    \tilde{v}^{i,~j+1/2} \mathcal{D}_y^{i,~j+1/2}(u)
  \right)
+ \mathrm{Re}^{-1} \mathcal{L}^{i,~j+1/2}(u)
+ f_x, \\
\frac{{\color{cyan}v^{*~i+1/2,~j}} - v^{i+1/2,~j}}{\Delta t} =
-\left(
    \tilde{u}^{i+1/2,~j} \mathcal{D}_x^{i+1/2,~j}(v) +
    v^{i+1/2,~j} \mathcal{D}_y^{i+1/2,~j}(v)
  \right)
+ \mathrm{Re}^{-1} \mathcal{L}^{i+1/2,~j}(u) 
+ f_y.
```

Where we used shorthand notations for the central derivatives and the laplacians (moving forward, let's assume  {{< katex "\Delta x=\Delta y \equiv h" true />}}):

```katex
\mathcal{D}_x^{i,~j}(a)\equiv \frac{a^{i+1,~j}-a^{i-1,~j}}{2h},\\
\mathcal{D}_y^{i,~j}(a)\equiv \frac{a^{i,~j+1}-a^{i,~j-1}}{2h},\\
\mathcal{L}^{i,~j}(a)\equiv \frac{a^{i+1,~j}+a^{i-1,~j}+a^{i,~j+1}+a^{i,~j-1}-4a^{i,~j}}{h^2}.
```

Note, that there are quantities with a tilde {{< katex "\tilde{u}" true />}}, and {{< katex "\tilde{v}" true />}} --- these are not stored in proper places, and have to be interpolated from the know values:

```katex
\tilde{u}^{i+1/2,~j} \equiv \frac{1}{4}\left(
  u^{i,~j+1/2} + u^{i+1,~j+1/2} + u^{i,~j-1/2} + u^{i+1,~j-1/2}
\right),\\
\tilde{v}^{i,~j+1/2} \equiv \frac{1}{4}\left(
  v^{i+1/2,~j} + v^{i+1/2,~j+1} + v^{i-1/2,~j} + v^{i-1/2,~j+1}
\right).
```

The corrector step is discretized trivially, because of our choice of storing pressures half-staggered w.r.t. the velocities:

```katex
\frac{{\color{cyan}u^{i,~j+1/2;~n+1}}-u^{*~i,~j+1/2}}{\Delta t} = - \frac{p^{i+1/2,~j+1/2} - p^{i-1/2,~j+1/2}}{h},\\
\frac{{\color{cyan}v^{i+1/2,~j;~n+1}}-v^{*~i+1/2,~j}}{\Delta t} = - \frac{p^{i+1/2,~j+1/2} - p^{i+1/2,~j-1/2}}{h},\\
```

Where the pressures are nominally assumed to be at {{< katex "n+1" true />}} (even though at this point it really doesn't matter, since the pressure is just used for the correction of incompressibility). And finally, for the Poisson step we simply have:

```katex
\frac{p^{i+3/2,~j+1/2} + p^{i-1/2,~j+1/2} + p^{i+1/2,~j+3/2} + p^{i+1/2,~j-1/2} - 4 {\color{cyan}p^{i+1/2,~j+1/2}}}{h^2}=\frac{1}{\Delta t}\frac{u^{*~i+1,~j+1/2}- u^{*~i,~j+1/2} + v^{*~i+1/2,~j+1}- v^{*~i+1/2,~j}}{h},\\
```

In all these equations, I highlighted the unknown terms with the <em style="color:cyan">cyan</em>; for the Poisson's case, we will be solving the equation iteratively.

### Boundary conditions

We will impose very simple boundary conditions on our walls. First of all, since nothing can flow into and out of the walls, the normal component of the velocity has to be zero: {{< katex "\bm{u}\cdot\hat{\bm{n}} = 0" true />}}, where {{< katex "\hat{\bm{n}}" true />}} is a normal vector to the wall. This also implies that the pressure gradient in the direction of the wall is zero, or {{< katex "\partial p/\partial \hat{\bm{n}}=0" true />}}. Furthermore, we will impose a no-slip condition, by requiring that the velocity component parallel to the wall vanishes. Since the parallel components are not stored, we will instead assume the interpolated value is zero, yielding that the sum of components of the neighboring velocity components is zero. For instance, for the vertical wall at {{< katex "i=i_L" true />}} (where {{< katex "i_L" true />}} is the index of the cell touching the left wall):

```katex
v^{i_L+1/2,~j}+v^{i_L-1/2,~j} = 0.
```
