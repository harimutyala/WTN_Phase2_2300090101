export default {
  server: {
    proxy: {
      "/api": process.env.MONO
        ? { target: "http://localhost:8090", rewrite: (p) => p.slice(4) }
        : "http://localhost:8080",
    },
  },
};
