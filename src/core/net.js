// Telefon ile bilgisayar arasındaki bağlantı (PeerJS). Buluşma servisi yalnızca iki
// cihazın birbirini bulmasını sağlar; fotoğraflar doğrudan cihazlar arasında gider.

const PREFIX = 'kagittan-okyanusa-';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function hostPeerId(code) {
  return PREFIX + code;
}

export function randomCode(length = 4) {
  let s = '';
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  for (let i = 0; i < length; i++) s += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return s;
}

export function normalizeCode(text) {
  const c = (text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-Z0-9]{4}$/.test(c) ? c : null;
}

function isBinary(d) {
  return d instanceof ArrayBuffer || ArrayBuffer.isView(d);
}

/** Okyanus tarafı: telefonları kabul eder. */
export function createHost({ code, onPhone, onPhoneLost, onMessage, onBinary, onStatus }) {
  const peer = new Peer(hostPeerId(code), { debug: 0 });
  const conns = new Map(); // conn -> son pong zamanı
  let pingTimer = null;
  let closed = false;

  const sendTo = (conn, data) => {
    try {
      if (conn.open) conn.send(data);
    } catch {
      /* bağlantı kapandı sayılır */
    }
  };

  peer.on('open', () => onStatus?.('online'));
  peer.on('disconnected', () => {
    if (!closed) peer.reconnect();
  });
  peer.on('error', (e) => onStatus?.('error', e));

  peer.on('connection', (conn) => {
    conn.on('open', () => {
      conns.set(conn, Date.now());
      onPhone?.(conn);
    });
    conn.on('data', (d) => {
      if (isBinary(d)) {
        onBinary?.(d instanceof ArrayBuffer ? d : d.buffer, conn);
        return;
      }
      if (d && d.t === 'pong') {
        conns.set(conn, Date.now());
        return;
      }
      onMessage?.(d, conn);
    });
    const lost = () => {
      if (conns.delete(conn)) onPhoneLost?.(conn);
    };
    conn.on('close', lost);
    conn.on('error', lost);
  });

  pingTimer = setInterval(() => {
    const now = Date.now();
    for (const [conn, last] of conns) {
      if (!conn.open || now - last > 25000) {
        conns.delete(conn);
        try {
          conn.close();
        } catch {
          /* yok say */
        }
        onPhoneLost?.(conn);
        continue;
      }
      sendTo(conn, { t: 'ping' });
    }
  }, 8000);

  return {
    get phoneCount() {
      return conns.size;
    },
    send(obj) {
      for (const conn of conns.keys()) sendTo(conn, obj);
    },
    sendBinary(buffer) {
      for (const conn of conns.keys()) sendTo(conn, buffer);
    },
    destroy() {
      closed = true;
      clearInterval(pingTimer);
      for (const conn of conns.keys())
        try {
          conn.close();
        } catch {
          /* yok say */
        }
      peer.destroy();
    },
  };
}

/** Telefon tarafı: okyanusa bağlanır. */
export function createClient({ code, onOpen, onMessage, onClose, onError }) {
  const peer = new Peer(undefined, { debug: 0 });
  let conn = null;
  let lastPing = Date.now();
  let opened = false;
  const timeout = setTimeout(() => {
    if (!opened) onError?.('timeout');
  }, 15000);
  const watchdog = setInterval(() => {
    if (opened && Date.now() - lastPing > 30000) {
      opened = false;
      try {
        conn?.close();
      } catch {
        /* yok say */
        }
      onClose?.();
    }
  }, 5000);

  peer.on('open', () => {
    conn = peer.connect(hostPeerId(code), { serialization: 'binary', reliable: true });
    conn.on('open', () => {
      opened = true;
      clearTimeout(timeout);
      lastPing = Date.now();
      onOpen?.();
    });
    conn.on('data', (d) => {
      if (isBinary(d)) return;
      if (d && d.t === 'ping') {
        lastPing = Date.now();
        try {
          conn.send({ t: 'pong' });
        } catch {
          /* yok say */
        }
        return;
      }
      onMessage?.(d);
    });
    conn.on('close', () => {
      if (opened) onClose?.();
      opened = false;
    });
    conn.on('error', () => {
      if (opened) onClose?.();
      opened = false;
    });
  });
  peer.on('error', (e) => {
    if (e.type === 'peer-unavailable') onError?.('unavailable');
    else if (!opened) onError?.(e.type || 'error');
  });

  return {
    get connected() {
      return opened;
    },
    send(obj) {
      if (conn?.open) conn.send(obj);
    },
    sendBinary(buffer) {
      if (conn?.open) conn.send(buffer);
    },
    close() {
      clearInterval(watchdog);
      clearTimeout(timeout);
      try {
        conn?.close();
      } catch {
        /* yok say */
      }
      peer.destroy();
    },
  };
}
