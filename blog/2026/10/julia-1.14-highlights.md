+++
mintoclevel = 2
maxtoclevel = 3
title = "Julia 1.14 Highlights"
authors = "The Julia contributors"
published = "17 October 2026"
rss_pubdate = Date(2026, 10, 17)
rss = """Highlights of the Julia 1.14 release."""
+++

Julia version 1.14 has been released. Many significant improvements that have been worked on for a long time managed to land in this release. We want to thank all the contributors to this release and all the testers who helped find regressions and issues in the pre-releases. Without you, this release would not have been possible.

The full list of changes can be found in the [NEWS file](https://github.com/JuliaLang/julia/blob/release-1.14/NEWS.md), but here we'll give a more in-depth overview of some of the release highlights.

\toc

## Latency improvements

A significant amount of work was put into improving the latency of Julia in this release. Some of the bigger improvements are listed here, but there have also been a large number of 1%-fixes that together do some significant damage to Julia's latency.

### Latency numbers

Before describing any particular change, we first give the raw numbers for various metrics of Julia latency. The chart below shows the time to start Julia, and the time per task for precompiling the packages, loading them, and the first call in a fresh process with an empty (*cold*) and populated (*warm*) native code cache, as a geometric mean over the tasks of the [TTFX suite](https://github.com/tecosaur/Julia-TTFX-Snippets) that work on all versions. The numbers were measured with [this script](/assets/blog/2026-1.14-highlights/ttfx_latency.jl). *1.14+opt* is the [optimized build](#build_variants) of 1.14. Use the buttons to pick a platform, and switch from the geometric mean to every task to see the numbers of each task.

~~~
<figure class="jllat" aria-label="Latency of Julia 1.10, 1.13 and 1.14 on the TTFX suite">
<style>
.jllat{--s1:#2a78d6;--s2:#eb6834;--s3:#1baf7a;--s4:#eda100;--tx:#0b0b0b;--tx2:#52514e;--bd:#d6d5d0;--grid:#ecebe7;--sel:#f0efec;--bg:#fff;--tip:#fff;margin:1.5em 0;font-size:0.9rem;position:relative}
[data-theme="dark"] .jllat{--s1:#3987e5;--s2:#d95926;--s3:#199e70;--s4:#c98500;--tx:#f0efec;--tx2:#c3c2b7;--bd:#555;--grid:#33334a;--sel:#2a2a3e;--bg:#1a1a2e;--tip:#2a2a3e}
.jllat .ctl{margin-bottom:12px;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center}
.jllat .grp{display:flex;flex-wrap:wrap;gap:6px}
.jllat .ctl button{font:inherit;font-size:0.85rem;color:var(--tx2);background:transparent;border:1px solid var(--bd);border-radius:999px;padding:3px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.jllat .ctl button[aria-pressed="true"]{color:var(--tx);background:var(--sel);border-color:var(--tx2)}
.jllat .lg{display:flex;flex-wrap:wrap;gap:4px 16px;margin-bottom:8px;color:var(--tx2)}
.jllat .lg span{display:inline-flex;align-items:center;gap:6px}
.jllat .lg i,.jllat .tt i{width:9px;height:9px;border-radius:50%;display:inline-block}
.jllat .panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:4px 28px}
.jllat .panels.all{display:block}
.jllat h4{font-size:0.95rem;font-weight:600;margin:14px 0 6px;color:var(--tx)}
.jllat .row{display:grid;grid-template-columns:4.2em 1fr;align-items:center;gap:8px;margin:6px 0}
.jllat .v{color:var(--tx2);font-variant-numeric:tabular-nums;text-align:left;white-space:nowrap}
.jllat .track{display:flex;align-items:center;gap:8px;min-width:0}
.jllat .bar{display:block;height:20px;border-radius:0 4px 4px 0;transition:width .3s}
.jllat .tot{color:var(--tx);font-variant-numeric:tabular-nums;white-space:nowrap}
.jllat .tot small{color:var(--tx2);font-size:0.8rem;margin-left:4px}
.jllat .drow{display:grid;grid-template-columns:minmax(7em,15em) 1fr;align-items:center;gap:10px;height:20px}
.jllat .drow:hover{background:var(--sel)}
.jllat .tn{font-size:0.8rem;color:var(--tx2);padding-left:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.jllat .dt{position:relative;height:100%;margin-right:8px}
.jllat .dt .g{position:absolute;top:0;bottom:0;width:1px;background:var(--grid)}
.jllat .dt .rg{position:absolute;top:50%;height:2px;margin-top:-1px;background:var(--bd)}
.jllat .dt b{position:absolute;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;box-shadow:0 0 0 1.5px var(--bg)}
.jllat .ax{height:1.4em;color:var(--tx2);font-size:0.75rem;font-variant-numeric:tabular-nums}
.jllat .ax span{position:absolute;bottom:0;transform:translateX(-50%);white-space:nowrap}
.jllat .tt{position:absolute;pointer-events:none;background:var(--tip);color:var(--tx);border:1px solid var(--bd);border-radius:6px;padding:6px 8px;font-size:0.8rem;box-shadow:0 2px 8px rgba(0,0,0,.15);display:none;white-space:nowrap;z-index:5;font-variant-numeric:tabular-nums}
.jllat .tt div{display:flex;align-items:center;gap:6px}
.jllat .tt small{color:var(--tx2)}
.jllat figcaption{color:var(--tx2);font-size:0.85rem;margin-top:10px}
</style>
<div class="ctl"><div class="grp os" role="group" aria-label="Platform"></div><div class="grp view" role="group" aria-label="View"></div><div class="grp met" role="group" aria-label="Measurement"></div></div>
<div class="lg"></div>
<div class="panels"></div>
<div class="tt"></div>
<figcaption></figcaption>
<script src="/assets/blog/2026-1.14-highlights/ttfx-latency-linux-x86_64.js"></script>
<script src="/assets/blog/2026-1.14-highlights/ttfx-latency-macos-aarch64.js"></script>
<script src="/assets/blog/2026-1.14-highlights/ttfx-latency-windows-x86_64.js"></script>
<script>
(function(){
var f=document.currentScript.parentNode;
var D=window.TTFX_LATENCY||{};
var M=["Precompile","Load","First call, cold cache","First call, warm cache"];
var MS=["Precompile","Load","First call, cold","First call, warm"];
// all: show every task instead of the geometric mean.
var os=Object.keys(D)[0],all=false,met=0;
var P=f.querySelector(".panels"),cap=f.querySelector("figcaption"),lg=f.querySelector(".lg"),tt=f.querySelector(".tt");
// Rows of a task's data: [label, values, color].
function rows(d){var R=[],c=1;for(var v in d.std){R.push([v,d.std[v],"var(--s"+c++ +")"]);if(d.opt[v])R.push([v+"+opt",d.opt[v],"var(--s"+c++ +")"])}return R}
function btn(g,k,html,set){var b=document.createElement("button");b.type="button";b.innerHTML=html;b.dataset.k=k;b.onclick=function(){set(k);draw()};f.querySelector(g).appendChild(b)}
Object.keys(D).forEach(function(o){btn(".os",o,o,function(k){os=k})});
MS.forEach(function(m,i){btn(".met",i,m,function(k){met=+k})});
if(Object.keys(D).every(function(o){return D[o].per})){
  btn(".view","mean","Geometric mean",function(){all=false});btn(".view","all","Every task",function(){all=true})}
function name(t){return t.replace("/",": ").replace(/[-_]+/g," ")}
function fmt(x){return x>=10?x.toFixed(1)+" s":x>=0.1?x.toFixed(2)+" s":x.toFixed(3)+" s"}
function rel(v,x,base){return v.indexOf("1.14")!=0?"":" <small>"+(x>=base?"+":"−")+Math.abs(Math.round(100*(x/base-1)))+"% vs 1.13</small>"}
var ver="for Julia 1.10.14, 1.13.5 and 1.14.0-rc2.";
// A platform's data can carry a "note" that is appended to the caption.
function note(){return D[os].note?" "+D[os].note:""}
function draw(){
  f.querySelectorAll(".os button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.k==os)});
  f.querySelectorAll(".met button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.k==met)});
  f.querySelectorAll(".view button").forEach(function(b){b.setAttribute("aria-pressed",(b.dataset.k=="all")==all)});
  f.querySelector(".met").style.display=all?"":"none";
  P.classList.toggle("all",all);
  lg.style.display=all?"":"none";
  if(all)return drawAll();
  var d=D[os],h="";
  // One panel per metric; get(x) picks the metric out of a platform's data (shaped like d.std/d.opt per build).
  function panel(m,get){
    var x=get(d);if(!x)return;
    // Scale each metric over all platforms and builds so switching does not rescale.
    var max=0;for(var o in D){var y=get(D[o]);if(y)["std","opt"].forEach(function(b){for(var v in y[b])max=Math.max(max,y[b][v])})}
    var base=x.std["1.13"];
    h+="<div><h4>"+m+"</h4>";
    rows(x).forEach(function(r){var val=r[1];
      h+='<div class="row"><span class="v">'+r[0]+'</span><div class="track"><b class="bar" style="width:calc((100% - 8.5em) * '+(val/max).toFixed(4)+');background:var(--s1)"></b><span class="tot">'+fmt(val)+rel(r[0],val,base)+'</span></div></div>'});
    h+="</div>"}
  function pick(i){return function(e){var r={std:{},opt:{}};["std","opt"].forEach(function(b){for(var v in e[b])r[b][v]=e[b][v][i]});return r}}
  panel("Startup",function(e){return e.startup});
  M.forEach(function(m,i){panel(m,pick(i))});
  P.innerHTML=h;
  cap.innerHTML="Geometric mean over the "+D[os].tasks+" TTFX tasks that work on all versions, on "+os+" ("+D[os].cpu+"), "+ver+(d.startup?" Startup is the time of <code>julia -e ''</code>, the same for every task.":"")+note();
}
// Every task: one row per task with a dot per build, on a log scale.
function drawAll(){
  var per=D[os].per,ts=Object.keys(per);
  // The scale spans the metric over all platforms, so switching platform does not rescale.
  var lo=Infinity,hi=0;
  for(var o in D)for(var t in D[o].per||{})rows(D[o].per[t]).forEach(function(r){lo=Math.min(lo,r[1][met]);hi=Math.max(hi,r[1][met])});
  var a=Math.log10(lo),b=Math.log10(hi),pad=(b-a)*0.03;a-=pad;b+=pad;
  function x(v){return (100*(Math.log10(v)-a)/(b-a)).toFixed(2)+"%"}
  var ticks=[];
  for(var e=Math.floor(a);e<=Math.ceil(b);e++)[1,3].forEach(function(m){var v=m*Math.pow(10,e);if(Math.log10(v)>=a&&Math.log10(v)<=b)ticks.push(v)});
  var grid=ticks.map(function(v){return '<i class="g" style="left:'+x(v)+'"></i>'}).join("");
  var R0=rows(per[ts[0]]);
  lg.innerHTML=R0.map(function(r){return '<span><i style="background:'+r[2]+'"></i>'+r[0]+'</span>'}).join("");
  // Slowest on 1.13 first.
  ts.sort(function(p,q){return per[q].std["1.13"][met]-per[p].std["1.13"][met]});
  var h='<div class="drow"><span></span><div class="dt ax">'+ticks.map(function(v){return '<span style="left:'+x(v)+'">'+(v>=1?v:v.toFixed(Math.max(0,-Math.floor(Math.log10(v)))))+' s</span>'}).join("")+'</div></div>';
  ts.forEach(function(t){
    var vs=rows(per[t]).map(function(r){return r[1][met]});
    var mn=Math.min.apply(null,vs),mx=Math.max.apply(null,vs);
    h+='<div class="drow" data-t="'+t+'"><span class="tn">'+name(t)+'</span><div class="dt">'+grid+
      '<span class="rg" style="left:'+x(mn)+';width:calc('+x(mx)+' - '+x(mn)+')"></span>'+
      rows(per[t]).map(function(r){return '<b style="left:'+x(r[1][met])+';background:'+r[2]+'"></b>'}).join("")+'</div></div>'});
  P.innerHTML=h;
  cap.innerHTML=MS[met]+" for each of the "+ts.length+" TTFX tasks that work on all versions, slowest on 1.13 first, on "+os+" ("+D[os].cpu+"), "+ver+" Note the log scale. Hover over a task for its numbers."+note();
}
f.addEventListener("mousemove",function(e){
  var r=e.target.closest(".drow[data-t]");if(!r){tt.style.display="none";return}
  var t=r.dataset.t,R=rows(D[os].per[t]),base=D[os].per[t].std["1.13"][met];
  tt.innerHTML="<strong>"+t+"</strong> <small>"+MS[met]+"</small>"+R.map(function(q){return '<div><i style="background:'+q[2]+'"></i>'+q[0]+": "+fmt(q[1][met])+rel(q[0],q[1][met],base)+"</div>"}).join("");
  tt.style.display="block";
  var fr=f.getBoundingClientRect(),px=e.clientX-fr.left+14;
  if(px+tt.offsetWidth>fr.width)px=e.clientX-fr.left-tt.offsetWidth-14;
  tt.style.left=Math.max(0,px)+"px";tt.style.top=(e.clientY-fr.top+14)+"px"});
f.addEventListener("mouseleave",function(){tt.style.display="none"});
draw();
})();
</script>
</figure>
~~~

### Native code cache
*Sam Schweigel*

Package images let precompiled code be reused across sessions, but anything not covered by precompilation (methods specialized on your own types, code in your scripts, combinations of packages that no package precompiles) is compiled by the JIT, and until now, compiled again in every new session. Restarting Julia and running the same script meant paying the same compilation cost every time. For most workflows it matters at least as much as the first run, since the same code is run over and over in new sessions.

Julia 1.14 adds a persistent cache for JIT-compiled native code. When the JIT compiles some code, the resulting object code is stored in an on-disk database in the depot (`~/.julia/cache/v1.14/`), keyed on a hash of the LLVM module and everything else that affects code generation. In a later session, compiling the same code loads the object code from the cache instead of running the LLVM optimizer and code generator. Type inference still runs, so a cache hit is not free, but LLVM is typically the larger part of compilation. The cache is shared between all environments and processes using the same depot, holds 512 MiB by default (`JULIA_OBJCACHE_CAPACITY`), and evicts the least recently used entries when it fills up. It can be disabled with `JULIA_OBJCACHE=0`.

To see the effect, we ran the tasks from [Julia-TTFX-Snippets](https://github.com/tecosaur/Julia-TTFX-Snippets), the suite that Julia's CI uses to track latency, on Julia 1.14 (Apple M4 Pro). Each task loads some packages (*load*) and then runs a small workload (*first call*), in a fresh process after the packages are precompiled. Below, the first call is measured with the cache disabled, on the first run with an empty cache, and on the second run with the cache populated by the first:

@@center-table
| Task | Load | First call, no cache | First call, 1st run | First call, 2nd run |
| --- | ---: | ---: | ---: | ---: |
| Ferrite: heat equation | 0.61 s | 6.89 s | 7.27 s | 2.29 s |
| Flux: model gradient | 1.10 s | 4.43 s | 4.22 s | 1.42 s |
| Mendeleev: element properties | 0.09 s | 1.32 s | 1.37 s | 0.59 s |
| Optimization: Rosenbrock with BFGS | 0.54 s | 1.26 s | 1.34 s | 0.53 s |
| Attractors: multistability | 1.96 s | 1.05 s | 1.07 s | 0.37 s |
| HiddenMarkovModels: Baum-Welch | 0.43 s | 1.04 s | 1.07 s | 0.47 s |
| Optim: Rosenbrock with BFGS | 0.23 s | 0.71 s | 0.75 s | 0.26 s |
| Krylov: conjugate gradient | 0.16 s | 0.59 s | 0.60 s | 0.16 s |
| CairoMakie: plot a sine wave | 3.24 s | 0.45 s | 0.45 s | 0.15 s |
| ComponentArrays: basic manipulations | 0.11 s | 0.41 s | 0.40 s | 0.13 s |
| LoopVectorization: dot product | 0.12 s | 0.35 s | 0.35 s | 0.07 s |
@@

Over the 25 tasks whose first call takes at least 0.1 s, the first call on the second run takes on average (geometric mean) 35% of the time it takes without the cache, while populating the cache on the first run costs about 3%. Load times are unchanged, since package loading mostly does not go through the JIT. After running the whole suite of 38 tasks, the cache takes up 25 MiB.

### Faster startup with a new system image format
*Sam Schweigel*

The system image contains everything that is available when Julia starts: `Base`, the compiler, some of the standard libraries, and their compiled code. A large part of it is a snapshot of the heap, about 130 MiB of Julia objects that point to each other. Since the image could end up anywhere in memory, every one of those pointers had to be patched when the image was loaded. This touched almost every page of the image, so it took most of the startup time, and it gave every Julia process its own private copy of the heap.

In Julia 1.14 the system image has a preferred address, and the pointers within it are stored as they should be when the image is loaded there. When that address is free, which is the normal case, only the few pointers that lead out of the image need to be patched, and the objects that are written to during startup are grouped together at the start of the heap. The rest of the image is mapped straight from the file, read from disk only if it is used, and shared between all Julia processes on the machine. If the address is taken, the pointers are patched as before, which is still faster than in 1.13.

The table below shows the time to run `julia --startup-file=no -e ''` (median of 60 runs), and the memory that is private to an idle Julia process, that is, memory that cannot be shared with other processes running the same Julia (private dirty memory on Linux, the memory footprint on macOS and the private working set on Windows).

@@center-table
| | Startup, 1.13 | Startup, 1.14 | Private memory, 1.13 | Private memory, 1.14 |
| --- | ---: | ---: | ---: | ---: |
| Linux (Intel Core Ultra 7 270K Plus) | 77 ms | 16 ms | 101 MiB | 14 MiB |
| macOS (Apple M4 Pro) | 62 ms | 18 ms | 152 MiB | 16 MiB |
| Windows (Intel Core i9-14900HX) | 110 ms | 31 ms | 98 MiB | 13 MiB |
@@

Julia starts 3 to 5 times faster, and each additional Julia process needs about 15 MiB of memory of its own instead of 100 to 150 MiB, which adds up on machines that run many Julia processes, like a `Distributed` cluster or a CI server.

The heap part of the system image now lives in its own file, `lib/julia/sys.ji`, next to the compiled code in `sys.so` (`sys.dylib`, `sys.dll`), and the two have to be kept in the same directory.

## Package precompilation
*Ian Butterworth*

Precompilation now runs in a background task and can be controlled from the keyboard while it is running. Pressing `?` lists the keys:

```
  Keyboard shortcuts:
    c       Cancel precompilation via killing subprocesses (press Enter to confirm)
    d/q/]   Detach (precompilation continues in background)
    i       Send profiling signal to subprocesses (press Enter to confirm)
    v       Toggle verbose mode (show elapsed time, PID, CPU% and memory for each worker)
    Ctrl-C  Interrupt (sends SIGINT, shows output)
    ?/h     Show this help
```

Detaching is possible when precompiling from Pkg. It gives the prompt back while the work continues, and `pkg> precompile --monitor` attaches to it again. Loading a package in the meantime adds it to the running job and waits only for that package.

Some other changes to precompilation:

- The worker processes and the LLVM threads that they start now share one CPU budget. Previously, many large packages compiling at once could oversubscribe the machine, while cores sat idle when only a few were left. Precompiling GLMakie and Plots with their dependencies went from 193 s to 182 s with this change on a 6-core M2 MacBook. The budget can be set with `JULIA_PRECOMPILE_THREADS`.
- `using A, B, C` in the REPL precompiles all of the packages, and the extensions they make loadable, in one parallel session instead of one session per package.
- When loading a package triggers precompilation for a reason that you can do something about, the output says so, for example that a dependency is already loaded at a different version than the one in the manifest.
- When a package fails to precompile, the packages that depend on it are skipped instead of each failing with its own error.

## `@threads` for array comprehensions
*Ian Butterworth*

`Threads.@threads` now works on array comprehensions, so collecting the results of a parallel loop no longer needs a preallocated array:

```julia-repl
julia> using Base.Threads

julia> @threads [i^2 for i in 1:5]
5-element Vector{Int64}:
  1
  4
  9
 16
 25
```

Filters, element types and multiple dimensions work as well:

```julia
@threads [i for i in 1:20 if isodd(i)]
@threads Float64[i for i in 1:3]
@threads [i * j for i in 1:2, j in 1:3]  # a 2×3 matrix
```

The results are in the same order as without `@threads`, except with the `:greedy` schedule, which does not guarantee an order.

As an example, take the number of Collatz steps for the first 5 million integers:

```julia
function collatz(n)
    steps = 0
    while n != 1
        n = iseven(n) ? n >> 1 : 3n + 1
        steps += 1
    end
    return steps
end
```

With 8 threads, `[collatz(n) for n in 1:5_000_000]` takes 0.47 s and `@threads [collatz(n) for n in 1:5_000_000]` takes 0.07 s.

## Inference refines field types
*Shuhei Kadowaki*

After a check like `if !isnothing(x.field)`, inference now knows the type of `x.field` inside the branch (for immutable structs and `const` fields), so the field no longer has to be copied to a local variable first.

```julia
struct Config
    timeout::Union{Int, Nothing}
end

timeout_or_default(c::Config) = !isnothing(c.timeout) ? c.timeout : 30
```

```julia-repl
# Julia 1.13
julia> Base.infer_return_type(timeout_or_default, (Config,))
Union{Nothing, Int64}

# Julia 1.14
julia> Base.infer_return_type(timeout_or_default, (Config,))
Int64
```

The same applies after a call that can only succeed for a certain type. If `only_int(::Int)` is the only matching method,
then after `only_int(c.timeout)` inference knows that `c.timeout` is an `Int`.
For non-`const` fields of mutable structs, the field could change between the check and the use,
so copying the field to a local variable first is still the way to go there.

## Faster code coverage
*Tim Besard*, *Ian Butterworth*

Coverage now records only whether a line ran by default, which lowers the runtime overhead. Instrumented package images can be reused across processes, and `--code-coverage=@path` restricts tracking to a directory tree. Code that runs in the interpreter, such as the top-level statements of a script, is now tracked too.

As an example, here is a 2D stencil kernel, a simple summation loop, and a script that loads DataFrames.jl and runs a `groupby`, each run with and without `--code-coverage=user` (Apple M4 Pro):

@@center-table
| | 1.13 | 1.13, coverage | 1.14 | 1.14, coverage |
| --- | ---: | ---: | ---: | ---: |
| Stencil kernel | 0.08 ms | 0.71 ms | 0.08 ms | 0.10 ms |
| Summation loop | 0.48 ms | 1.56 ms | 0.49 ms | 0.47 ms |
| DataFrames script (total process time) | 0.8 s | 2.4 s | 0.7 s | 0.6 s |
@@

In 1.13 every coverage run recompiles the package code it calls. In 1.14 the first coverage run builds instrumented package images (about a minute for DataFrames and its dependencies) and later runs reuse them.

## Better stack traces
*Shuhei Kadowaki*, *Ian Butterworth*

Inlined frames now show full method signatures:

```julia
@inline inner(x, y) = x[y]
outer(v) = inner(v, 10)
outer([1, 2, 3])
```

```
# Julia 1.13
 [2] checkbounds
   @ ./essentials.jl:389 [inlined]
 [3] getindex
   @ ./essentials.jl:974 [inlined]
 [4] inner
   @ ./script.jl:1 [inlined]

# Julia 1.14
 [2] checkbounds(A::Vector{Int64}, I::Int64)
   @ Base essentials.jl:391 [inlined]
 [3] getindex(A::Vector{Int64}, i::Int64)
   @ Base essentials.jl:1075 [inlined]
 [4] inner(x::Vector{Int64}, y::Int64)
   @ Main script.jl:1:23 [inlined]
```

The `:23` is the column, which [JuliaLowering](#julialowering) adds to stack traces.

Errors raised while loading a package no longer show the internals of the code loading machinery. Here is the stack trace of `julia -e 'using NotAPackageXYZ'`:

```
# Julia 1.13
  [1] macro expansion
    @ ./loading.jl:2559 [inlined]
  [2] macro expansion
    @ ./lock.jl:376 [inlined]
  [3] __require(into::Module, mod::Symbol)
    @ Base ./loading.jl:2542
  [4] require
    @ ./loading.jl:2518 [inlined]
  [5] eval_import_path
    @ ./module.jl:36 [inlined]
  [6] eval_import_path_all(at::Module, path::Expr, keyword::String)
    @ Base ./module.jl:60
  [7] _eval_using(to::Module, path::Expr)
    @ Base ./module.jl:137
  [8] top-level scope
    @ none:1
  [9] eval(m::Module, e::Any)
    @ Core ./boot.jl:489
 [10] exec_options(opts::Base.JLOptions)
    @ Base ./client.jl:310
 [11] _start()
    @ Base ./client.jl:577

# Julia 1.14
 [1] require(into::Module, mod::Symbol)
   @ Base loading.jl:3064 [inlined]
 [2] eval_using(to::Module, path::Expr)
   @ Base.JuliaLowering ../usr/share/julia/JuliaLowering/src/runtime.jl:144
 [3] top-level scope
   @ none:1
```

Frames of user code that runs during loading are still shown. Set `JULIA_STACKTRACE_FULL_LOADING=true` to see everything.

## A new stack unwinder
*Gabriel Baraldi*, *Cody Tapscott*

Julia walks the stack whenever it needs to know how it got to where it is: to record the backtrace of an exception when it is thrown, for `backtrace()` and `stacktrace()`, and for every sample that the CPU and allocation profilers take. Getting from a frame to its caller is the job of an *unwinder*, a library that reads the unwind tables that compilers store next to the machine code. Until now, Julia used libunwind for this everywhere except on Windows. It has been a recurring source of trouble, especially on aarch64: it is slow, it loses the rest of the stack when a profile sample lands in code it cannot unwind, on Linux it searches the functions compiled by the JIT one by one, and it can take locks that the thread interrupted by the profiler already holds.

On aarch64 Linux and on Apple silicon Macs, Julia 1.14 unwinds with [framehop](https://github.com/mstange/framehop) instead. Framehop is an unwinder written in Rust by Markus Stange, and is what the [samply](https://github.com/mstange/samply) profiler uses to walk stacks. It is built for sampling profilers: it finds the unwind rule of an address with a binary search and caches it, does not allocate while unwinding, gets the caller right when a sample lands in the middle of a function's prologue or epilogue, and follows frame pointers through code that has no unwind tables.

Framehop is a Rust library and Julia's runtime is written in C and C++, so Julia uses it through [framehopunwind](https://github.com/gbaraldi/framehopunwind), a small Rust library written for Julia that puts a C API in the style of libunwind's on top of it. It also does what framehop leaves to its user: it keeps the list of loaded libraries and of the code that the JIT has compiled, and lets a stack walk read that list without taking a lock, so that a profile sample cannot deadlock with the thread it interrupted. Julia ships it as `libframehopunwind`, and on these two platforms the runtime no longer links libunwind. Building Julia from source downloads a prebuilt library like for other dependencies, so a Rust toolchain is only needed to build framehopunwind itself from source.

The table below shows the time of a `backtrace()` call and of a `throw` that is caught, both 200 Julia functions deep, the latter also after the session has compiled 20,000 other functions, and what one sample of a 250 frame deep stack costs when profiling with `@profile`. The numbers were measured with [this script](/assets/blog/2026-1.14-highlights/unwind_bench.jl).

@@center-table
| | Unwinder | `backtrace()` | Caught exception | Caught exception, 20,000 functions compiled | Profile sample |
| --- | --- | ---: | ---: | ---: | ---: |
| macOS (Apple M4 Pro), 1.13 | libunwind | 400 μs | 470 μs | 560 μs | 690 μs |
| macOS (Apple M4 Pro), 1.14 | framehop | 6.2 μs | 4.6 μs | 4.1 μs | 25 μs |
| Linux (Intel Core Ultra 7 270K Plus), 1.14 | libunwind | 295 μs | 315 μs | 54,000 μs | 325 μs |
| Linux (Intel Core Ultra 7 270K Plus), 1.14 with `USE_FRAMEHOP=1` | framehop | 4.1 μs | 4.0 μs | 4.1 μs | 10 μs |
| Windows (Intel Core i9-14900HX), 1.14 | Windows | 27 μs | 24 μs | 27 μs | 40 μs |
@@

On the Mac, backtraces and caught exceptions are 65 to 100 times faster than in 1.13, and a profile sample costs more than 25 times less, so the profiler can sample much more often without slowing down the code it measures. The same goes for the allocation profiler, where recording an allocation 30 frames deep goes from 125 μs to under 2 μs, which makes higher values of `sample_rate` in `Profile.Allocs.@profile` practical. With libunwind on Linux, the time of an exception grows with the number of functions the session has compiled, to around 50 ms after 20,000 of them, which adds up in a long-running process that catches exceptions regularly. With framehop it stays the same.

Profiles are also more complete. When profiling a loop of matrix multiplications on the Mac with 1.13, not a single sample taken inside OpenBLAS could be unwound back to the Julia code that called it, so that time was not attributed to any Julia function. In 1.14 every one of those samples has its full stack.

The official x86-64 Linux, macOS and FreeBSD binaries still use libunwind in 1.14. Framehop works there as well, as the Linux row above shows, and can be turned on by building Julia from source with `USE_FRAMEHOP=1` in `Make.user`. On Windows, Julia unwinds with the functions that Windows itself provides, and that is unchanged.

## JuliaLowering
*Em Chu*, *Claire Foster*

Lowering is the step between parsing and compilation: it expands macros, resolves which scope every variable belongs to, and rewrites syntax like loops, closures and keyword arguments into the simple intermediate representation that the compiler works on. Since the first version of Julia this has been done by a program written in Scheme (flisp). In Julia 1.14 it is done by JuliaLowering, a new implementation written in Julia. Together with JuliaSyntax, the default parser since Julia 1.10, this means that the whole path from source text to lowered code is now written in Julia.

JuliaLowering is meant to behave like the old implementation, so existing code and macros work as before. If you run into a difference, please [open an issue](https://github.com/JuliaLang/julia/issues). The old implementation can still be selected by setting the environment variable `JULIA_USE_FLISP_LOWERING=1`.

### Lowering errors point at the code

JuliaLowering knows which piece of source text every expression comes from, so an error found during lowering shows the code that caused it. Here a `break` ends up inside a `do` block, which is a function of its own, and no longer inside the loop:

```julia
function count_until_negative(rows)
    n = 0
    for row in rows
        foreach(row) do x
            x < 0 && break
            n += 1
        end
    end
    return n
end
```

```
# Julia 1.13
ERROR: LoadError: syntax: break or continue outside loop
Stacktrace:
 [1] top-level scope
   @ script.jl:1

# Julia 1.14
ERROR: LoadError: syntax: `break` must be used inside a `while`, `for` loop, or `@label` block
@ script.jl:5
    for row in rows
        foreach(row) do x
            x < 0 && break
#                    └───┘
            n += 1
        end
```

Julia 1.13 only reports the line where the function starts, however long the function is.

### Column numbers in stack traces

The same source information is kept in the compiled code, so stack traces now show the column as well as the line. This helps when a line contains several calls that could have thrown:

```julia
rate(a, b, c, d) = div(a, b) + div(c, d)
rate(10, 2, 7, 0)
```

```
ERROR: LoadError: DivideError: integer division error
Stacktrace:
 [1] div(x::Int64, y::Int64)
   @ Base int.jl:359 [inlined]
 [2] rate(a::Int64, b::Int64, c::Int64, d::Int64)
   @ Main script.jl:1:32
 [3] top-level scope
   @ script.jl:2:1
```

Column 32 of line 1 is the second `div`.

### Faster precompilation

JuliaLowering is also faster than the old implementation. For some packages, lowering took up a large part of the precompilation time, and these packages now precompile significantly faster.

### What comes next

JuliaLowering also keeps track of which macro expansion every piece of code comes from. This is the groundwork for a new kind of macro, planned for a future release, that is hygienic without `esc`, and whose expansions keep pointing back at the code that was passed to the macro. It also gives tools like language servers, linters and debuggers a precise map between source code and what the compiler sees.

## `--trim` has moved to JuliaC
*Gabriel Baraldi*, *Cody Tapscott*

Julia 1.12 introduced the experimental `--trim` option, which removes code that is not reachable from the entry points when building a system image, to make small binaries. In 1.14, the option has been removed from the `julia` executable. Trimming itself is still supported, and is now used through [JuliaC.jl](https://github.com/JuliaLang/JuliaC.jl), which takes care of compiling, linking and bundling the program. If you already build your programs with JuliaC, nothing changes.

JuliaC can be installed as an [app](https://pkgdocs.julialang.org/v1/apps/) with `pkg> app add JuliaC`. As an example, take a package `Hello` with a `@main` function:

```julia
module Hello

function (@main)(args::Vector{String})
    println(Core.stdout, "Hello, world!")
    return 0
end

end
```

It is compiled to a trimmed executable with:

```
$ juliac --output-exe hello --bundle build --trim=safe ./Hello

$ ./build/bin/hello
Hello, world!
```

On macOS (Apple silicon), the executable is 1.6 MiB, and the whole `build` directory, which includes the Julia runtime and the other libraries it needs and can be copied to a machine without Julia, is 29 MiB.

Tools that need more control can use the new `Compiler.collect_and_infer_code` and `Compiler.write_image!` functions, which JuliaC is built on.

## Build

### LLVM 23
*Tim Besard*

Julia has been upgraded to LLVM 23.
Besides the usual improvements to code generation, LLVM 23 is also faster at compiling code itself, which directly
reduces latency in Julia. On the TTFX benchmark suite, precompilation got about 4% faster and the first call into
freshly loaded packages about 3.5% faster (geometric mean over 38 workloads).

Julia is not the only one seeing this. The Rust compiler also saw an
[unexpectedly large improvement from LLVM 23](https://yoyo-code.com/2026-is-exciting-year-for-rust-compiler-and-me/#llvm-is-getting-faster).
Thanks to the LLVM developers who have spent so much effort on making LLVM itself faster over the past releases!

### Build variants
*Tim Besard*, *Zentrik*, *Kristoffer Carlsson*

Besides the standard binaries, Julia 1.14 is released in two variants that previously only existed as nightlies or had to be built from source:

@@center-table
| Variant | What is different | Platforms | juliaup channel |
| --- | --- | --- | --- |
| Optimized (`+opt`) | Built with PGO and ThinLTO, plus BOLT on Linux (x86-64, aarch64) | Linux (x86-64, i686, aarch64, riscv64), macOS (x86-64, Apple silicon), Windows (x86-64) | `1.14+opt`, `release+opt` |
| Assertions (`+assert`) | Assertions enabled in the runtime and in LLVM | Linux (x86-64) | `1.14+assert`, `release+assert` |
@@

The **optimized build** is built with `make -C contrib/optimized`, which builds Julia and LLVM in two stages. The first stage is instrumented and is used to build the system image and the stdlib package images, which records a profile of where the compiler spends its time. The second stage is built with profile-guided optimization (PGO) using that profile and with ThinLTO. Since LLVM is built from source in both stages, libLLVM gets PGO and LTO too, which matters for latency since a large part of compilation time is spent in LLVM. On Linux x86-64 and aarch64, `libLLVM`, `libjulia-internal` and `libjulia-codegen` are then additionally optimized with [BOLT](https://github.com/llvm/llvm-project/tree/main/bolt), which reorders the machine code based on a profile from the same workload. The optimized build makes compilation faster across the board. The *1.14+opt* rows in the [latency chart](#latency_numbers) above show how much.

The **assertion build** has the C/C++ assertions in Julia's runtime and LLVM's assertions enabled, and verifies the LLVM IR after Julia's own LLVM passes. It is slower than the standard build, but when Julia crashes or miscompiles something it often turns the problem into a failed assertion close to the actual bug. If you hit a segfault or an internal error, checking whether it reproduces on the assertion build and including the result in the bug report is very helpful.

The easiest way to install a variant is with [juliaup](https://github.com/JuliaLang/juliaup), where it installs next to the standard build:

```
juliaup add 1.14+opt
julia +1.14+opt
```

The binaries can also be downloaded directly, e.g. `https://julialang-s3.julialang.org/bin/linuxopt/x86_64/1.14/julia-1.14.0-linuxopt-x86_64.tar.gz` (`macosopt` and `windowsopt` for the other platforms). TODO: link from the downloads page. The macOS app and the Windows installer of a variant are named e.g. `Julia-1.14-opt`, so they also install next to the standard build. The REPL banner and `versioninfo()` show which variant is running, e.g. `Version 1.14.0+opt`.

Optimized and assertion builds are also available as nightlies (`juliaup add nightly+opt`).

### RISC-V builds
*Tim Besard*

Julia 1.14 comes with prebuilt binaries for 64-bit RISC-V Linux (`rv64gc`), for both releases and nightlies. They can be installed with [juliaup](https://github.com/JuliaLang/juliaup) or downloaded directly from `https://julialang-s3.julialang.org/bin/linux/riscv64/1.14/julia-1.14.0-linux-riscv64.tar.gz`. The binaries are cross-compiled on x86-64 machines, with the parts of the build that run Julia (system image, package images and docs) running under QEMU.

1.14 also fixes a range of RISC-V issues: `ccall` now passes and returns structs correctly according to the native ABI, hardware `fma` is detected and used, and `@code_native` highlights RISC-V assembly and shows branch targets as labels.

Since CI has no RISC-V hardware, the builds are not tested and RISC-V remains a [Tier 3](/downloads/support/) platform. Bug reports from people running Julia on RISC-V are very welcome.

### Smaller Julia installation and package images
*Kristoffer Carlsson*

A Julia installation takes up considerably less disk space in 1.14, as do the package images of the packages you install. Most of the savings come from shrinking debug info while keeping Julia stack traces unchanged:

- The C/C++ runtime is built with line tables only. Together with the compression below, `libjulia-codegen` shrinks from 84 MiB in 1.13 to 6 MiB on Linux, and from 122 MiB to 15 MiB on Windows.
- Code in the system image and in package images gets only line tables as well. Julia already rebuilds inlined frames in stack traces from its own debug info, so the inlining information in DWARF was mostly unused. On Linux, the debug info in the system image goes from 73 MiB to 20 MiB. As a bonus, the first stack trace in a session is printed about twice as fast and uses about 40 MiB less memory.
- Julia emits DWARF 5, which has more compact debug info than DWARF 4.
- On Linux and FreeBSD, debug sections of package images, Julia's own libraries and bundled libraries are compressed. Combined with the line tables above, the debug info in the bundled stdlib package images drops from 54 MiB to 5 MiB.
- The stdlib package images compiled with `--check-bounds=yes` are no longer bundled. Since `Pkg.test` no longer forces bounds checking (as of 1.13), these are rarely needed, and they are now distributed as a separate archive.

The chart below shows the size of an unpacked Julia installation, split by component. Use the buttons to look at the download size or at a single component, and hover over a bar for its size. The installation is about a third smaller than 1.13 on all three platforms and close to the size of 1.10 again.

~~~
<figure class="jlsize" aria-label="Size of Julia 1.10, 1.13 and 1.14 by component">
<style>
.jlsize{--s1:#2a78d6;--s2:#eb6834;--s3:#1baf7a;--s4:#eda100;--s5:#e87ba4;--s0:#8a8984;--tx:#0b0b0b;--tx2:#52514e;--bd:#d6d5d0;--sel:#f0efec;--tip:#fff;margin:1.5em 0;font-size:0.9rem;position:relative}
[data-theme="dark"] .jlsize{--s1:#3987e5;--s2:#d95926;--s3:#199e70;--s4:#c98500;--s5:#d55181;--s0:#8a8984;--tx:#f0efec;--tx2:#c3c2b7;--bd:#555;--sel:#2a2a3e;--tip:#2a2a3e}
.jlsize .ctl{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.jlsize .ctl button{font:inherit;font-size:0.85rem;color:var(--tx2);background:transparent;border:1px solid var(--bd);border-radius:999px;padding:3px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.jlsize .ctl button[aria-pressed="true"]{color:var(--tx);background:var(--sel);border-color:var(--tx2)}
.jlsize .ctl i,.jlsize .lg i{width:10px;height:10px;border-radius:2px;display:inline-block}
.jlsize .lg{display:flex;flex-wrap:wrap;gap:4px 16px;margin-bottom:8px;color:var(--tx2);min-height:1.4em}
.jlsize .lg span{display:inline-flex;align-items:center;gap:6px}
.jlsize h4{font-size:0.95rem;font-weight:600;margin:14px 0 6px;color:var(--tx)}
.jlsize .row{display:grid;grid-template-columns:3.2em 1fr;align-items:center;gap:8px;margin:5px 0}
.jlsize .v{color:var(--tx2);font-variant-numeric:tabular-nums;text-align:right}
.jlsize .track{display:flex;align-items:center;gap:8px;min-width:0}
.jlsize .bar{display:flex;gap:2px;height:20px;transition:width .3s}
.jlsize .bar b{display:block;height:100%;min-width:2px}
.jlsize .bar b:first-child{border-top-left-radius:4px;border-bottom-left-radius:4px}
.jlsize .bar b:last-child{border-top-right-radius:4px;border-bottom-right-radius:4px}
.jlsize .bar b:hover{opacity:0.8}
.jlsize .tot{color:var(--tx);font-variant-numeric:tabular-nums;white-space:nowrap}
.jlsize .tot small{color:var(--tx2);font-size:0.8rem;margin-left:4px}
.jlsize .tt{position:absolute;pointer-events:none;background:var(--tip);color:var(--tx);border:1px solid var(--bd);border-radius:6px;padding:6px 8px;font-size:0.8rem;box-shadow:0 2px 8px rgba(0,0,0,.15);display:none;white-space:nowrap;z-index:5}
.jlsize figcaption{color:var(--tx2);font-size:0.85rem;margin-top:10px}
</style>
<div class="ctl" role="group" aria-label="Metric"></div>
<div class="lg"></div>
<div class="panels"></div>
<div class="tt"></div>
<figcaption></figcaption>
<script>
(function(){
var f=document.currentScript.parentNode;
var D={"Linux (x86-64)":{"1.10":{"sys":253.0,"pkg":49.0,"rt":77.0,"libs":170.0,"other":49.6,"total":598.6,"dl":166.1},"1.13":{"sys":274.5,"pkg":370.4,"rt":99.5,"libs":219.9,"other":60.4,"total":1024.8,"dl":288.2},"1.14":{"sys":212.0,"pkg":139.3,"rt":20.0,"libs":205.7,"other":72.1,"total":649.0,"dl":211.8}},"macOS (Apple silicon)":{"1.10":{"sys":219.8,"pkg":49.8,"rt":46.5,"libs":91.6,"other":57.4,"total":465.1,"dl":123.6},"1.13":{"sys":231.9,"pkg":311.2,"rt":52.4,"libs":109.3,"other":64.3,"total":769.1,"dl":214.8},"1.14":{"sys":184.8,"pkg":123.9,"rt":21.1,"libs":106.2,"other":70.9,"total":506.9,"dl":159.3}},"Windows (x86-64)":{"1.10":{"sys":252.0,"pkg":52.5,"rt":119.6,"libs":242.1,"other":52.9,"total":719.2,"dl":180.0},"1.13":{"sys":263.4,"pkg":369.3,"rt":140.3,"libs":262.5,"other":60.2,"total":1095.8,"dl":289.2},"1.14":{"sys":216.1,"pkg":149.6,"rt":32.0,"libs":242.0,"other":72.2,"total":711.9,"dl":209.8}}};
var C=[["sys","System image","--s1"],["pkg","Stdlib package images","--s2"],["rt","libjulia","--s3"],["libs","LLVM and other libraries","--s4"],["other","Sources, docs, other","--s5"]];
var M=[["total","Installed size",null,"Size on disk of the unpacked official binaries, split by component."],["dl","Download",null,"Size of the <code>.tar.gz</code> archive."]].concat(C.slice(0,3).map(function(c){return [c[0],c[1],c[2],"Size on disk of this component in the unpacked official binaries."]}));
var cur="total",ctl=f.querySelector(".ctl"),lg=f.querySelector(".lg"),P=f.querySelector(".panels"),tt=f.querySelector(".tt"),cap=f.querySelector("figcaption");
function sw(v){return '<i style="background:var('+v+')"></i>'}
M.forEach(function(m){var b=document.createElement("button");b.type="button";b.innerHTML=(m[2]?sw(m[2]):"")+m[1];b.onclick=function(){cur=m[0];draw()};b.dataset.k=m[0];ctl.appendChild(b)});
function draw(){
  var m=M.filter(function(x){return x[0]==cur})[0],max=0;
  ctl.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.k==cur)});
  lg.style.display=cur=="total"?"":"none";lg.innerHTML=cur=="total"?C.map(function(c){return "<span>"+sw(c[2])+c[1]+"</span>"}).join(""):"";
  for(var o in D)for(var v in D[o])max=Math.max(max,D[o][v][cur]);
  var h="";
  for(var o in D){h+="<h4>"+o+"</h4>";var base=D[o]["1.13"][cur];
    for(var v in D[o]){var d=D[o][v],val=d[cur],segs;
      if(cur=="total")segs=C.map(function(c){return '<b style="flex:'+d[c[0]]+' 0 0;background:var('+c[2]+')" data-t="'+c[1]+': '+Math.round(d[c[0]])+' MiB"></b>'}).join("");
      else segs='<b style="flex:1 0 0;background:var('+(m[2]||"--s0")+')" data-t="'+m[1]+': '+val.toFixed(1)+' MiB"></b>';
      var rel=v!="1.14"?"":"<small>"+(val>=base?"+":"\u2212")+Math.abs(Math.round(100*(val/base-1)))+"% vs 1.13</small>";
      h+='<div class="row"><span class="v">'+v+'</span><div class="track"><div class="bar" style="width:calc((100% - 9.5em) * '+(val/max).toFixed(4)+')">'+segs+'</div><span class="tot">'+Math.round(val)+' MiB'+rel+'</span></div></div>'}}
  P.innerHTML=h;
  cap.innerHTML=m[3]+" Julia 1.10.14, 1.13.5 and 1.14.0-rc2, in MiB.";
}
f.addEventListener("mousemove",function(e){var b=e.target.closest(".bar b");if(!b){tt.style.display="none";return}var r=f.getBoundingClientRect();tt.textContent=b.dataset.t;tt.style.display="block";var x=e.clientX-r.left+12;if(x+tt.offsetWidth>r.width)x=e.clientX-r.left-tt.offsetWidth-12;tt.style.left=x+"px";tt.style.top=(e.clientY-r.top-34)+"px"});
f.addEventListener("mouseleave",function(){tt.style.display="none"});
draw();
})();
</script>
</figure>
~~~

The savings also apply to the package images of packages you install. For example, on Linux an environment with DataFrames, CSV, Plots, OrdinaryDiffEq and JuMP (329 package images) takes up 659 MiB of precompile cache, compared with 859 MiB on 1.13. The debug info in those package images drops from 106 MiB to 8 MiB.

## Pkg
*Kristoffer Carlsson*, *Ian Butterworth*, *Stefan Karpinski*, *others*

### Faster first Pkg operation

Previously, the first time a session used the registry, Pkg had to decompress the whole registry tarball and walk its ~75k entries with Tar, creating a string for every file in it, even though only a few packages were needed. The registry is now cached on disk in a binary format with a per-package index, and memory-mapped so that a session only reads the packages it uses. This makes the first Pkg operation in a session noticeably faster. For example, the first `Pkg.status()` in a fresh session for a project with a single dependency, on Julia 1.13:

```julia-repl
julia> using Pkg

julia> @time Pkg.status()
Status `~/ex/Project.toml`
  [7876af07] Example v0.5.5
  0.150727 seconds (1.27 M allocations: 93.000 MiB, 32.88% gc time, 8.05% compilation time)
```

and on Julia 1.14:

```julia-repl
julia> using Pkg

julia> @time Pkg.status()
Status `~/ex/Project.toml`
  [7876af07] Example v0.5.5
  0.045183 seconds (223.04 k allocations: 13.359 MiB, 39.54% gc time, 5.67% compilation time)
```

### SAT-based resolver

Pkg now uses the SAT-based resolver from [Resolver.jl](https://github.com/JuliaLang/Resolver.jl). It is typically faster, and when resolution fails it explains each conflict and suggests changes that would fix it. Stefan Karpinski's JuliaCon 2025 talk [Pkg's new SAT-based version resolver](https://www.youtube.com/watch?v=Vab6en-6o6c) goes into how it works.

As an example, here is the error from asking for two incompatible versions with `pkg> add DataFrames@1.7 PrettyTables@1`. With the old resolver:

```
Unsatisfiable requirements detected for package DataFrames [a93c6f00]:
 DataFrames [a93c6f00] log:
 ├─possible versions are: 0.11.7 - 1.8.2 or uninstalled
 ├─restricted to versions * by project [c0971505], leaving only versions: 0.11.7 - 1.8.2
 │ └─project [c0971505] log:
 │   ├─possible versions are: 0.0.0 or uninstalled
 │   └─project [c0971505] is fixed to version 0.0.0
 ├─restricted to versions 1.7 by an explicit requirement, leaving only versions: 1.7.0 - 1.7.1
 └─restricted by compatibility requirements with PrettyTables [08abe8d2] to versions: [0.11.7 - 0.21.8, 1.0.0 - 1.3.6] or uninstalled — no versions left
   └─PrettyTables [08abe8d2] log:
     ├─possible versions are: 0.1.0 - 3.5.0 or uninstalled
     ├─restricted to versions * by project [c0971505], leaving only versions: 0.1.0 - 3.5.0
     │ └─project [c0971505] log: see above
     └─restricted to versions 1 by an explicit requirement, leaving only versions: 1.0.0 - 1.3.1
```

With the new resolver:

```
Unsatisfiable requirements detected — 1 conflict:

Conflict 1: DataFrames
  • your compat restricts DataFrames to 1.7.0–1.7.1
  • DataFrames 1.7.0–1.7.1 requires PrettyTables 2.1.0–2.4.0
  • your compat restricts PrettyTables to 1.0.0–1.3.1
  Fix it by any one of:
    1. relax your compat on DataFrames
       → allows: DataFrames 1.3.6, PrettyTables 1.3.1
    2. relax your compat on PrettyTables
       → allows: DataFrames 1.7.1, PrettyTables 2.4.0
    3. drop dependency DataFrames
       → allows: PrettyTables 1.3.1
  Note: dropping dependency PrettyTables does not help.
```

As for speed, the table below shows the time for the resolve step of `Pkg.add` against the General registry (warm process, best of 3). The resulting manifests are identical in all cases.

@@center-table
| Packages added                                       | Old resolver | New resolver |
|------------------------------------------------------|--------------|--------------|
| JSON                                                 | 0.37 s       | 0.01 s       |
| Plots                                                | 0.35 s       | 0.06 s       |
| Makie                                                | 0.34 s       | 0.10 s       |
| DifferentialEquations                                | 0.42 s       | 0.31 s       |
| Symbolics                                            | 1.36 s       | 0.13 s       |
| DataFrames + CSV                                     | 0.34 s       | 0.02 s       |
| Plots + DiffEq + Makie + Symbolics + DataFrames + Flux | 2.13 s     | 0.33 s       |
@@

The old resolver can still be selected with `JULIA_PKG_RESOLVER=maxsum`.

### Copy packages from another environment

The default environment of a new Julia version starts out empty. `add --from` fills it with the direct dependencies of another environment, resolved afresh for the new Julia version:

```
(@v1.14) pkg> add --from @v1.13
```

It also accepts the path of a project file or directory, and is available as `Pkg.add(from="@v1.13")`.

### Comments in `Project.toml` are preserved

Pkg used to delete all comments when it wrote to `Project.toml`. They are now kept by `add`, `rm`, `compat` and the other operations that change the file:

```toml
[deps]
# only used for the greeting
Example = "7876af07-990d-54b4-ab0e-23690620f79a"

[compat]
Example = "0.5" # see issue #123 before bumping
```

### Resolve without installing

`add`, `update` and `resolve` accept `--lazy` (`lazy=true` in the API), which updates the project and manifest without installing registered packages. `pkg> instantiate` finishes the job.

## Continuous integration
*Tim Besard*, *Ian Butterworth*, *Keno Fischer*, *Kristoffer Carlsson*

Julia's CI runs on [Buildkite](https://buildkite.com/julialang). Every commit to master and every pull request builds Julia for all supported platforms and runs the test suite on each, which adds up to a lot of machine time. And there are many more pull requests than before: 752 were opened in October, against 200 to 280 a month in the first half of 2026. To keep CI from becoming the bottleneck, we changed how jobs share the CI machines, made test runs and pull requests use less machine time, and added hardware.

### A scheduler for the CI machines

Each CI machine used to be split up in advance into fixed slots, some for building Julia and some for running tests, and a job got a whole slot no matter how much of it it used. For example, building the PDF manual runs on a single CPU, but it took up a 12-CPU test slot for as long as it ran. Such single-threaded jobs took up about a quarter of all the time in the Linux test slots. In October, the large Linux machines were only about 60% busy on average, while Linux test jobs waited a median of 36 minutes to start.

Now a scheduler on each machine treats it as one pool of CPUs and memory. Each job states how much it needs (the PDF manual asks for one CPU, the test suite for eight), and the scheduler starts the next job in line as soon as that much is free. Jobs also have priorities, so release builds and backports go ahead of master and other pull requests in the queue. We also added a large Linux server and three Apple M6 Mac minis, and added back five M1 Macs that were taken out of rotation due to memory constraints. From November 1 to 12, half of all Linux x86-64 test jobs started within a minute.

### Faster test runs

The test suite runs tests in parallel on worker processes, but some long tests ran alone at the end while the other workers sat idle. These now run in parallel too, and the longest tests start first. Between July and November, the median time of a test job on master went from 65 to 27 minutes on Linux (x86-64), from 72 to 35 minutes on Windows (x86-64) and from 43 to 18 minutes on macOS (Apple silicon), while CI ran more than twice as many test jobs per week.

Pull requests also skip jobs that are unrelated to the files they change: the sanitizers only run for changes to C and C++ code, the PDF manual only for changes to `doc/`, and so on. A few slow jobs, such as the `rr` tests, no longer run on pull requests at all. Together this saves about a quarter of the machine time that pull requests would otherwise use. Master still runs every job, and the `needs full CI` label turns off the file-based skipping for a pull request.

### Performance tracking

Every master build now runs the TTFX suite behind the latency charts above and about 200 runtime benchmarks. Pull requests that change the compiler or the runtime run them too, and compare the results against the master commit they branch from. The results for master are on [perf.julialang.org](https://perf.julialang.org), along with CI job times, Nanosoldier and PkgEval reports, the size of the Julia distribution, etc.

## New syntax features

### Syntax editions
*Keno Fischer*, *Em Chu*

Adding syntax to Julia, or fixing a mistake in the existing syntax, always carries the risk that some package relies on the old behavior. Julia 1.14 introduces *editions*, inspired by [Rust's](https://doc.rust-lang.org/edition-guide), to solve this: every package is parsed with the version of the syntax that it was written for, so the syntax can evolve without breaking existing packages. Packages that use different editions can be freely used together.

The edition of a package is by default the lowest Julia version that its `[compat]` entry allows. A package that supports Julia 1.10 is therefore parsed with the oldest edition, 1.13, while a package that requires Julia 1.14 gets edition 1.14:

```toml
[compat]
julia = "1.14"
```

The edition can also be set explicitly in `Project.toml`:

```toml
julia.edition = "1.14"
```

Scripts and the REPL use the edition of the active project, and the newest edition if the project does not specify one.

The new syntax described below requires edition 1.14. Using it in a package with an older edition is an error, even when running Julia 1.14:

```
ERROR: LoadError: ParseError:
# Error @ Foo/src/Foo.jl:4:30
    @label search for i in axes(A, 1), j in axes(A, 2)
        A[i, j] == target && break search (i, j)
#                            └─────────────┘ ── labeled `break` and `continue` not supported in Julia version 1.13 < 1.14
```

See the [Editions](https://docs.julialang.org/en/v1.14/manual/editions/) page of the manual for the details and a list of what each edition changes.

### Labeled blocks and `break` with a value
*Keno Fischer*

`@label` can now create blocks that can be exited early with `break name [value]`, and `continue name` continues a labeled loop.
Breaking out of nested loops no longer needs a flag variable or a helper function:

```julia
function find_index(A, target)
    @label search for i in axes(A, 1), j in axes(A, 2)
        A[i, j] == target && break search (i, j)
    end  # evaluates to `nothing` if we never break
end

function first_row_without_negatives(A)
    @label rows for i in axes(A, 1)
        for j in axes(A, 2)
            A[i, j] < 0 && continue rows  # skip to the next row
        end
        return i
    end
    return nothing
end
```

A labeled `begin` block works like an expression that can return early:

```julia
port = @label check begin
    n = tryparse(Int, s)
    n === nothing && break check 8080
    1 <= n <= 65535 || break check 8080
    n
end
```

### Explicitly wrapping arithmetic operators
*Keno Fischer*

The new `+%`, `-%` and `*%` operators mark integer arithmetic that is intended to wrap on overflow.
By default they behave exactly like `+`, `-` and `*`, so the point is to document intent, for example in hash functions:

```julia
function fnv1a(data)
    h = 0xcbf29ce484222325
    for b in codeunits(data)
        h = (h ⊻ b) *% 0x00000100000001b3  # overflow is expected here
    end
    return h
end
```

```julia-repl
julia> typemax(Int) +% 1
-9223372036854775808

julia> 0x00 -% 0x01
0xff
```

This means overflow checking can catch the overflows that were not intended while leaving the deliberate ones alone.
The experimental `Base.Experimental.@make_all_arithmetic_checked` macro makes the plain operators check for overflow
(it redefines them globally, so it is intended for testing and debugging):

```julia-repl
julia> Base.Experimental.@make_all_arithmetic_checked

julia> typemax(Int) + 1
ERROR: OverflowError: 9223372036854775807 + 1 overflowed for type Int64

julia> typemax(Int) +% 1
-9223372036854775808
```
