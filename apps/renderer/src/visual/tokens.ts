export const tokens = {
  color: {
    background:'#071018', panel:'#0d1822', panelRaised:'#111f2c', border:'#263848',
    text:'#f4f8fb', muted:'#9db0bf', blue:'#58c4ff', purple:'#a78bfa', green:'#22d3a7',
    amber:'#fbbf24', red:'#fb7185', miss:'#f59e6b',
  },
  typography: {fontFamily:'Inter, Arial, sans-serif',mono:'Consolas, "Courier New", monospace',title:64,section:42,node:27,caption:22,small:18},
  node: {regularWidth:230,regularHeight:118,compactWidth:132,compactHeight:70,radius:18},
  connection: {width:4,arrowhead:11,dot:11,badge:30},
  spacing: {xs:10,sm:18,md:28,lg:44,xl:64},
  timing: {reveal:18,travel:28,settle:8},
} as const;
