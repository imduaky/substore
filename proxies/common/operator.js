function operator(proxies, targetPlatform, context) {
  return proxies.map((proxy) => {
    if (proxy.type === "anytls") proxy["min-idle-session"] = 32;
    if (proxy.type === "ss" && proxy.udp_over_tcp)
      proxy.udp_over_tcp_version = 2;

    proxy.udp = true; // enable udp for all proxy
    return proxy;
  });
}
