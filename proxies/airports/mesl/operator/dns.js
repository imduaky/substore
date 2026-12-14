const operator = (proxies, targetPlatform, context) => {
  const policy = {};

  for (const rawFile of context.raw ?? []) {
    const rawFileConfig = ProxyUtils.yaml.safeLoad(rawFile);
    if (!rawFileConfig) continue;

    if (rawFileConfig?.dns?.nameserver)
      policy.nameserver = rawFileConfig.dns.nameserver;
    if (rawFileConfig?.hosts) policy.hosts = rawFileConfig.hosts;

    if ((policy.nameserver || []).length > 0 && policy.hosts) break;
  }

  if (Array.isArray(policy.nameserver) && policy.nameserver.length > 0) {
    const dnsServerObject = parseStringAsDNS(policy.nameserver[0]);
    if (dnsServerObject)
      proxies = proxies.map((p) => ({
        ...(p ?? {}),
        props: {
          ...(p.props ?? {}),
          dns: dnsServerObject,
        },
      }));
  }

  if (policy.hosts)
    proxies = proxies.map((proxy) => {
      if (proxy.server && proxy.server in policy.hosts) {
        server = policy.hosts[proxy.server] || proxy.server;
        return { ...proxy, server };
      }
      return proxy;
    });

  return proxies;
};

const parseStringAsDNS = (dnsServer) => {
  if (!dnsServer) return;

  let jsURL;

  if (dnsServer.includes("://")) {
    jsURL = new URL(dnsServer);
  } else {
    let fixed = input;

    // IPv6: 1:1:1:1... -> [1:1:1:1...]
    if (!input.startsWith("[") && (input.match(/:/g) || []).length > 1) {
      fixed = `[${input}]`;
    }

    jsURL = new URL(`udp://${fixed}`);
  }

  schema = jsURL.protocol.replace(":", "");

  return {
    server: jsURL.hostname,
    port: jsURL.port ? parseInt(jsURL.port, 10) : 0,
    type: jsURL.protocol.replace(":", ""),
    path: jsURL.pathname,
  };
};
