const streams = new Set();
function emit(kind, ...ids) {
  for (const s of streams)
    if (
      (s.id || kind === "inventory" || kind === "names") &&
      (!ids.length || ids.some((id) => String(id) === s.id))
    )
      s.res.write("data: " + kind + "\n\n");
}
function connect(req, res) {
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "X-Accel-Buffering": "no",
  });
  res.write("data: ready\n\n");
  const stream = { id: req.user ? String(req.user._id) : null, res };
  streams.add(stream);
  const timer = setInterval(() => res.write(": ping\n\n"), 15000);
  const expiry = setTimeout(
    () => res.end(),
    Math.max(1, Math.min(300000, (req.expires ?? Date.now() + 300000) - Date.now())),
  );
  res.on("close", () => {
    streams.delete(stream);
    clearInterval(timer);
    clearTimeout(expiry);
  });
}
module.exports = { emit, connect };
