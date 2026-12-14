declare module 'plotly.js-dist-min' {
  const PlotlyDist: {
    react: typeof import('plotly.js').react;
    purge: typeof import('plotly.js').purge;
    Plots: typeof import('plotly.js').Plots;
  };
  export default PlotlyDist;
}
