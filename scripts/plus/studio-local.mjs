// studio-local.mjs: loaded with --import before Remotion Studio. Remotion binds its Studio to every network interface
// (0.0.0.0 or ::) with no option to change it, which would put the Studio, with no password, on the Wi-Fi. This keeps
// every server it opens on this Mac only. The phone sees reels through the workspace's drafts instead.
import net from 'node:net';
const listen = net.Server.prototype.listen;
net.Server.prototype.listen = function (...args) {
  const a = args[0];
  if (a && typeof a === 'object' && (a.host === undefined || a.host === '0.0.0.0' || a.host === '::')) args[0] = { ...a, host: '127.0.0.1' };
  else if (typeof a === 'number' && (args[1] === undefined || typeof args[1] === 'function' || args[1] === '0.0.0.0' || args[1] === '::')) args.splice(1, typeof args[1] === 'string' ? 1 : 0, '127.0.0.1');
  return listen.apply(this, args);
};
